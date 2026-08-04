import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Fight, Bet, Fighter } from '../types';
import { 
  CircleDollarSign, 
  Plus, 
  AlertTriangle, 
  ShieldAlert, 
  Lock, 
  Trash2, 
  CheckCircle, 
  DollarSign, 
  Percent, 
  Users, 
  X,
  Scale,
  Sparkles,
  TrendingUp,
  Receipt
} from 'lucide-react';

export const Betting: React.FC = () => {
  const { 
    state, 
    getFightBettingSummary, 
    placeBet, 
    deleteBet, 
    totalBetsAmount, 
    totalCommissionAmount,
    isAdmin
  } = useApp();

  const [selectedFightId, setSelectedFightId] = useState<number>(1);

  // Modal State
  const [isBetModalOpen, setIsBetModalOpen] = useState(false);
  const [bettorName, setBettorName] = useState('');
  const [chosenFighterId, setChosenFighterId] = useState<string>('');
  const [betAmount, setBetAmount] = useState<number>(state.settings.minBet);
  const [betError, setBetError] = useState<string | null>(null);

  const activeFight = state.fights.find((f) => f.id === selectedFightId) || state.fights[0];
  const summary = activeFight ? getFightBettingSummary(activeFight.id) : null;
  const fighterA = summary?.fighterA;
  const fighterB = summary?.fighterB;

  const currentFightBets = activeFight ? state.bets.filter((b) => b.fightId === activeFight.id) : [];

  const handleOpenBetModal = (defaultFighterId?: string) => {
    if (!activeFight) return;
    setBettorName('');
    setBetAmount(state.settings.minBet);
    setChosenFighterId(defaultFighterId || activeFight.fighterAId || '');
    setBetError(null);
    setIsBetModalOpen(true);
  };

  const handleConfirmBet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFight) return;
    setBetError(null);

    const result = placeBet(activeFight.id, bettorName, chosenFighterId, Number(betAmount));
    if (result.success) {
      setIsBetModalOpen(false);
    } else {
      setBetError(result.message);
    }
  };

  // Payout calculation for finished fight
  let winningBetsList: { bet: Bet; payout: number; profit: number }[] = [];

  if (activeFight && summary && activeFight.status === 'finished' && activeFight.winnerId) {
    const winnerBets = currentFightBets.filter((b) => b.fighterId === activeFight.winnerId);
    const winnerTotalBets = winnerBets.reduce((sum, b) => sum + b.amount, 0);

    if (winnerTotalBets > 0) {
      winningBetsList = winnerBets.map((b) => {
        const payout = (b.amount / winnerTotalBets) * summary.payoutPool;
        const profit = payout - b.amount;
        return {
          bet: b,
          payout: Number(payout.toFixed(2)),
          profit: Number(profit.toFixed(2)),
        };
      });
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Global Pool Summary */}
      <div className="bg-wood-card rounded-xl p-5 border-western-gold shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-rye text-gold-gradient flex items-center gap-2">
            <CircleDollarSign className="w-6 h-6 text-[#ffd700]" />
            <span>ფსონების მართვის სისტემა (Betting System)</span>
          </h2>
          <p className="text-xs text-[#b09e85] mt-1 font-western">
            მინიმალური ფსონი: <strong>${state.settings.minBet}</strong> &bull; ორგანიზატორის საკომისიო: <strong>{state.settings.commissionPercent}%</strong> &bull; ავტომატური რისკ-კონტროლი
          </p>
        </div>

        <div className="flex items-center gap-3 bg-[#110c08] p-3 rounded-lg border border-[#3d2b1f]">
          <div className="text-right">
            <div className="text-[10px] text-[#a08a70] uppercase">საერთო ბანკი (ყველა ბრძოლა)</div>
            <div className="text-xl font-black text-emerald-400">${totalBetsAmount.toLocaleString()}</div>
          </div>
          <div className="h-8 w-px bg-[#3d2b1f]" />
          <div>
            <div className="text-[10px] text-[#a08a70] uppercase">საკომისიო ({state.settings.commissionPercent}%)</div>
            <div className="text-xl font-black text-[#ffd700]">${totalCommissionAmount.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Fight Selector Tabs (1 to 5) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {state.fights.map((f) => {
          const fSummary = getFightBettingSummary(f.id);
          const isSelected = f.id === activeFight.id;

          return (
            <button
              key={f.id}
              onClick={() => setSelectedFightId(f.id)}
              className={`p-3 rounded-xl border text-left transition relative overflow-hidden ${
                isSelected
                  ? 'bg-wood-card border-[#c59b27] shadow-[0_0_15px_rgba(197,155,39,0.2)]'
                  : 'bg-[#110c08] border-[#3d2b1f] hover:border-[#8b6d3a]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold text-[#a08a70]">
                <span>ბრძოლა #{f.id}</span>
                {fSummary.status === 'critical' ? (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" title="კრიტიკული დისბალანსი" />
                ) : fSummary.status === 'warning' ? (
                  <span className="w-2 h-2 rounded-full bg-amber-500" title="გაფრთხილება 2:1" />
                ) : null}
              </div>
              <div className="text-xs font-bold text-[#e5d8c5] truncate mt-1">
                {fSummary.fighterA?.firstName || 'A'} vs {fSummary.fighterB?.firstName || 'B'}
              </div>
              <div className="text-[10px] text-emerald-400 font-semibold mt-1">
                ${fSummary.totalBank.toLocaleString()}
              </div>
            </button>
          );
        })}
      </div>

      {/* Empty Fights State */}
      {(!activeFight || !summary) && (
        <div className="bg-wood-card rounded-xl p-8 border border-[#3d2b1f] text-center space-y-4">
          <CircleDollarSign className="w-12 h-12 text-[#c59b27] mx-auto opacity-60" />
          <h3 className="text-xl font-rye text-[#ffd700]">ჯერ არ არის დამატებული ბრძოლები</h3>
          <p className="text-xs text-[#b09e85] max-w-md mx-auto">
            ფსონების დასადებად ჯერ დაამატეთ ბრძოლის წყვილები "ფაით ქარდის" გვერდზე.
          </p>
          <button
            onClick={() => useApp().setActiveTab('fightCard')}
            className="px-4 py-2 bg-[#8b0000] hover:bg-[#a00000] text-[#ffd700] text-xs font-bold rounded-lg border border-[#c59b27] transition"
          >
            გადადი ფაით ქარდზე
          </button>
        </div>
      )}

      {/* RISK MANAGEMENT ALERT BANNER FOR ACTIVE FIGHT */}
      {summary && summary.status === 'critical' && (
        <div className="bg-rose-950/70 border-2 border-rose-600 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-2xl">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-rose-600/30 rounded-lg text-rose-400 mt-0.5">
              <ShieldAlert className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <div className="font-bold text-rose-200 text-sm flex items-center gap-2">
                <span>კრიტიკული მდგომარეობა! (შეფარდება {summary.maxRatio}:1 &ge; {state.settings.criticalRatio}:1)</span>
                <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">LOCKED</span>
              </div>
              <p className="text-xs text-rose-300 mt-1">
                <strong>აუცილებლად შეაჩერეთ ამ მებრძოლზე ფსონების მიღება:</strong>{' '}
                <span className="text-[#ffd700] font-bold">{summary.overloadedFighterName}</span>. 
                აპლიკაციამ ავტომატურად დაბლოკა ფსონის დამატება ამ მხარეს. ფსონები ღიაა მებრძოლზე: <strong className="text-emerald-300">{summary.underloadedFighterName}</strong>.
              </p>
            </div>
          </div>
        </div>
      )}

      {summary && summary.status === 'warning' && (
        <div className="bg-amber-950/60 border border-amber-500 rounded-xl p-4 flex items-start gap-3 shadow-xl">
          <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400 mt-0.5">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-amber-200 text-sm flex items-center gap-2">
              <span>გაფრთხილება! (შეფარდება {summary.maxRatio}:1 &ge; {state.settings.warningRatio}:1)</span>
              <span className="bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">2:1 WARNING</span>
            </div>
            <p className="text-xs text-amber-300/90 mt-1">
              რეკომენდებულია ამ მებრძოლზე ფსონების დროებითი შეჩერება: <strong className="text-[#ffd700]">{summary.overloadedFighterName}</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Active Fight Betting Breakdown Panel */}
      {activeFight && summary && (
      <div className="bg-wood-card rounded-xl p-6 border border-[#3d2b1f] space-y-6">
        
        {/* Title & Place Bet Trigger */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#3d2b1f] pb-4">
          <div>
            <div className="text-xs font-bold text-[#c59b27] uppercase tracking-wider">ბრძოლა #{activeFight.id}</div>
            <h3 className="text-xl font-rye text-gold-gradient">
              {fighterA ? `${fighterA.firstName} ${fighterA.lastName}` : 'TBD'} vs {fighterB ? `${fighterB.firstName} ${fighterB.lastName}` : 'TBD'}
            </h3>
          </div>

          {activeFight.status === 'scheduled' ? (
            isAdmin ? (
              <button
                onClick={() => handleOpenBetModal()}
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-600 hover:to-emerald-800 text-white font-bold text-xs px-4 py-2.5 rounded-lg border border-emerald-500 shadow-lg transition"
              >
                <Plus className="w-4 h-4" />
                <span>ახალი ფსონის დადება</span>
              </button>
            ) : null
          ) : (
            <div className="flex items-center gap-2 text-xs font-bold text-rose-400 bg-rose-950/40 px-3 py-1.5 rounded-lg border border-rose-800">
              <Lock className="w-4 h-4" />
              <span>ფსონები ჩაკეტილია (ბრძოლა მიმდინარეობს ან დასრულდა)</span>
            </div>
          )}
        </div>

        {/* Both Fighters Betting Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Fighter A Odds Card */}
          <div className="bg-[#110c08] p-4 rounded-xl border border-[#3d2b1f] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] text-[#a08a70] uppercase font-bold">მებრძოლი A</span>
                <h4 className="font-bold text-sm text-[#e5d8c5]">
                  {fighterA ? `${fighterA.firstName} ${fighterA.lastName}` : 'TBD'}
                </h4>
                <p className="text-xs text-[#c59b27] italic font-western">{fighterA?.rpName}</p>
              </div>

              {summary.overloadedFighterId === fighterA?.id && summary.status === 'critical' && (
                <span className="bg-rose-900 text-rose-200 text-[10px] font-bold px-2 py-1 rounded border border-rose-600 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> დაბლოკილია
                </span>
              )}
            </div>

            <div className="flex items-baseline justify-between border-t border-[#23180f] pt-3">
              <span className="text-xs text-[#a08a70]">დადებული თანხა:</span>
              <span className="text-xl font-black text-emerald-400">${summary.totalA.toLocaleString()}</span>
            </div>

            {isAdmin && activeFight.status === 'scheduled' && (
              <button
                disabled={summary.status === 'critical' && summary.overloadedFighterId === fighterA?.id}
                onClick={() => handleOpenBetModal(fighterA?.id)}
                className={`w-full py-2 rounded-lg font-bold text-xs border transition ${
                  summary.status === 'critical' && summary.overloadedFighterId === fighterA?.id
                    ? 'bg-rose-950/30 border-rose-800 text-rose-500 cursor-not-allowed'
                    : 'bg-[#281c13] hover:bg-[#3d2b1f] border-[#c59b27] text-[#ffd700]'
                }`}
              >
                + ფსონი A-ზე
              </button>
            )}
          </div>

          {/* Fighter B Odds Card */}
          <div className="bg-[#110c08] p-4 rounded-xl border border-[#3d2b1f] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] text-[#a08a70] uppercase font-bold">მებრძოლი B</span>
                <h4 className="font-bold text-sm text-[#e5d8c5]">
                  {fighterB ? `${fighterB.firstName} ${fighterB.lastName}` : 'TBD'}
                </h4>
                <p className="text-xs text-[#c59b27] italic font-western">{fighterB?.rpName}</p>
              </div>

              {summary.overloadedFighterId === fighterB?.id && summary.status === 'critical' && (
                <span className="bg-rose-900 text-rose-200 text-[10px] font-bold px-2 py-1 rounded border border-rose-600 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> დაბლოკილია
                </span>
              )}
            </div>

            <div className="flex items-baseline justify-between border-t border-[#23180f] pt-3">
              <span className="text-xs text-[#a08a70]">დადებული თანხა:</span>
              <span className="text-xl font-black text-emerald-400">${summary.totalB.toLocaleString()}</span>
            </div>

            {isAdmin && activeFight.status === 'scheduled' && (
              <button
                disabled={summary.status === 'critical' && summary.overloadedFighterId === fighterB?.id}
                onClick={() => handleOpenBetModal(fighterB?.id)}
                className={`w-full py-2 rounded-lg font-bold text-xs border transition ${
                  summary.status === 'critical' && summary.overloadedFighterId === fighterB?.id
                    ? 'bg-rose-950/30 border-rose-800 text-rose-500 cursor-not-allowed'
                    : 'bg-[#281c13] hover:bg-[#3d2b1f] border-[#c59b27] text-[#ffd700]'
                }`}
              >
                + ფსონი B-ზე
              </button>
            )}
          </div>

        </div>

        {/* Bank & Financial Metrics Bar */}
        <div className="bg-[#110c08] p-4 rounded-xl border border-[#281a10] grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <div className="text-[10px] text-[#a08a70] uppercase">სულ ბანკი</div>
            <div className="text-lg font-bold text-emerald-400 mt-0.5">${summary.totalBank.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-[10px] text-[#a08a70] uppercase">ორგანიზატორის {state.settings.commissionPercent}%</div>
            <div className="text-lg font-bold text-[#ffd700] mt-0.5">${summary.commission.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-[10px] text-[#a08a70] uppercase">გასანაწილებელი ფონდი</div>
            <div className="text-lg font-bold text-white mt-0.5">${summary.payoutPool.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-[10px] text-[#a08a70] uppercase">თანაფარდობა (A : B)</div>
            <div className="text-lg font-bold text-amber-300 mt-0.5">{summary.ratioAtoB} : 1</div>
          </div>
        </div>

        {/* WINNING PAYOUT TABLE FOR FINISHED FIGHT */}
        {activeFight.status === 'finished' && (
          <div className="bg-emerald-950/30 border-2 border-emerald-600/80 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-emerald-800 pb-2">
              <h4 className="font-rye text-base text-emerald-300 flex items-center gap-2">
                <Receipt className="w-5 h-5 text-[#ffd700]" />
                <span>მოგების გადანაწილების უწყისი (Payouts)</span>
              </h4>
              <span className="text-xs text-emerald-400 font-bold uppercase">
                გამარჯვებული: {summary.fighterA?.id === activeFight.winnerId ? summary.fighterA?.firstName : summary.fighterB?.firstName}
              </span>
            </div>

            {winningBetsList.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-emerald-900 text-[#a08a70] uppercase text-[10px]">
                      <th className="py-2">ბეთორი</th>
                      <th className="py-2">დადებული</th>
                      <th className="py-2">გასაცემი თანხა ($)</th>
                      <th className="py-2">სუფთა მოგება ($)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-950">
                    {winningBetsList.map(({ bet, payout, profit }) => (
                      <tr key={bet.id} className="text-emerald-100 font-semibold">
                        <td className="py-2 text-white font-bold">{bet.bettorName}</td>
                        <td className="py-2 text-[#a08a70]">${bet.amount.toLocaleString()}</td>
                        <td className="py-2 text-emerald-300 font-bold text-sm">${payout.toLocaleString()}</td>
                        <td className="py-2 text-[#ffd700] font-bold">+${profit.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-[#a08a70] italic">
                გამარჯვებულ მებრძოლზე ფსონები არ ყოფილა განთავსებული.
              </p>
            )}
          </div>
        )}

        {/* Registered Bets Log Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-2">
            <h4 className="font-bold text-sm text-[#e5d8c5]">ბრძოლა #{activeFight.id}-ის ფსონების ისტორია</h4>
            <span className="text-xs text-[#a08a70]">სულ {currentFightBets.length} ფსონი</span>
          </div>

          {currentFightBets.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#3d2b1f] text-[#a08a70] uppercase text-[10px]">
                    <th className="py-2">დრო</th>
                    <th className="py-2">ბეთორი</th>
                    <th className="py-2">არჩეული მებრძოლი</th>
                    <th className="py-2">თანხა ($)</th>
                    {isAdmin && <th className="py-2 text-right">მოქმედება</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#23180f]">
                  {currentFightBets.map((b) => {
                    const pickedFighter = state.fighters.find((f) => f.id === b.fighterId);
                    return (
                      <tr key={b.id} className="text-[#e5d8c5]">
                        <td className="py-2.5 text-[#a08a70]">{b.timestamp}</td>
                        <td className="py-2.5 font-bold text-white">{b.bettorName}</td>
                        <td className="py-2.5 text-[#c59b27] font-semibold">
                          {pickedFighter ? `${pickedFighter.firstName} ${pickedFighter.lastName}` : 'Unknown'}
                        </td>
                        <td className="py-2.5 text-emerald-400 font-bold">${b.amount.toLocaleString()}</td>
                        {isAdmin && (
                          <td className="py-2.5 text-right">
                            <button
                              onClick={() => deleteBet(b.id)}
                              className="p-1 hover:bg-rose-900/40 text-rose-400 rounded transition"
                              title="წაშლა"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-[#a08a70] text-xs">
              ამ ბრძოლაზე ფსონები ჯერ არ არის განთავსებული.
            </div>
          )}
        </div>

      </div>
      )}

      {/* Place Bet Modal */}
      {isBetModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-parchment-modal w-full max-w-md rounded-xl p-6 border-western-gold shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#8b6d3a] pb-3">
              <h3 className="font-rye text-lg text-gold-gradient flex items-center gap-2">
                <CircleDollarSign className="w-5 h-5 text-[#ffd700]" />
                <span>ფსონის განთავსება</span>
              </h3>
              <button onClick={() => setIsBetModalOpen(false)} className="text-[#a08a70] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {betError && (
              <div className="bg-rose-950/80 border border-rose-600 text-rose-200 p-3 rounded-lg text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{betError}</span>
              </div>
            )}

            <form onSubmit={handleConfirmBet} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#c59b27] font-bold mb-1">თქვენი სახელი / RP სახელი</label>
                <input
                  type="text"
                  required
                  value={bettorName}
                  onChange={(e) => setBettorName(e.target.value)}
                  placeholder="მაგ: დაჩ ვან დერ ლინდე"
                  className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                />
              </div>

              <div>
                <label className="block text-[#c59b27] font-bold mb-1">აირჩიეთ მებრძოლი</label>
                <div className="grid grid-cols-2 gap-2">
                  {[activeFight.fighterAId, activeFight.fighterBId].map((fId) => {
                    const fighter = state.fighters.find((f) => f.id === fId);
                    const isSelected = chosenFighterId === fId;
                    const isOverloaded = summary.status === 'critical' && summary.overloadedFighterId === fId;

                    return (
                      <button
                        key={fId}
                        type="button"
                        disabled={isOverloaded}
                        onClick={() => setChosenFighterId(fId)}
                        className={`p-3 rounded-xl border text-center font-bold transition flex flex-col items-center gap-1 ${
                          isOverloaded
                            ? 'bg-rose-950/30 border-rose-800 text-rose-500 cursor-not-allowed opacity-50'
                            : isSelected
                            ? 'bg-[#8b0000] border-[#ffd700] text-[#ffd700] shadow-md'
                            : 'bg-[#110c08] border-[#3d2b1f] text-[#a08a70]'
                        }`}
                      >
                        <span>{fighter ? `${fighter.firstName} ${fighter.lastName}` : 'TBD'}</span>
                        {isOverloaded && <span className="text-[9px] text-rose-400 uppercase font-bold">დაბლოკილია 3:1</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[#c59b27] font-bold mb-1">ფსონის თანხა ($) (მინიმუმ ${state.settings.minBet})</label>
                <input
                  type="number"
                  min={state.settings.minBet}
                  step={50}
                  required
                  value={betAmount}
                  onChange={(e) => setBetAmount(Number(e.target.value))}
                  className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] font-bold text-sm focus:outline-none focus:border-[#c59b27]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#8b6d3a]">
                <button
                  type="button"
                  onClick={() => setIsBetModalOpen(false)}
                  className="px-4 py-2 bg-[#281c13] hover:bg-[#3d2b1f] text-[#a08a70] rounded-lg transition"
                >
                  გაუქმება
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-emerald-800 to-emerald-950 hover:from-emerald-700 text-white font-bold rounded-lg border border-emerald-500 shadow-lg transition"
                >
                  ფსონის დადასტურება
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
