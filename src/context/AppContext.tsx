import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  AppDataState, 
  Fighter, 
  Fight, 
  Bet, 
  Visitor, 
  RuleItem, 
  AppSettings, 
  ActiveTab, 
  WinType,
  FightStatus,
  Event
} from '../types';
import { getInitialData, defaultSettings } from '../data/initialData';
import { sounds } from '../components/SoundEffects';
import { supabase } from '../lib/supabase';

export interface FightBettingSummary {
  fightId: number;
  fighterA: Fighter | undefined;
  fighterB: Fighter | undefined;
  totalA: number;
  totalB: number;
  totalBank: number;
  commission: number;
  payoutPool: number;
  ratioAtoB: number; // e.g., 2.5 means A has 2.5x money of B
  ratioBtoA: number;
  maxRatio: number;
  status: 'normal' | 'warning' | 'critical';
  overloadedFighterId: string | null;
  overloadedFighterName: string | null;
  underloadedFighterName: string | null;
}

interface AppContextType {
  state: AppDataState;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  
  // Fighter actions
  addFighter: (fighter: Omit<Fighter, 'id' | 'fights' | 'wins' | 'losses' | 'knockouts' | 'currentStreak' | 'winRate'>) => void;
  updateFighter: (id: string, updates: Partial<Fighter>) => void;
  deleteFighter: (id: string) => void;

  // Fight Card actions
  updateFightPair: (fightId: number, fighterAId: string, fighterBId: string) => void;
  updateFightStatus: (fightId: number, status: FightStatus) => void;
  finishFight: (fightId: number, winnerId: string, winType: WinType, notes?: string) => void;

  // Betting actions
  placeBet: (fightId: number, bettorName: string, fighterId: string, amount: number) => { success: boolean; message: string };
  deleteBet: (betId: string) => void;

  // Visitor actions
  addVisitor: (visitor: Omit<Visitor, 'id'>) => void;
  updateVisitor: (id: string, updates: Partial<Visitor>) => void;
  deleteVisitor: (id: string) => void;
  toggleVisitorCheckIn: (id: string) => void;

  // Rules actions
  addRule: (category: RuleItem['category'], text: string) => void;
  updateRule: (id: string, text: string) => void;
  deleteRule: (id: string) => void;

  // Event actions & state
  events: Event[];
  createEvent: (event: Event) => void;
  updateEvent: (event: Event) => void;
  deleteEvent: (eventId: string) => void;
  getEventById: (eventId: string) => Event | undefined;

  // Settings & System
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  exportDataJSON: () => void;
  importDataJSON: (jsonString: string) => boolean;
  resetToDefaultData: () => void;

  // Computed Summaries
  getFightBettingSummary: (fightId: number) => FightBettingSummary;
  totalBetsAmount: number;
  totalCommissionAmount: number;
  totalVisitorsCount: number;
  territoryOverflowAlert: boolean;
  activeRiskAlertsCount: number;
  isAdmin: boolean;
  adminLogin: (email: string, pass: string) => Promise<{ error?: string }>;
  adminLogout: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [state, setState] = useState<AppDataState>(() => getInitialData());
  const [events, setEvents] = useState<Event[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAdmin(!!session?.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(!!session?.user);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const adminLogin = async (email: string, pass: string) => {
    if (!supabase) return { error: 'Supabase არ არის კონფიგურირებული' };
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) {
      return { error: error.message || 'ავტორიზაციის შეცდომა' };
    }
    setIsAdmin(true);
    return {};
  };

  const adminLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setIsAdmin(false);
  };

  // Auto-save state backup/sync to Supabase app_data table
  useEffect(() => {
    if (!supabase) return;
    try {
      supabase.from('app_data').upsert({ id: 1, data: state, state: state }).then();
    } catch (err) {
      console.error('Failed to sync state to Supabase app_data:', err);
    }
  }, [state]);

