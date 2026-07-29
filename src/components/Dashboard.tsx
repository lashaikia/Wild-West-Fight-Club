import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Calendar, 
  Swords, 
  Scroll, 
  CircleDollarSign, 
  Percent, 
  Users, 
  AlertTriangle, 
  ShieldAlert, 
  Lock, 
  ArrowRight,
  Sparkles,
  Zap
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { 
    state, 
    setActiveTab, 
    totalBetsAmount, 
    totalCommissionAmount, 
    totalVisitorsCount, 
    territoryOverflowAlert,
    getFightBettingSummary 
  } = useApp();

  const activeFightersCount = state.fighters.filter((f) => f.status === 'active').length;
  const plannedFightsCount = state.fights.length;

  // Gather all fight risk alerts
  const fightSummaries = state.fights.map((f) => getFightBettingSummary(f.id));
  const warningSummaries = fightSummaries.filter((s) => s.status === 'warning');
  const criticalSummaries = fightSummaries.filter((s) => s.status === 'critical');

  return (
    <div className="space-y-6">
      {/* Event Header Banner */}
      <div className="bg-wood-card rounded-xl p-6 relative overflow-hidden border-western-gold">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#8b0000]/20 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#c59b27] tracking-widest uppercase mb-1">
              <Sparkles className="w-4 h-4 text-[#ffd700]" />
              <span>ყოველკვირეული ორთაბრძოლების ცენტრი</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-rye text-gold-gradient">
              {state.settings.eventName}
            </h2>
            <p className="text-sm text-[#b09e85] mt-1 font-western">
              ორგანიზატორის სრული მართვის პანელი &bull; MacFarlane's Ranch
            </p>
          </div>

          <div className="flex items-center gap-3 bg-[#110c08] px-4 py-2.5 rounded-lg border border-[#3d2b1f] shadow-inner">
            <Calendar className="w-5 h-5 text-[#c59b27]" />
            <div>
              <div className="text-[10px] text-[#a08a70] uppercase tracking-wider">ღონისძიების თარიღი</div>
              <div className="text-sm font-bold text-[#e5d8c5]">{state.eventDate}</div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid (6 Main Stat Boxes) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* Stat 1: Fighters */}
        <div 
          onClick={() => setActiveTab('fighters')}
          className="bg-wood-card p-4 rounded-xl cursor-pointer hover:border-[#c59b27] transition group"
        >
          <div className="flex items-center justify-between text-[#a08a70] mb-2">
            <span className="text-xs font-bold uppercase">მებრძოლები</span>
            <Swords className="w-4 h-4 text-[#c59b27] group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-black text-[#e5d8c5]">{activeFightersCount}</div>
          <div className="text-[10px] text-[#8b6d3a] mt-1">აქტიური მონაწილე</div>
        </div>

        {/* Stat 2: Fights */}
        <div 
          onClick={() => setActiveTab('fightCard')}
          className="bg-wood-card p-4 rounded-xl cursor-pointer hover:border-[#c59b27] transition group"
        >
          <div className="flex items-center justify-between text-[#a08a70] mb-2">
            <span className="text-xs font-bold uppercase">ბრძოლები</span>
            <Scroll className="w-4 h-4 text-[#c59b27] group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-black text-[#e5d8c5]">{plannedFightsCount}</div>
          <div className="text-[10px] text-[#8b6d3a] mt-1">5 დამოუკიდებელი წყვილი</div>
        </div>

        {/* Stat 3: Total Bets */}
        <div 
          onClick={() => setActiveTab('betting')}
          className="bg-wood-card p-4 rounded-xl cursor-pointer hover:border-[#c59b27] transition group"
        >
          <div className="flex items-center justify-between text-[#a08a70] mb-2">
            <span className="text-xs font-bold uppercase">სულ ბანკი</span>
            <CircleDollarSign className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-black text-emerald-400">${totalBetsAmount.toLocaleString()}</div>
          <div className="text-[10px] text-[#8b6d3a] mt-1">შეგროვილი ფსონები</div>
        </div>

        {/* Stat 4: Organizer Commission */}
        <div 
          onClick={() => setActiveTab('betting')}
          className="bg-wood-card p-4 rounded-xl cursor-pointer hover:border-[#c59b27] transition group"
        >
          <div className="flex items-center justify-between text-[#a08a70] mb-2">
            <span className="text-xs font-bold uppercase">საკომისიო</span>
            <Percent className="w-4 h-4 text-[#ffd700] group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-black text-[#ffd700]">${totalCommissionAmount.toLocaleString()}</div>
          <div className="text-[10px] text-[#8b6d3a] mt-1">ორგანიზატორის {state.settings.commissionPercent}%</div>
        </div>

        {/* Stat 5: Visitors Count */}
        <div 
          onClick={() => setActiveTab('visitors')}
          className={`bg-wood-card p-4 rounded-xl cursor-pointer hover:border-[#c59b27] transition group ${
            territoryOverflowAlert ? 'border-rose-600 bg-rose-950/20' : ''
          }`}
        >
          <div className="flex items-center justify-between text-[#a08a70] mb-2">
            <span className="text-xs font-bold uppercase">სტუმრები</span>
            <Users className={`w-4 h-4 ${territoryOverflowAlert ? 'text-rose-400 animate-bounce' : 'text-[#c59b27]'}`} />
          </div>
          <div className={`text-2xl font-black ${territoryOverflowAlert ? 'text-rose-400' : 'text-[#e5d8c5]'}`}>
            {totalVisitorsCount} <span className="text-xs font-normal text-[#8b6d3a]">/ {state.settings.maxVisitorsCapacity}</span>
          </div>
          <div className="text-[10px] text-[#8b6d3a] mt-1">ტერიტორიაზე მყოფი</div>
        </div>

        {/* Stat 6: Active Alerts */}
        <div 
          className={`bg-wood-card p-4 rounded-xl transition ${
            criticalSummaries.length > 0 ? 'border-rose-600 bg-rose-950/30' : warningSummaries.length > 0 ? 'border-amber-500 bg-amber-950/20' : ''
          }`}
        >
          <div className="flex items-center justify-between text-[#a08a70] mb-2">
            <span className="text-xs font-bold uppercase">გაფრთხილებები</span>
            <AlertTriangle className={`w-4 h-4 ${criticalSummaries.length > 0 ? 'text-rose-400 animate-pulse' : 'text-amber-400'}`} />
          </div>
          <div className="text-2xl font-black text-amber-300">
            {criticalSummaries.length + warningSummaries.length + (territoryOverflowAlert ? 1 : 0)}
          </div>
          <div className="text-[10px] text-[#8b6d3a] mt-1">საჭიროებს ყურადღებას</div>
        </div>
      </div>

      {/* ALERTS SYSTEM (გაფრთხილებები) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-2">
          <h3 className="font-rye text-lg text-gold-gradient flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#8b0000]" />
            <span>სისტემური შეტყობინებები & გაფრთხილებები (Alerts)</span>
          </h3>
          <span className="text-xs text-[#a08a70] font-western">ავტომატური რისკ-მონიტორინგი</span>
        </div>

        {/* Alert Case 1: Visitor Limit Overflow */}
        {territoryOverflowAlert && (
          <div className="bg-rose-950/60 border-2 border-rose-600 rounded-xl p-4 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-rose-600/30 rounded-lg text-rose-400 mt-0.5">
                <Users className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="font-bold text-rose-200 text-sm flex items-center gap-2">
                  <span>ლიმიტის გადაჭარბება! რანჩოს ტერიტორიაზე იმყოფება {totalVisitorsCount} ადამიანი!</span>
                  <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">CRITICAL OVERFLOW</span>
                </div>
                <p className="text-xs text-rose-300/90 mt-1">
                  მაქსიმალური დასაშვები ლიმიტი არის <strong>{state.settings.maxVisitorsCapacity} ადამიანი</strong>. 
                  <strong className="text-amber-300 ml-1">რეკომენდაცია:</strong> შემცირდეს სტუმრების რაოდენობა თითო მებრძოლზე <strong>1 ადამიანამდე</strong> (მიზნობრივი რაოდენობა: {state.settings.targetVisitorsCapacity} ადამიანი).
                </p>
              </div>
            </div>
            <button 
              onClick={() => setActiveTab('visitors')}
              className="bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs px-3 py-2 rounded-lg transition whitespace-nowrap self-end md:self-center"
            >
              სტუმრების მართვა &rarr;
            </button>
          </div>
        )}

        {/* Alert Case 2: Critical Betting Imbalance (3:1 or higher) */}
        {criticalSummaries.map((summary) => (
          <div key={summary.fightId} className="bg-rose-950/40 border border-rose-600 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-rose-600/20 rounded-lg text-rose-400 mt-0.5">
                <Lock className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <div className="font-bold text-rose-200 text-sm flex items-center gap-2">
                  <span>ბრძოლა #{summary.fightId}: კრიტიკული ფსონების დისბალანსი ({summary.maxRatio}:1)</span>
                  <span className="bg-rose-700 text-white text-[10px] font-bold px-2 py-0.5 rounded">3:1+ LIMIT</span>
                </div>
                <p className="text-xs text-rose-300 mt-1">
                  <strong>აუცილებლად შეაჩერეთ ამ მებრძოლზე ფსონების მიღება:</strong>{' '}
                  <span className="text-[#ffd700] font-bold">{summary.overloadedFighterName}</span>. 
                  აპლიკაციამ ავტომატურად დაბლოკა ფსონის დამატება გადატვირთულ მხარეს. ფსონები ღიაა მეორე მებრძოლზე (<strong>{summary.underloadedFighterName}</strong>).
                </p>
              </div>
            </div>
            <button 
              onClick={() => setActiveTab('betting')}
              className="bg-[#281c13] hover:bg-[#3d2b1f] text-[#ffd700] border border-[#c59b27] text-xs font-bold px-3 py-2 rounded-lg transition whitespace-nowrap self-end md:self-center"
            >
              ფსონების პანელი &rarr;
            </button>
          </div>
        ))}

        {/* Alert Case 3: Warning Betting Imbalance (2:1 to 3:1) */}
        {warningSummaries.map((summary) => (
          <div key={summary.fightId} className="bg-amber-950/40 border border-amber-500 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400 mt-0.5">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-amber-200 text-sm flex items-center gap-2">
                  <span>ბრძოლა #{summary.fightId}: ფსონების შეფარდების გაფრთხილება ({summary.maxRatio}:1)</span>
                  <span className="bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">2:1 WARNING</span>
                </div>
                <p className="text-xs text-amber-300/90 mt-1">
                  თანხა ერთ მხარეს 2-ჯერ მეტი გახდა. <strong>რეკომენდებულია ამ მებრძოლზე ფსონების დროებითი შეჩერება:</strong>{' '}
                  <span className="text-[#ffd700] font-bold">{summary.overloadedFighterName}</span>. 
                  სასურველია მეტი ფსონი <span className="text-emerald-300 font-bold">{summary.underloadedFighterName}</span>-ზე!
                </p>
              </div>
            </div>
            <button 
              onClick={() => setActiveTab('betting')}
              className="bg-[#281c13] hover:bg-[#3d2b1f] text-amber-300 border border-amber-500 text-xs font-bold px-3 py-2 rounded-lg transition whitespace-nowrap self-end md:self-center"
            >
              შემოწმება &rarr;
            </button>
          </div>
        ))}

        {/* No Alerts State */}
        {!territoryOverflowAlert && warningSummaries.length === 0 && criticalSummaries.length === 0 && (
          <div className="bg-wood-dark p-4 rounded-xl border border-emerald-900/60 text-emerald-300 text-xs flex items-center gap-3">
            <Zap className="w-5 h-5 text-emerald-400" />
            <div>
              <span className="font-bold">ყველა პარამეტრი ნორმაშია!</span> ფსონების ბალანსი უსაფრთხო ზონაშია (&lt; 2:1) და სტუმრების რაოდენობა არ აჭარბებს ლიმიტს.
            </div>
          </div>
        )}
      </div>

      {/* Overview Fights Card Preview */}
      <div className="bg-wood-card rounded-xl p-5 border border-[#3d2b1f] space-y-4">
        <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-3">
          <h3 className="font-rye text-lg text-gold-gradient flex items-center gap-2">
            <Scroll className="w-5 h-5 text-[#c59b27]" />
            <span>დაგეგმილი 5 ბრძოლის მიმოხილვა</span>
          </h3>
          <button 
            onClick={() => setActiveTab('fightCard')}
            className="text-xs text-[#c59b27] hover:text-[#ffd700] flex items-center gap-1 transition"
          >
            <span>სრული ფაით ქარდი</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {state.fights.map((fight) => {
            const fighterA = state.fighters.find((f) => f.id === fight.fighterAId);
            const fighterB = state.fighters.find((f) => f.id === fight.fighterBId);
            const summary = getFightBettingSummary(fight.id);

            return (
              <div 
                key={fight.id} 
                onClick={() => setActiveTab('fightCard')}
                className="bg-[#120c08] p-3.5 rounded-lg border border-[#3d2b1f] hover:border-[#8b6d3a] cursor-pointer transition space-y-2.5"
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-[#a08a70]">
                  <span>{fight.title}</span>
                  <span className={`px-2 py-0.5 rounded uppercase ${
                    fight.status === 'finished' 
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      : fight.status === 'locked'
                      ? 'bg-rose-950 text-rose-400 border border-rose-800'
                      : 'bg-amber-950 text-amber-400 border border-amber-800'
                  }`}>
                    {fight.status === 'finished' ? 'დასრულებული' : fight.status === 'locked' ? 'ჩაკეტილი' : 'დაგეგმილი'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold py-1">
                  <div className="text-left w-2/5 truncate">
                    <span className="text-[#e5d8c5]">{fighterA ? `${fighterA.firstName} ${fighterA.lastName}` : 'TBD'}</span>
                    <div className="text-[10px] text-[#8b6d3a]">${summary.totalA.toLocaleString()}</div>
                  </div>

                  <span className="font-rye text-sm text-[#8b0000]">VS</span>

                  <div className="text-right w-2/5 truncate">
                    <span className="text-[#e5d8c5]">{fighterB ? `${fighterB.firstName} ${fighterB.lastName}` : 'TBD'}</span>
                    <div className="text-[10px] text-[#8b6d3a]">${summary.totalB.toLocaleString()}</div>
                  </div>
                </div>

                <div className="text-[10px] text-[#a08a70] flex items-center justify-between pt-1 border-t border-[#23180f]">
                  <span>სულ ბანკი: <strong className="text-emerald-400">${summary.totalBank.toLocaleString()}</strong></span>
                  <span>შეფარდება: <strong className="text-[#ffd700]">{summary.ratioAtoB}:1</strong></span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
