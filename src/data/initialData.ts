import { AppDataState, Fighter, Fight, RuleItem, AppSettings, Visitor, Bet } from '../types';

export const defaultSettings: AppSettings = {
  minBet: 100,
  commissionPercent: 10,
  warningRatio: 2.0,
  criticalRatio: 3.0,
  maxVisitorsCapacity: 45,
  targetVisitorsCapacity: 35,
  maxVipGuests: 5,
  maxOrganizerFamily: 10,
  eventName: "Wilds's Ranch - ველური დასავლეთის ორთაბრძოლები",
  eventDate: new Date().toISOString().split('T')[0],
  soundEnabled: true,
};

export const initialFighters: Fighter[] = [];

export const defaultFights: Fight[] = [
  { id: 1, title: 'ბრძოლა #1 (Opening Fight)', fighterAId: '', fighterBId: '', status: 'scheduled' },
  { id: 2, title: 'ბრძოლა #2 (Co-Feature)', fighterAId: '', fighterBId: '', status: 'scheduled' },
  { id: 3, title: 'ბრძოლა #3 (Mid Card)', fighterAId: '', fighterBId: '', status: 'scheduled' },
  { id: 4, title: 'ბრძოლა #4 (Semi Final)', fighterAId: '', fighterBId: '', status: 'scheduled' },
  { id: 5, title: 'ბრძოლა #5 (Main Event)', fighterAId: '', fighterBId: '', status: 'scheduled' },
];

export const initialFights: Fight[] = defaultFights;

export const initialBets: Bet[] = [];

export const initialVisitors: Visitor[] = [];

export const initialRules: RuleItem[] = [
  // Fight Rules
  { id: 'r1', category: 'fight', text: 'ბრძოლა მიმდინარეობს მხოლოდ მუშტებით (Bare-knuckle boxing).' },
  { id: 'r2', category: 'fight', text: 'ნებისმიერი ცივი თუ ცეცხლსასროლი იარაღის გამოყენება მკაცრად აკრძალულია.' },
  { id: 'r3', category: 'fight', text: 'ბრძოლა იწყება და სრულდება მხოლოდ რანჩოს ოფიციალური მსაჯის ბრძანებით.' },
  { id: 'r4', category: 'fight', text: 'მესამე პირის ჩარევა რინგზე იწვევს მხარის დაუყოვნებლივ დისკვალიფიკაციას.' },
  { id: 'r5', category: 'fight', text: 'ბრძოლის გაყიდვა (Match Fixing) იწვევს მუდმივ გაძევებას რანჩოს ივენთებიდან.' },
  { id: 'r6', category: 'fight', text: 'მსაჯის საბოლოო ვერდიქტი გასაჩივრებას არ ექვემდებარება.' },

  // Betting Rules
  { id: 'rb1', category: 'betting', text: 'მინიმალური ფსონის ოდენობა შეადგენს 100$-ს.' },
  { id: 'rb2', category: 'betting', text: 'ფსონები მიიღება მხოლოდ უშუალოდ ბრძოლის დაწყებამდე. ბრძოლის დაწყებისთანავე ფსონები იკეტება.' },
  { id: 'rb3', category: 'betting', text: 'ორგანიზატორის საკომისიო შეადგენს საერთო ბანკის 10%-ს.' },
  { id: 'rb4', category: 'betting', text: 'პირველი 3 ფსონი თავისუფალია რისკების კონტროლისგან, რის შემდეგაც ამოქმედდება 2:1 და 3:1 ბალანსის ლიმიტები.' },
  { id: 'rb5', category: 'betting', text: 'ფსონის დადებით მოთამაშე ავტომატურად აცხადებს თანხმობას რანჩოს ყველა წესზე.' },

  // Ranch Territory Rules
  { id: 'rr1', category: 'ranch', text: 'ტერიტორიაზე დაიშვებიან მხოლოდ ოფიციალურად მოწვეული და რეგისტრირებული სტუმრები.' },
  { id: 'rr2', category: 'ranch', text: 'ტერიტორიაზე იარაღით შესვლა ჩვეულებრივი სტუმრებისთვის მკაცრად აკრძალულია.' },
  { id: 'rr3', category: 'ranch', text: 'იარაღის ტარების უფლება აქვთ მხოლოდ ორგანიზატორი ოჯახის წევრებს და VIP სტუმრებს.' },
  { id: 'rr4', category: 'ranch', text: 'ორგანიზატორს უფლება აქვს ნებისმიერ პირს უარი უთხრას ტერიტორიაზე შესვლაზე წესების დარღვევის შემთხვევაში.' },
];

export const getInitialData = (): AppDataState => {
  return {
    eventDate: defaultSettings.eventDate,
    fighters: initialFighters,
    fights: initialFights,
    bets: initialBets,
    visitors: initialVisitors,
    rules: initialRules,
    settings: defaultSettings,
  };
};

