import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Fight, FightStatus, WinType, Fighter } from '../types';
import { 
  Scroll, 
  Swords, 
  Lock, 
  Unlock, 
  Trophy, 
  CheckCircle2, 
  CircleDollarSign, 
  HelpCircle, 
  Flame, 
  X,
  AlertOctagon,
  RefreshCw
} from 'lucide-react';

export const FightCard: React.FC = () => {
  const { 
    state, 
    updateFightPair, 
    updateFightStatus, 
    finishFight, 
    getFightBettingSummary, 
    setActiveTab,
    isAdmin
  } = useApp();

  // Modal State for Declare Winner
  const [selectedFightToFinish, setSelectedFightToFinish] = useState<Fight | null>(null);
  const [winnerId, setWinnerId] = useState<string>('');
  const [winType, setWinType] = useState<WinType>('KO');
  const [notes, setNotes] = useState<string>('');

  const activeFighters = state.fighters.filter((f) => f.status === 'active');

  const handleOpenDeclareWinner = (fight: Fight) => {
    setSelectedFightToFinish(fight);
    setWinnerId(fight.fighterAId);
    setWinType('KO');
    setNotes('');
  };

  const handleConfirmFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFightToFinish || !winnerId) return;

    finishFight(selectedFightToFinish.id, winnerId, winType, notes);
    setSelectedFightToFinish(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#3d2b1f] pb-4">
        <div>
          <h2 className="text-2xl font-rye text-gold-gradient flex items-center gap-2">
            <Scroll className="w-6 h-6 text-[#c59b27]" />
            <span>ღონისძიების ფაით ქარდი (Fight Card)</span>
          </h2>
          <p className="text-xs text-[#b09e85] mt-1 font-western">
            10 მებრძოლი &bull; 5 დამოუკიდებელი ბრძოლა &bull; ტურნირი არ არის (ორგანიზატორს შეუძლია წყვილების შეცვლა)
          </p>
        </div>

        <div className="bg-[#110c08] border border-[#3d2b1f] px-3.5 py-1.5 rounded-lg text-xs flex items-center gap-2 text-[#ffd700]">
          <Swords className="w-4 h-4 text-[#8b0000]" />
          <span>სულ 5 ბრძოლა</span>
        </div>
      </div>

      {/* 5 Fights List */}
      <div className="space-y-4">
        {state.fights.map((fight) => {
          const fighterA = state.fighters.find((f) => f.id === fight.fighterAId);
          const fighterB = state.fighters.find((f) => f.id === fight.fighterBId);
          const summary = getFightBettingSummary(fight.id);
          const winner = state.fighters.find((f) => f.id === fight.winnerId);

          return (
            <div
              key={fight.id}
              className="bg-wood-card rounded-xl border border-[#3d2b1f] hover:border-[#8b6d3a] p-5 shadow-xl relative overflow-hidden transition"
            >
              {/* Top Fight Title & Status */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#3d2b1f] pb-3 mb-4">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#281c13] border border-[#8b6d3a] text-[#ffd700] font-rye font-bold text-sm flex items-center justify-center">
                    #{fight.id}
                  </span>
                  <div>
                    <h3 className="font-bold text-sm text-[#e5d8c5]">{fight.title}</h3>
                    <p className="text-[10px] text-[#a08a70]">
                      სულ ბანკი: <strong className="text-emerald-400">${summary.totalBank.toLocaleString()}</strong> &bull; შეფარდება: <strong className="text-[#ffd700]">{summary.ratioAtoB}:1</strong>
                    </p>
                  </div>
                </div>

                {/* Status Badge & Control */}
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full uppercase border ${
                      fight.status === 'finished'
                        ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                        : fight.status === 'locked'
                        ? 'bg-rose-950 text-rose-400 border-rose-800'
                        : 'bg-amber-950 text-amber-400 border-amber-800'
                    }`}
                  >
                    {fight.status === 'finished' ? 'დასრულებული' : fight.status === 'locked' ? 'ფსონები ჩაკეტილია (მიმდინარე)' : 'დაგეგმილი (ფსონები ღიაა)'}
                  </span>

                  {/* Toggle Status Buttons */}
                  {isAdmin && fight.status !== 'finished' && (
                    <button
                      onClick={() => updateFightStatus(fight.id, fight.status === 'scheduled' ? 'locked' : 'scheduled')}
                      className={`p-1.5 rounded border transition ${
                        fight.status === 'scheduled'
                          ? 'bg-[#281c13] hover:bg-rose-900/50 text-rose-400 border-rose-800'
                          : 'bg-[#281c13] hover:bg-emerald-900/50 text-emerald-400 border-emerald-800'
                      }`}
                      title={fight.status === 'scheduled' ? 'ფსონების ჩაკეტვა' : 'ფსონების გახსნა'}
                    >
                      {fight.status === 'scheduled' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>

              {/* Fighter A vs Fighter B Cards */}
              <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center my-2">
                
                {/* Fighter A Selector / Display */}
                <div className={`md:col-span-5 p-4 rounded-xl border transition ${
                  fight.winnerId === fighterA?.id ? 'bg-emerald-950/30 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-[#110c08] border-[#3d2b1f]'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-[#281c13] border-2 border-[#8b6d3a] flex items-center justify-center text-[#c59b27] font-rye font-bold text-sm shrink-0">
                      {fighterA ? fighterA.firstName.charAt(0) : 'A'}
                    </div>

                    <div className="flex-1 min-w-0">
                      <label className="text-[10px] text-[#a08a70] uppercase font-bold block mb-0.5">მებრძოლი A</label>
                      {isAdmin && fight.status === 'scheduled' ? (
                        <select
                          value={fight.fighterAId}
                          onChange={(e) => updateFightPair(fight.id, e.target.value, fight.fighterBId)}
                          className="w-full bg-[#1b140e] border border-[#5a3e2b] text-[#e5d8c5] text-xs rounded-lg p-1.5 focus:outline-none focus:border-[#c59b27]"
                        >
                          {activeFighters.map((f) => (
                            <option key={f.id} value={f.id} disabled={f.id === fight.fighterBId}>
                              {f.firstName} {f.lastName} ({f.rpName})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="font-bold text-sm text-[#e5d8c5] truncate">
                          {fighterA ? `${fighterA.firstName} ${fighterA.lastName}` : 'TBD'}
                        </div>
                      )}
                      <p className="text-[11px] text-[#c59b27] italic font-western truncate mt-0.5">
                        {fighterA?.rpName}
                      </p>
                      <div className="text-[11px] text-emerald-400 font-semibold mt-1">
                        ფსონი: ${summary.totalA.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* VS Badge */}
                <div className="md:col-span-1 text-center flex flex-col items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8b0000] to-[#5a0000] border border-[#ffd700] text-[#ffd700] font-rye font-bold text-sm flex items-center justify-center shadow-lg my-1">
                    VS
                  </div>
                </div>

                {/* Fighter B Selector / Display */}
                <div className={`md:col-span-5 p-4 rounded-xl border transition ${
                  fight.winnerId === fighterB?.id ? 'bg-emerald-950/30 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-[#110c08] border-[#3d2b1f]'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0 text-right">
                      <label className="text-[10px] text-[#a08a70] uppercase font-bold block mb-0.5">მებრძოლი B</label>
                      {isAdmin && fight.status === 'scheduled' ? (
                        <select
                          value={fight.fighterBId}
                          onChange={(e) => updateFightPair(fight.id, fight.fighterAId, e.target.value)}
                          className="w-full bg-[#1b140e] border border-[#5a3e2b] text-[#e5d8c5] text-xs rounded-lg p-1.5 focus:outline-none focus:border-[#c59b27] text-right"
                        >
                          {activeFighters.map((f) => (
                            <option key={f.id} value={f.id} disabled={f.id === fight.fighterAId}>
                              {f.firstName} {f.lastName} ({f.rpName})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="font-bold text-sm text-[#e5d8c5] truncate">
                          {fighterB ? `${fighterB.firstName} ${fighterB.lastName}` : 'TBD'}
                        </div>
                      )}
                      <p className="text-[11px] text-[#c59b27] italic font-western truncate mt-0.5">
                        {fighterB?.rpName}
                      </p>
                      <div className="text-[11px] text-emerald-400 font-semibold mt-1">
                        ფსონი: ${summary.totalB.toLocaleString()}
                      </div>
                    </div>

                    <div className="w-12 h-12 rounded-lg bg-[#281c13] border-2 border-[#8b6d3a] flex items-center justify-center text-[#c59b27] font-rye font-bold text-sm shrink-0">
                      {fighterB ? fighterB.firstName.charAt(0) : 'B'}
                    </div>
                  </div>
                </div>

              </div>

              {/* Result Summary or Actions Bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 mt-3 border-t border-[#281a10] text-xs">
                {fight.status === 'finished' ? (
                  <div className="w-full bg-[#110c08] p-3 rounded-lg border border-emerald-900/60 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-[#ffd700]" />
                      <div>
                        <span className="text-[#a08a70]">გამარჯვებული:</span>{' '}
                        <strong className="text-emerald-400 text-sm">{winner ? `${winner.firstName} ${winner.lastName}` : 'TBD'}</strong>{' '}
                        <span className="bg-emerald-900/60 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-bold border border-emerald-700 ml-1">
                          {fight.winType}
                        </span>
                      </div>
                    </div>
                    {fight.notes && <div className="text-[11px] text-[#b09e85] italic">"{fight.notes}"</div>}
                  </div>
                ) : (
                  <div className="flex items-center justify-between w-full">
                    <button
                      onClick={() => setActiveTab('betting')}
                      className="text-xs text-[#c59b27] hover:text-[#ffd700] flex items-center gap-1 transition font-semibold"
                    >
                      <CircleDollarSign className="w-4 h-4" />
                      <span>ფსონის დადება / დეტალები &rarr;</span>
                    </button>

                    {isAdmin && (
                      <button
                        onClick={() => handleOpenDeclareWinner(fight)}
                        className="bg-gradient-to-r from-emerald-800 to-emerald-950 hover:from-emerald-700 hover:to-emerald-900 text-emerald-100 font-bold text-xs px-4 py-2 rounded-lg border border-emerald-600 shadow-md transition flex items-center gap-1.5"
                      >
                        <Trophy className="w-4 h-4 text-[#ffd700]" />
                        <span>გამარჯვებულის გამოცხადება</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Declare Winner Modal */}
      {selectedFightToFinish && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-parchment-modal w-full max-w-md rounded-xl p-6 border-western-gold shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#8b6d3a] pb-3">
              <h3 className="font-rye text-lg text-gold-gradient flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#ffd700]" />
                <span>გამარჯვებულის დაფიქსირება</span>
              </h3>
              <button onClick={() => setSelectedFightToFinish(null)} className="text-[#a08a70] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmFinish} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#c59b27] font-bold mb-1">აირჩიეთ გამარჯვებული მებრძოლი</label>
                <div className="grid grid-cols-2 gap-2">
                  {[selectedFightToFinish.fighterAId, selectedFightToFinish.fighterBId].map((fId) => {
                    const fighter = state.fighters.find((f) => f.id === fId);
                    const isSelected = winnerId === fId;
                    return (
                      <button
                        key={fId}
                        type="button"
                        onClick={() => setWinnerId(fId)}
                        className={`p-3 rounded-xl border text-center font-bold transition flex flex-col items-center gap-1 ${
                          isSelected
                            ? 'bg-emerald-950 border-emerald-500 text-emerald-300 shadow-md'
                            : 'bg-[#110c08] border-[#3d2b1f] text-[#a08a70] hover:border-[#8b6d3a]'
                        }`}
                      >
                        <span className="text-sm">{fighter ? `${fighter.firstName} ${fighter.lastName}` : 'TBD'}</span>
                        <span className="text-[10px] text-[#c59b27] italic font-western">{fighter?.rpName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[#c59b27] font-bold mb-1">მოგების ტიპი (Win Type)</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['KO', 'TKO', 'Decision', 'Submission'] as WinType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setWinType(type)}
                      className={`p-2 rounded-lg border font-bold text-xs transition ${
                        winType === type
                          ? 'bg-[#8b0000] border-[#ffd700] text-[#ffd700]'
                          : 'bg-[#110c08] border-[#3d2b1f] text-[#a08a70]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[#c59b27] font-bold mb-1">შენიშვნები / მსაჯის კომენტარი</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="მაგ: მე-2 რაუნდში მარჯვენა ჰუკით ნოკაუტი..."
                  className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#8b6d3a]">
                <button
                  type="button"
                  onClick={() => setSelectedFightToFinish(null)}
                  className="px-4 py-2 bg-[#281c13] hover:bg-[#3d2b1f] text-[#a08a70] rounded-lg transition"
                >
                  გაუქმება
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-emerald-800 to-emerald-950 hover:from-emerald-700 hover:to-emerald-900 text-white font-bold rounded-lg border border-emerald-500 shadow-lg transition"
                >
                  შედეგის დადასტურება
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
