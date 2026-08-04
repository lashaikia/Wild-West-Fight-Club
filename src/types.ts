export type ActiveTab = 
  | 'dashboard'
  | 'fighters'
  | 'fightCard'
  | 'betting'
  | 'visitors'
  | 'rules'
  | 'statistics'
  | 'settings';

export type FighterStatus = 'active' | 'inactive';

export interface Fighter {
  id: string;
  firstName: string;
  lastName: string;
  rpName: string;
  family: string;
  photoUrl?: string;
  status: FighterStatus;
  fights: number;
  wins: number;
  losses: number;
  knockouts: number;
  currentStreak: number;
  winRate: number; // calculated percentage
}

export type FightStatus = 'scheduled' | 'locked' | 'finished';
export type WinType = 'KO' | 'TKO' | 'Decision' | 'Submission';

export interface Fight {
  id: number; // 1 to 5
  title: string; // e.g. "ბრძოლა #1"
  fighterAId: string;
  fighterBId: string;
  status: FightStatus;
  winnerId?: string;
  winType?: WinType;
  notes?: string;
  finishedAt?: string;
}

export interface Bet {
  id: string;
  fightId: number;
  bettorName: string;
  fighterId: string; // chosen fighter ID
  amount: number; // min $100
  timestamp: string;
  paidOut?: boolean;
}

export type GuestCategory = 'fighter_guest' | 'vip' | 'organizer_family';

export interface Visitor {
  id: string;
  name: string;
  category: GuestCategory;
  associatedFighterId?: string; // if fighter guest
  family?: string;
  checkedIn: boolean;
  notes?: string;
}

export interface RuleItem {
  id: string;
  category: 'fight' | 'betting' | 'ranch';
  text: string;
}

export interface AppSettings {
  minBet: number; // default 100
  commissionPercent: number; // default 10
  warningRatio: number; // default 2.0 (2:1)
  criticalRatio: number; // default 3.0 (3:1)
  maxVisitorsCapacity: number; // default 45
  targetVisitorsCapacity: number; // default 35
  maxVipGuests: number; // default 5
  maxOrganizerFamily: number; // default 10
  eventName: string; // e.g. "Valentine Saloon Ranch Fight Night #12"
  eventDate: string;
  soundEnabled: boolean;
}

export interface AlertMessage {
  id: string;
  type: 'warning' | 'danger' | 'info';
  fightId?: number;
  title: string;
  message: string;
  timestamp: string;
}

export interface AppDataState {
  eventDate: string;
  fighters: Fighter[];
  fights: Fight[];
  bets: Bet[];
  visitors: Visitor[];
  rules: RuleItem[];
  settings: AppSettings;
}

// --- New Event-based Architecture Types ---

export type EventStatus = 'draft' | 'scheduled' | 'live' | 'finished' | 'archived';

export interface Event {
  id: string;
  name: string;
  date: string;
  status: EventStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventFighter {
  id: string;
  eventId: string;
  fighterId: string;
  createdAt: string;
}

export interface EventVisitor {
  id: string;
  eventId: string;
  visitorId: string;
  createdAt: string;
}

export interface EventMatch {
  id: string;
  eventId: string;
  fighterAId?: string | null;
  fighterBId?: string | null;
  winnerId?: string | null;
  winType?: string;
  notes?: string;
  finishedAt?: string;
}

