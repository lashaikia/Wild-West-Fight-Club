import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Trophy, 
  Flame, 
  Zap, 
  Swords, 
  Percent, 
  CircleDollarSign, 
  Award, 
  Crown,
  Medal,
  TrendingUp,
  ShieldAlert
} from 'lucide-react';

export const Statistics: React.FC = () => {
  const { state, totalBetsAmount, totalCommissionAmount } = useApp();

  const fighters = [...state.fighters];

  // TOP Wins
  const topWins = [...fighters].sort((a, b) => b.wins - a.wins).slice(0, 5);

  // TOP Knockouts
  const topKOs = [...fighters].sort((a, b) => b.knockouts - a.knockouts).slice(0, 5);

  // TOP Win Streaks
  const topStreaks = [...fighters].sort((a, b) => b.currentStreak - a.currentStreak).slice(0, 5);

  // Most Fights
  const mostFights = [...fighters].sort((a, b) => b.fights - a.fights).slice(0, 5);

  // Top Win Rate (min 3 fights)
  const topWinRate = [...fighters]
    .filter((f) => f.fights >= 1)
    .sort((a, b) => b.winRate - a.winRate)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[#3d2b1f] pb-4">
        <h2 className="text-2xl font-rye text-gold-gradient flex items-center gap-2">
          <Trophy className="w-6 h-6 text-[#ffd700]" />
          <span>ორთაბრძოლების სტატისტიკა & ლიდერბორდი (Statistics)</span>
        </h2>
        <p className="text-xs text-[#b09e85] mt-1 font-western">
          TOP მებრძოლები, ნოკაუტების რეიტინგი, მოგებების სერიები და ფინანსური ანალიტიკა
        </p>
      </div>

      {/* Financial Analytics Summary */}
      <div className="bg-wood-card rounded-xl p-5 border-western-gold shadow-2xl grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#110c08] rounded-xl border border-[#3d2b1f] text-emerald-400">
            <CircleDollarSign className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] text-[#a08a70] uppercase font-bold">მიღებული ფსონების ჯამი</div>
            <div className="text-xl font-black text-emerald-400">${totalBetsAmount.toLocaleString()}</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#110c08] rounded-xl border border-[#3d2b1f] text-[#ffd700]">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] text-[#a08a70] uppercase font-bold">ორგანიზატორის შემოსავალი ({state.settings.commissionPercent}%)</div>
            <div className="text-xl font-black text-[#ffd700]">${totalCommissionAmount.toLocaleString()}</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#110c08] rounded-xl border border-[#3d2b1f] text-amber-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] text-[#a08a70] uppercase font-bold">საშუალო ბანკი 1 ბრძოლაზე</div>
            <div className="text-xl font-black text-amber-300">
              ${state.fights.length > 0 ? Math.round(totalBetsAmount / state.fights.length).toLocaleString() : 0}
            </div>
          </div>
        </div>
      </div>

      {/* Top Leaderboards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* Leaderboard 1: TOP Wins */}
        <div className="bg-wood-card rounded-xl p-4 border border-[#3d2b1f] space-y-3">
          <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-2">
            <h3 className="font-rye text-sm text-[#ffd700] flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-[#ffd700]" />
              <span>ყველაზე მეტი მოგება</span>
            </h3>
            <span className="text-[10px] text-[#a08a70] uppercase font-bold">WINS</span>
          </div>

          <div className="space-y-2">
            {topWins.map((f, idx) => (
              <div key={f.id} className="bg-[#110c08] p-2.5 rounded-lg border border-[#281a10] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className={`w-5 h-5 rounded-full font-bold text-[10px] flex items-center justify-center ${
                    idx === 0 ? 'bg-[#ffd700] text-black font-black' : idx === 1 ? 'bg-slate-300 text-black' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-[#281c13] text-[#a08a70]'
                  }`}>
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-white">{f.firstName} {f.lastName}</div>
                    <div className="text-[10px] text-[#c59b27] italic font-western">{f.family}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-emerald-400 text-sm">{f.wins} W</div>
                  <div className="text-[9px] text-[#a08a70]">{f.fights} ბრძოლა</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard 2: TOP Knockouts (KO) */}
        <div className="bg-wood-card rounded-xl p-4 border border-[#3d2b1f] space-y-3">
          <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-2">
            <h3 className="font-rye text-sm text-rose-400 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-rose-500" />
              <span>ყველაზე მეტი ნოკაუტი (KO)</span>
            </h3>
            <span className="text-[10px] text-[#a08a70] uppercase font-bold">KNOCKOUTS</span>
          </div>

          <div className="space-y-2">
            {topKOs.map((f, idx) => (
              <div key={f.id} className="bg-[#110c08] p-2.5 rounded-lg border border-[#281a10] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className={`w-5 h-5 rounded-full font-bold text-[10px] flex items-center justify-center ${
                    idx === 0 ? 'bg-rose-600 text-white' : 'bg-[#281c13] text-[#a08a70]'
                  }`}>
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-white">{f.firstName} {f.lastName}</div>
                    <div className="text-[10px] text-[#c59b27] italic font-western">{f.rpName}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[#ffd700] text-sm">{f.knockouts} KO</div>
                  <div className="text-[9px] text-[#a08a70]">{f.wins} მოგებიდან</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard 3: Longest Win Streak */}
        <div className="bg-wood-card rounded-xl p-4 border border-[#3d2b1f] space-y-3">
          <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-2">
            <h3 className="font-rye text-sm text-amber-400 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500" />
              <span>მოგებების სერია (Streak)</span>
            </h3>
            <span className="text-[10px] text-[#a08a70] uppercase font-bold">STREAK</span>
          </div>

          <div className="space-y-2">
            {topStreaks.map((f, idx) => (
              <div key={f.id} className="bg-[#110c08] p-2.5 rounded-lg border border-[#281a10] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className={`w-5 h-5 rounded-full font-bold text-[10px] flex items-center justify-center ${
                    idx === 0 ? 'bg-amber-500 text-black font-bold' : 'bg-[#281c13] text-[#a08a70]'
                  }`}>
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-white">{f.firstName} {f.lastName}</div>
                    <div className="text-[10px] text-[#c59b27] italic font-western">{f.family}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-amber-400 text-sm">{f.currentStreak} W</div>
                  <div className="text-[9px] text-[#a08a70]">მიმდინარე</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard 4: Most Fights */}
        <div className="bg-wood-card rounded-xl p-4 border border-[#3d2b1f] space-y-3">
          <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-2">
            <h3 className="font-rye text-sm text-[#e5d8c5] flex items-center gap-1.5">
              <Swords className="w-4 h-4 text-[#c59b27]" />
              <span>ყველაზე მეტი ჩატარებული ბრძოლა</span>
            </h3>
            <span className="text-[10px] text-[#a08a70] uppercase font-bold">EXPERIENCE</span>
          </div>

          <div className="space-y-2">
            {mostFights.map((f, idx) => (
              <div key={f.id} className="bg-[#110c08] p-2.5 rounded-lg border border-[#281a10] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#281c13] text-[#a08a70] font-bold text-[10px] flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-white">{f.firstName} {f.lastName}</div>
                    <div className="text-[10px] text-[#c59b27] italic font-western">{f.rpName}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-white text-sm">{f.fights}</div>
                  <div className="text-[9px] text-[#a08a70]">ბრძოლა</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard 5: Top Win Rate % */}
        <div className="bg-wood-card rounded-xl p-4 border border-[#3d2b1f] space-y-3 md:col-span-2 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-2">
            <h3 className="font-rye text-sm text-emerald-400 flex items-center gap-1.5">
              <Percent className="w-4 h-4 text-emerald-500" />
              <span>საუკეთესო WIN RATE (%)</span>
            </h3>
            <span className="text-[10px] text-[#a08a70] uppercase font-bold">WIN %</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {topWinRate.map((f, idx) => (
              <div key={f.id} className="bg-[#110c08] p-2.5 rounded-lg border border-[#281a10] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#281c13] text-emerald-400 font-bold text-[10px] flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-white">{f.firstName} {f.lastName}</div>
                    <div className="text-[10px] text-[#c59b27] italic font-western">{f.wins}W - {f.losses}L</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-black text-emerald-400 text-sm">{f.winRate}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