  // Read all data from Supabase on mount and subscribe to realtime changes on all tables
  useEffect(() => {
    if (!supabase) return;

    async function fetchFromSupabase() {
      if (!supabase) return;
      try {
        const [
          fightersRes,
          fightsRes,
          betsRes,
          visitorsRes,
          rulesRes,
          settingsRes,
          appDataRes
        ] = await Promise.all([
          supabase.from('fighters').select('*'),
          supabase.from('fights').select('*'),
          supabase.from('bets').select('*'),
          supabase.from('visitors').select('*'),
          supabase.from('rules').select('*'),
          supabase.from('settings').select('*'),
          supabase.from('app_data').select('*')
        ]);

        let seededFights = false;
        let seededRules = false;
        let seededSettings = false;

        // Auto-seed empty tables in Supabase
        if (!fightsRes.error && fightsRes.data && fightsRes.data.length === 0) {
          const defaultFightsList = getInitialData().fights;
          await supabase.from('fights').upsert(defaultFightsList);
          seededFights = true;
        }

        if (!rulesRes.error && rulesRes.data && rulesRes.data.length === 0) {
          const defaultRulesList = getInitialData().rules;
          await supabase.from('rules').upsert(defaultRulesList);
          seededRules = true;
        }

        if (!settingsRes.error && settingsRes.data && settingsRes.data.length === 0) {
          await supabase.from('settings').upsert({ id: 1, ...defaultSettings });
          seededSettings = true;
        }

        setState((prev) => {
          let nextState = { ...prev };

          if (!appDataRes.error && appDataRes.data && appDataRes.data.length > 0) {
            const row = appDataRes.data[0];
            const dataObj = row.data || row.state || row;
            if (dataObj && (dataObj.fighters || dataObj.fights)) {
              nextState = { ...nextState, ...dataObj };
            }
          }

          if (!fightersRes.error && fightersRes.data) {
            nextState.fighters = fightersRes.data;
          }

          if (!fightsRes.error && fightsRes.data) {
            nextState.fights = seededFights ? getInitialData().fights : (fightsRes.data.length > 0 ? fightsRes.data : prev.fights);
          }

          if (!betsRes.error && betsRes.data) {
            nextState.bets = betsRes.data;
          }

          if (!visitorsRes.error && visitorsRes.data) {
            nextState.visitors = visitorsRes.data;
          }

          if (!rulesRes.error && rulesRes.data) {
            nextState.rules = seededRules ? getInitialData().rules : (rulesRes.data.length > 0 ? rulesRes.data : prev.rules);
          }

          if (!settingsRes.error && settingsRes.data && settingsRes.data.length > 0) {
            nextState.settings = { ...prev.settings, ...settingsRes.data[0] };
          } else if (seededSettings) {
            nextState.settings = defaultSettings;
          }

          if (JSON.stringify(nextState) === JSON.stringify(prev)) {
            return prev;
          }

          return nextState;
        });
      } catch (err) {
        console.warn('Supabase read warning:', err);
      }
    }

    fetchFromSupabase();

    const tables = ['fighters', 'fights', 'bets', 'visitors', 'rules', 'settings', 'app_data'];
    const channel = supabase.channel('app_realtime_sync');

    tables.forEach((table) => {
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        () => {
          fetchFromSupabase();
        }
      );
    });

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Sound helper wrapper
  const playSfx = (type: 'bell' | 'coin' | 'click' | 'warning') => {
    if (!state.settings.soundEnabled) return;
    if (type === 'bell') sounds.playBellSound(true);
    if (type === 'coin') sounds.playCoinSound(true);
    if (type === 'click') sounds.playClickSound(true);
    if (type === 'warning') sounds.playWarningSound(true);
  };

  // --- Fighter Actions ---
  const addFighter: AppContextType['addFighter'] = (f) => {
    const newFighter: Fighter = {
      ...f,
      id: 'f_' + Date.now(),
      fights: 0,
      wins: 0,
      losses: 0,
      knockouts: 0,
      currentStreak: 0,
      winRate: 0,
    };
    if (supabase) {
      supabase.from('fighters').upsert(newFighter).then();
    }
    setState((prev) => ({ ...prev, fighters: [...prev.fighters, newFighter] }));
    playSfx('click');
  };

  const updateFighter = (id: string, updates: Partial<Fighter>) => {
    if (supabase) {
      supabase.from('fighters').update(updates).eq('id', id).then();
    }
    setState((prev) => {
      const updated = prev.fighters.map((f) => {
        if (f.id === id) {
          const merged = { ...f, ...updates };
          const winRate = merged.fights > 0 ? Number(((merged.wins / merged.fights) * 100).toFixed(1)) : 0;
          return { ...merged, winRate };
        }
        return f;
      });
      return { ...prev, fighters: updated };
    });
    playSfx('click');
  };

  const deleteFighter = (id: string) => {
    if (supabase) {
      supabase.from('fighters').delete().eq('id', id).then();
    }
    setState((prev) => ({
      ...prev,
      fighters: prev.fighters.filter((f) => f.id !== id),
    }));
    playSfx('click');
  };

  // --- Fight Card Actions ---
  const updateFightPair = (fightId: number, fighterAId: string, fighterBId: string) => {
    if (supabase) {
      supabase.from('fights').update({ fighterAId, fighterBId }).eq('id', fightId).then();
    }
    setState((prev) => ({
      ...prev,
      fights: prev.fights.map((f) => (f.id === fightId ? { ...f, fighterAId, fighterBId } : f)),
    }));
    playSfx('click');
  };

  const updateFightStatus = (fightId: number, status: FightStatus) => {
    if (supabase) {
      supabase.from('fights').update({ status }).eq('id', fightId).then();
    }
    setState((prev) => ({
      ...prev,
      fights: prev.fights.map((f) => (f.id === fightId ? { ...f, status } : f)),
    }));
    if (status === 'locked') {
      playSfx('bell');
    } else {
      playSfx('click');
    }
  };

  const finishFight = (fightId: number, winnerId: string, winType: WinType, notes?: string) => {
    const fight = state.fights.find((f) => f.id === fightId);
    if (!fight) return;

    const loserId = fight.fighterAId === winnerId ? fight.fighterBId : fight.fighterAId;
    const finishedAt = new Date().toLocaleTimeString('ka-GE', { hour: '2-digit', minute: '2-digit' });

    if (supabase) {
      supabase.from('fights').update({
        status: 'finished',
        winnerId,
        winType,
        notes,
        finishedAt,
      }).eq('id', fightId).then();
    }

    setState((prev) => {
      // Update fight
      const updatedFights = prev.fights.map((f) =>
        f.id === fightId
          ? {
              ...f,
              status: 'finished' as FightStatus,
              winnerId,
              winType,
              notes,
              finishedAt,
            }
          : f
      );

      // Update Fighter Stats
      const updatedFighters = prev.fighters.map((f) => {
        if (f.id === winnerId) {
          const fights = f.fights + 1;
          const wins = f.wins + 1;
          const knockouts = winType === 'KO' || winType === 'TKO' ? f.knockouts + 1 : f.knockouts;
          const currentStreak = f.currentStreak + 1;
          const winRate = Number(((wins / fights) * 100).toFixed(1));
          const updatedWinner = { ...f, fights, wins, knockouts, currentStreak, winRate };
          if (supabase) {
            supabase.from('fighters').upsert(updatedWinner).then();
          }
          return updatedWinner;
        }
        if (f.id === loserId) {
          const fights = f.fights + 1;
          const losses = f.losses + 1;
          const currentStreak = 0;
          const winRate = Number(((f.wins / fights) * 100).toFixed(1));
          const updatedLoser = { ...f, fights, losses, currentStreak, winRate };
          if (supabase) {
            supabase.from('fighters').upsert(updatedLoser).then();
          }
          return updatedLoser;
        }
        return f;
      });

      return { ...prev, fights: updatedFights, fighters: updatedFighters };
    });

    playSfx('bell');
  };

  // --- Betting Actions ---
  const getFightBettingSummary = (fightId: number): FightBettingSummary => {
    const fight = state.fights.find((f) => f.id === fightId);
    const fighterA = state.fighters.find((f) => f.id === fight?.fighterAId);
    const fighterB = state.fighters.find((f) => f.id === fight?.fighterBId);

    const fightBets = state.bets.filter((b) => b.fightId === fightId);
    const totalA = fightBets.filter((b) => b.fighterId === fighterA?.id).reduce((sum, b) => sum + b.amount, 0);
    const totalB = fightBets.filter((b) => b.fighterId === fighterB?.id).reduce((sum, b) => sum + b.amount, 0);

    const totalBank = totalA + totalB;
    const commission = (totalBank * state.settings.commissionPercent) / 100;
    const payoutPool = totalBank - commission;

    // Ratios
    let ratioAtoB = 1;
    let ratioBtoA = 1;

    if (totalA > 0 && totalB > 0) {
      ratioAtoB = totalA / totalB;
      ratioBtoA = totalB / totalA;
    } else if (totalA > 0 && totalB === 0) {
      ratioAtoB = 99; // Arbitrary high ratio when no bets on B
    } else if (totalB > 0 && totalA === 0) {
      ratioBtoA = 99;
    }

    const maxRatio = Math.max(ratioAtoB, ratioBtoA);

    let status: 'normal' | 'warning' | 'critical' = 'normal';
    let overloadedFighterId: string | null = null;
    let overloadedFighterName: string | null = null;
    let underloadedFighterName: string | null = null;

    // First 3 bets are free of risk restrictions
    if (totalBank > 0 && fightBets.length > 3) {
      if (maxRatio >= state.settings.criticalRatio) {
        status = 'critical';
        if (ratioAtoB >= ratioBtoA) {
          overloadedFighterId = fighterA?.id || null;
          overloadedFighterName = fighterA ? `${fighterA.firstName} ${fighterA.lastName}` : null;
          underloadedFighterName = fighterB ? `${fighterB.firstName} ${fighterB.lastName}` : null;
        } else {
          overloadedFighterId = fighterB?.id || null;
          overloadedFighterName = fighterB ? `${fighterB.firstName} ${fighterB.lastName}` : null;
          underloadedFighterName = fighterA ? `${fighterA.firstName} ${fighterA.lastName}` : null;
        }
      } else if (maxRatio >= state.settings.warningRatio) {
        status = 'warning';
        if (ratioAtoB >= ratioBtoA) {
          overloadedFighterId = fighterA?.id || null;
          overloadedFighterName = fighterA ? `${fighterA.firstName} ${fighterA.lastName}` : null;
          underloadedFighterName = fighterB ? `${fighterB.firstName} ${fighterB.lastName}` : null;
        } else {
          overloadedFighterId = fighterB?.id || null;
          overloadedFighterName = fighterB ? `${fighterB.firstName} ${fighterB.lastName}` : null;
          underloadedFighterName = fighterA ? `${fighterA.firstName} ${fighterA.lastName}` : null;
        }
      }
    }

    return {
      fightId,
      fighterA,
      fighterB,
      totalA,
      totalB,
      totalBank,
      commission,
      payoutPool,
      ratioAtoB: Number(ratioAtoB.toFixed(2)),
      ratioBtoA: Number(ratioBtoA.toFixed(2)),
      maxRatio: Number(maxRatio.toFixed(2)),
      status,
      overloadedFighterId,
      overloadedFighterName,
      underloadedFighterName,
    };
  };

  const placeBet = (fightId: number, bettorName: string, fighterId: string, amount: number) => {
    const fight = state.fights.find((f) => f.id === fightId);

    if (!fight) return { success: false, message: 'ბრძოლა ვერ მოიძებნა.' };
    if (fight.status !== 'scheduled') {
      return { success: false, message: 'ბრძოლა უკვე დაიწყო ან დასრულდა, ფსონების მიღება დახურულია!' };
    }
    if (amount < state.settings.minBet) {
      return { success: false, message: `მინიმალური ფსონის ოდენობა არის $${state.settings.minBet}.` };
    }

    // Risk Check
    const summary = getFightBettingSummary(fightId);
    if (summary.status === 'critical' && summary.overloadedFighterId === fighterId) {
      playSfx('warning');
      return {
        success: false,
        message: `კრიტიკული დისბალანსი! (${summary.maxRatio}:1). ამ მებრძოლზე (${summary.overloadedFighterName}) ფსონები დროებით დაბლოკილია! გთხოვთ განათავსოთ ფსონი ${summary.underloadedFighterName}-ზე.`,
      };
    }

    const newBet: Bet = {
      id: 'bet_' + Date.now(),
      fightId,
      bettorName: bettorName.trim() || 'ანონიმი ბეთორი',
      fighterId,
      amount,
      timestamp: new Date().toLocaleTimeString('ka-GE', { hour: '2-digit', minute: '2-digit' }),
    };

    if (supabase) {
      supabase.from('bets').upsert(newBet).then();
    }

    setState((prev) => ({ ...prev, bets: [...prev.bets, newBet] }));
    playSfx('coin');
    return { success: true, message: 'ფსონი წარმატებით დარეგისტრირდა!' };
  };

  const deleteBet = (betId: string) => {
    if (supabase) {
      supabase.from('bets').delete().eq('id', betId).then();
    }
    setState((prev) => ({
      ...prev,
      bets: prev.bets.filter((b) => b.id !== betId),
    }));
    playSfx('click');
  };

  // --- Visitor Actions ---
  const addVisitor = (v: Omit<Visitor, 'id'>) => {
    const newVisitor: Visitor = {
      ...v,
      id: 'v_' + Date.now(),
    };
    if (supabase) {
      supabase.from('visitors').upsert(newVisitor).then();
    }
    setState((prev) => ({ ...prev, visitors: [...prev.visitors, newVisitor] }));
    playSfx('click');
  };

  const updateVisitor = (id: string, updates: Partial<Visitor>) => {
    if (supabase) {
      supabase.from('visitors').update(updates).eq('id', id).then();
    }
    setState((prev) => ({
      ...prev,
      visitors: prev.visitors.map((v) => (v.id === id ? { ...v, ...updates } : v)),
    }));
    playSfx('click');
  };

  const deleteVisitor = (id: string) => {
    if (supabase) {
      supabase.from('visitors').delete().eq('id', id).then();
    }
    setState((prev) => ({
      ...prev,
      visitors: prev.visitors.filter((v) => v.id !== id),
    }));
    playSfx('click');
  };

  const toggleVisitorCheckIn = (id: string) => {
    const visitor = state.visitors.find((v) => v.id === id);
    if (visitor && supabase) {
      supabase.from('visitors').update({ checkedIn: !visitor.checkedIn }).eq('id', id).then();
    }
    setState((prev) => ({
      ...prev,
      visitors: prev.visitors.map((v) => (v.id === id ? { ...v, checkedIn: !v.checkedIn } : v)),
    }));
    playSfx('click');
  };

  // --- Rule Actions ---
  const addRule = (category: RuleItem['category'], text: string) => {
    if (!text.trim()) return;
    const newRule: RuleItem = {
      id: 'r_' + Date.now(),
      category,
      text: text.trim(),
    };
    if (supabase) {
      supabase.from('rules').upsert(newRule).then();
    }
    setState((prev) => ({ ...prev, rules: [...prev.rules, newRule] }));
    playSfx('click');
  };

  const updateRule = (id: string, text: string) => {
    if (supabase) {
      supabase.from('rules').update({ text }).eq('id', id).then();
    }
    setState((prev) => ({
      ...prev,
      rules: prev.rules.map((r) => (r.id === id ? { ...r, text } : r)),
    }));
    playSfx('click');
  };

  const deleteRule = (id: string) => {
    if (supabase) {
      supabase.from('rules').delete().eq('id', id).then();
    }
    setState((prev) => ({
      ...prev,
      rules: prev.rules.filter((r) => r.id !== id),
    }));
    playSfx('click');
  };

  // --- Settings & Export/Import ---
  const updateSettings = (newSettings: Partial<AppSettings>) => {
    if (supabase) {
      supabase.from('settings').upsert({ id: 1, ...state.settings, ...newSettings }).then();
    }
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...newSettings },
    }));
    playSfx('click');
  };

  const exportDataJSON = () => {
    try {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
      const downloadAnchor = document.createElement('a');
      const filename = `RDR2_Ranch_Fight_Data_${state.eventDate || 'backup'}.json`;
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', filename);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      playSfx('coin');
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  const importDataJSON = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed && typeof parsed === 'object') {
        if (supabase) {
          if (Array.isArray(parsed.fighters)) {
            supabase.from('fighters').upsert(parsed.fighters).then();
          }
          if (Array.isArray(parsed.fights)) {
            supabase.from('fights').upsert(parsed.fights).then();
          }
          if (Array.isArray(parsed.bets)) {
            supabase.from('bets').upsert(parsed.bets).then();
          }
          if (Array.isArray(parsed.visitors)) {
            supabase.from('visitors').upsert(parsed.visitors).then();
          }
          if (Array.isArray(parsed.rules)) {
            supabase.from('rules').upsert(parsed.rules).then();
          }
          if (parsed.settings) {
            supabase.from('settings').upsert({ id: 1, ...parsed.settings }).then();
          }
          supabase.from('app_data').upsert({ id: 1, data: parsed, state: parsed }).then();
        }
        setState((prev) => ({ ...prev, ...parsed }));
        playSfx('bell');
        return true;
      }
    } catch (err) {
      console.error('Import parse error:', err);
    }
    return false;
  };

  const resetToDefaultData = () => {
    const initial = getInitialData();
    if (supabase) {
      Promise.allSettled([
        supabase.from('bets').delete().neq('id', ''),
        supabase.from('visitors').delete().neq('id', ''),
        supabase.from('fighters').delete().neq('id', ''),
        supabase.from('fights').upsert(initial.fights),
        supabase.from('rules').upsert(initial.rules),
        supabase.from('settings').upsert({ id: 1, ...defaultSettings }),
        supabase.from('app_data').upsert({ id: 1, data: initial, state: initial })
      ]).then();
    }
    setState(initial);
    playSfx('bell');
  };

  // --- Event Actions ---
  const createEvent = (newEvent: Event) => {
    setEvents((prev) => [...prev, newEvent]);
  };

  const updateEvent = (updatedEvent: Event) => {
    setEvents((prev) => prev.map((evt) => (evt.id === updatedEvent.id ? updatedEvent : evt)));
  };

  const deleteEvent = (eventId: string) => {
    setEvents((prev) => prev.filter((evt) => evt.id !== eventId));
  };

  const getEventById = (eventId: string): Event | undefined => {
    return events.find((evt) => evt.id === eventId);
  };

  // --- Computed Global Metrics ---
  const totalBetsAmount = state.bets.reduce((sum, b) => sum + b.amount, 0);
  const totalCommissionAmount = (totalBetsAmount * state.settings.commissionPercent) / 100;
  
  // Territory People Count: 10 Fighters + Checked-In Visitors
  const activeFightersCount = state.fighters.filter((f) => f.status === 'active').length;
  const checkedInVisitorsCount = state.visitors.filter((v) => v.checkedIn).length;
  const totalVisitorsCount = activeFightersCount + checkedInVisitorsCount;

  const territoryOverflowAlert = totalVisitorsCount > state.settings.maxVisitorsCapacity;

  // Active Risk Alerts Count
  let activeRiskAlertsCount = 0;
  if (territoryOverflowAlert) activeRiskAlertsCount++;

  state.fights.forEach((f) => {
    const summary = getFightBettingSummary(f.id);
    if (summary.status === 'warning' || summary.status === 'critical') {
      activeRiskAlertsCount++;
    }
  });

  return (
    <AppContext.Provider
      value={{
        state,
        activeTab,
        setActiveTab,
        addFighter,
        updateFighter,
        deleteFighter,
        updateFightPair,
        updateFightStatus,
        finishFight,
        placeBet,
        deleteBet,
        addVisitor,
        updateVisitor,
        deleteVisitor,
        toggleVisitorCheckIn,
        addRule,
        updateRule,
        deleteRule,
        events,
        createEvent,
        updateEvent,
        deleteEvent,
        getEventById,
        updateSettings,
        exportDataJSON,
        importDataJSON,
        resetToDefaultData,
        getFightBettingSummary,
        totalBetsAmount,
        totalCommissionAmount,
        totalVisitorsCount,
        territoryOverflowAlert,
        activeRiskAlertsCount,
        isAdmin,
        adminLogin,
        adminLogout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
