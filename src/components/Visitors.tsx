import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Visitor, GuestCategory } from '../types';
import { 
  Users, 
  UserPlus, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Crown, 
  ShieldCheck, 
  UserCheck, 
  Trash2, 
  Edit2, 
  Search, 
  X,
  Target
} from 'lucide-react';

export const Visitors: React.FC = () => {
  const { 
    state, 
    addVisitor, 
    updateVisitor, 
    deleteVisitor, 
    toggleVisitorCheckIn, 
    totalVisitorsCount, 
    territoryOverflowAlert,
    isAdmin
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | GuestCategory>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVisitor, setEditingVisitor] = useState<Visitor | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState<GuestCategory>('fighter_guest');
  const [associatedFighterId, setAssociatedFighterId] = useState<string>('');
  const [family, setFamily] = useState('');
  const [checkedIn, setCheckedIn] = useState(true);
  const [notes, setNotes] = useState('');

  const activeFighters = state.fighters.filter((f) => f.status === 'active');
  const checkedInCount = state.visitors.filter((v) => v.checkedIn).length;

  const fighterGuestsCount = state.visitors.filter((v) => v.category === 'fighter_guest').length;
  const vipGuestsCount = state.visitors.filter((v) => v.category === 'vip').length;
  const organizerFamilyCount = state.visitors.filter((v) => v.category === 'organizer_family').length;

  const handleOpenAddModal = () => {
    setEditingVisitor(null);
    setName('');
    setCategory('fighter_guest');
    setAssociatedFighterId(activeFighters[0]?.id || '');
    setFamily('');
    setCheckedIn(true);
    setNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (v: Visitor) => {
    setEditingVisitor(v);
    setName(v.name);
    setCategory(v.category);
    setAssociatedFighterId(v.associatedFighterId || '');
    setFamily(v.family || '');
    setCheckedIn(v.checkedIn);
    setNotes(v.notes || '');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingVisitor) {
      updateVisitor(editingVisitor.id, {
        name: name.trim(),
        category,
        associatedFighterId: category === 'fighter_guest' ? associatedFighterId : undefined,
        family: family.trim(),
        checkedIn,
        notes: notes.trim(),
      });
    } else {
      addVisitor({
        name: name.trim(),
        category,
        associatedFighterId: category === 'fighter_guest' ? associatedFighterId : undefined,
        family: family.trim(),
        checkedIn,
        notes: notes.trim(),
      });
    }
    setIsModalOpen(false);
  };

  const filteredVisitors = state.visitors.filter((v) => {
    const matchesSearch = `${v.name} ${v.family} ${v.notes}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || v.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#3d2b1f] pb-4">
        <div>
          <h2 className="text-2xl font-rye text-gold-gradient flex items-center gap-2">
            <Users className="w-6 h-6 text-[#c59b27]" />
            <span>რანჩოს ტერიტორია & სტუმრების მართვა (Visitors)</span>
          </h2>
          <p className="text-xs text-[#b09e85] mt-1 font-western">
            ტერიტორიის ტევადობის კონტროლი &bull; მაქსიმალური ლიმიტი: <strong>{state.settings.maxVisitorsCapacity} ადამიანი</strong> (მიზნობრივი: {state.settings.targetVisitorsCapacity})
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 bg-gradient-to-r from-[#8b0000] to-[#5a0000] hover:from-[#a00000] hover:to-[#6a0000] text-[#ffd700] font-bold text-xs px-4 py-2.5 rounded-lg border border-[#c59b27] shadow-lg transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>ახალი სტუმრის რეგისტრაცია</span>
          </button>
        )}
      </div>

      {/* OVERFLOW WARNING ALERT BANNER */}
      {territoryOverflowAlert ? (
        <div className="bg-rose-950/80 border-2 border-rose-600 rounded-xl p-5 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-rose-600/30 rounded-lg text-rose-400 mt-0.5">
              <AlertTriangle className="w-7 h-7 animate-bounce" />
            </div>
            <div>
              <div className="font-bold text-rose-100 text-base flex items-center gap-2">
                <span>ყურადღება: ტერიტორიის ტევადობის ლიმიტი გადაჭარბებულია!</span>
                <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">OVERFLOW</span>
              </div>
              <p className="text-xs text-rose-200 mt-1">
                ტერიტორიაზე ამჟამად იმყოფება <strong>{totalVisitorsCount} ადამიანი</strong> (ზღვარი: {state.settings.maxVisitorsCapacity}).
                <br />
                <strong className="text-[#ffd700]">რეკომენდაცია:</strong> შემცირდეს სტუმრების რაოდენობა თითო მებრძოლზე <strong>1 ადამიანამდე</strong> (სურვილი: {state.settings.targetVisitorsCapacity} ადამიანი).
              </p>
            </div>
          </div>
          <div className="bg-[#110c08] p-3 rounded-lg border border-rose-700 text-center shrink-0">
            <div className="text-[10px] text-rose-400 uppercase font-bold">მიმდინარე / ლიმიტი</div>
            <div className="text-2xl font-black text-rose-400">{totalVisitorsCount} / {state.settings.maxVisitorsCapacity}</div>
          </div>
        </div>
      ) : (
        <div className="bg-wood-card p-4 rounded-xl border border-emerald-900/60 flex items-center justify-between text-xs text-emerald-300">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" />
            <span><strong>ტერიტორიის მდგომარეობა ნორმაშია:</strong> {totalVisitorsCount} / {state.settings.maxVisitorsCapacity} ადამიანი (მიზნობრივი ზღვარი: {state.settings.targetVisitorsCapacity}).</span>
          </div>
        </div>
      )}

      {/* Territory Capacity Breakdown Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Active Fighters (Fixed 10) */}
        <div className="bg-wood-card p-4 rounded-xl border border-[#3d2b1f]">
          <div className="text-[10px] text-[#a08a70] uppercase font-bold">მონაწილე მებრძოლები</div>
          <div className="text-2xl font-black text-white mt-1">{activeFighters.length}</div>
          <div className="text-[10px] text-[#8b6d3a] mt-0.5">რინგის მებრძოლი</div>
        </div>

        {/* Fighter Guests (2 per fighter) */}
        <div className="bg-wood-card p-4 rounded-xl border border-[#3d2b1f]">
          <div className="text-[10px] text-[#a08a70] uppercase font-bold">მებრძოლების სტუმრები</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">{fighterGuestsCount}</div>
          <div className="text-[10px] text-[#8b6d3a] mt-0.5">მაქს. 2 კაცი / მებრძოლზე</div>
        </div>

        {/* VIP Guests (Max 5) */}
        <div className="bg-wood-card p-4 rounded-xl border border-[#3d2b1f]">
          <div className="text-[10px] text-[#a08a70] uppercase font-bold">VIP სტუმრები</div>
          <div className="text-2xl font-black text-[#ffd700] mt-1">{vipGuestsCount} <span className="text-xs font-normal text-[#8b6d3a]">/ {state.settings.maxVipGuests}</span></div>
          <div className="text-[10px] text-[#8b6d3a] mt-0.5">სპეციალური მოწვევა</div>
        </div>

        {/* Organizer Family (Max 10) */}
        <div className="bg-wood-card p-4 rounded-xl border border-[#3d2b1f]">
          <div className="text-[10px] text-[#a08a70] uppercase font-bold">ორგანიზატორი ოჯახები</div>
          <div className="text-2xl font-black text-amber-400 mt-1">{organizerFamilyCount} <span className="text-xs font-normal text-[#8b6d3a]">/ {state.settings.maxOrganizerFamily}</span></div>
          <div className="text-[10px] text-[#8b6d3a] mt-0.5">Wilds & Organizers</div>
        </div>
      </div>

      {/* Visitors Filter & Table */}
      <div className="bg-wood-card rounded-xl p-5 border border-[#3d2b1f] space-y-4">
        
        {/* Filters */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#8b6d3a] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ძებნა სტუმრის სახელით..."
              className="w-full bg-[#110c08] border border-[#3d2b1f] rounded-lg pl-9 pr-3 py-2 text-xs text-[#e5d8c5] placeholder-[#73604d] focus:outline-none focus:border-[#c59b27]"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#110c08] border border-[#3d2b1f] p-1 rounded-lg text-xs">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1 rounded transition ${selectedCategory === 'all' ? 'bg-[#3d2b1f] text-[#ffd700] font-bold' : 'text-[#a08a70]'}`}
            >
              ყველა ({state.visitors.length})
            </button>
            <button
              onClick={() => setSelectedCategory('fighter_guest')}
              className={`px-3 py-1 rounded transition ${selectedCategory === 'fighter_guest' ? 'bg-[#3d2b1f] text-emerald-400 font-bold' : 'text-[#a08a70]'}`}
            >
              მებრძოლთა სტუმრები
            </button>
            <button
              onClick={() => setSelectedCategory('vip')}
              className={`px-3 py-1 rounded transition ${selectedCategory === 'vip' ? 'bg-[#3d2b1f] text-[#ffd700] font-bold' : 'text-[#a08a70]'}`}
            >
              VIP
            </button>
            <button
              onClick={() => setSelectedCategory('organizer_family')}
              className={`px-3 py-1 rounded transition ${selectedCategory === 'organizer_family' ? 'bg-[#3d2b1f] text-amber-400 font-bold' : 'text-[#a08a70]'}`}
            >
              ორგანიზატორები
            </button>
          </div>
        </div>

        {/* Visitors Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#3d2b1f] text-[#a08a70] uppercase text-[10px]">
                <th className="py-2.5 px-3">სტუმრის სახელი</th>
                <th className="py-2.5 px-3">კატეგორია</th>
                <th className="py-2.5 px-3">მიწვევა / ოჯახი</th>
                <th className="py-2.5 px-3">სტატუსი ტერიტორიაზე</th>
                {isAdmin && <th className="py-2.5 px-3 text-right">მოქმედება</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#23180f]">
              {filteredVisitors.map((v) => {
                const associatedFighter = state.fighters.find((f) => f.id === v.associatedFighterId);
                return (
                  <tr key={v.id} className="hover:bg-[#150f0a] transition">
                    <td className="py-3 px-3 font-bold text-white">
                      {v.name}
                      {v.notes && <div className="text-[10px] text-[#a08a70] font-normal italic">{v.notes}</div>}
                    </td>

                    <td className="py-3 px-3">
                      {v.category === 'vip' ? (
                        <span className="bg-[#ffd700]/20 text-[#ffd700] border border-[#ffd700]/40 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 w-max">
                          <Crown className="w-3 h-3" /> VIP
                        </span>
                      ) : v.category === 'organizer_family' ? (
                        <span className="bg-amber-950 text-amber-300 border border-amber-800 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 w-max">
                          <ShieldCheck className="w-3 h-3" /> ორგანიზატორი
                        </span>
                      ) : (
                        <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded w-max block">
                          მებრძოლის სტუმარი
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-[#c59b27] font-medium">
                      {v.category === 'fighter_guest' && associatedFighter ? (
                        <span>მოიწვია: <strong>{associatedFighter.firstName} {associatedFighter.lastName}</strong></span>
                      ) : (
                        <span>{v.family || 'დამოუკიდებელი'}</span>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      {isAdmin ? (
                        <button
                          onClick={() => toggleVisitorCheckIn(v.id)}
                          className={`text-[10px] font-bold px-2.5 py-1 rounded border transition flex items-center gap-1 ${
                            v.checkedIn
                              ? 'bg-emerald-950 text-emerald-400 border-emerald-700'
                              : 'bg-rose-950/40 text-rose-400 border-rose-800'
                          }`}
                        >
                          {v.checkedIn ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          <span>{v.checkedIn ? 'ტერიტორიაზეა' : 'არ გამოცხადებულა'}</span>
                        </button>
                      ) : (
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded border inline-flex items-center gap-1 ${
                            v.checkedIn
                              ? 'bg-emerald-950 text-emerald-400 border-emerald-700'
                              : 'bg-rose-950/40 text-rose-400 border-rose-800'
                          }`}
                        >
                          {v.checkedIn ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          <span>{v.checkedIn ? 'ტერიტორიაზეა' : 'არ გამოცხადებულა'}</span>
                        </span>
                      )}
                    </td>

                    {isAdmin && (
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEditModal(v)}
                            className="p-1 hover:bg-[#3d2b1f] text-[#c59b27] rounded transition"
                            title="რედაქტირება"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteVisitor(v.id)}
                            className="p-1 hover:bg-rose-900/40 text-rose-400 rounded transition"
                            title="წაშლა"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredVisitors.length === 0 && (
          <div className="text-center py-8 text-[#a08a70] text-xs">
            სტუმრები ვერ მოიძებნა.
          </div>
        )}
      </div>

      {/* Add / Edit Visitor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-parchment-modal w-full max-w-md rounded-xl p-6 border-western-gold shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#8b6d3a] pb-3">
              <h3 className="font-rye text-lg text-gold-gradient">
                {editingVisitor ? 'სტუმრის რედაქტირება' : 'ახალი სტუმრის რეგისტრაცია'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-[#a08a70] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#c59b27] font-bold mb-1">სტუმრის სახელი & გვარი *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="მაგ: მერი გილიზ მორგანი"
                  className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                />
              </div>

              <div>
                <label className="block text-[#c59b27] font-bold mb-1">კატეგორია</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as GuestCategory)}
                  className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                >
                  <option value="fighter_guest">მებრძოლის სტუმარი (მაქს. 2 / მებრძოლზე)</option>
                  <option value="vip">VIP სტუმარი (მაქს. 5)</option>
                  <option value="organizer_family">ორგანიზატორი ოჯახის წევრი (მაქს. 10)</option>
                </select>
              </div>

              {category === 'fighter_guest' && (
                <div>
                  <label className="block text-[#c59b27] font-bold mb-1">რომელმა მებრძოლმა მოიწვია?</label>
                  <select
                    value={associatedFighterId}
                    onChange={(e) => setAssociatedFighterId(e.target.value)}
                    className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                  >
                    {activeFighters.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.firstName} {f.lastName} ({f.rpName})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[#c59b27] font-bold mb-1">ოჯახი / კლანი</label>
                <input
                  type="text"
                  value={family}
                  onChange={(e) => setFamily(e.target.value)}
                  placeholder="მაგ: Van der Linde, MacFarlane..."
                  className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                />
              </div>

              <div>
                <label className="block text-[#c59b27] font-bold mb-1">შენიშვნა</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="მაგ: სპეციალური მოწვევა"
                  className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                />
              </div>

              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="checkedInChk"
                  checked={checkedIn}
                  onChange={(e) => setCheckedIn(e.target.checked)}
                  className="w-4 h-4 rounded border-[#5a3e2b] accent-[#8b0000]"
                />
                <label htmlFor="checkedInChk" className="text-xs text-[#e5d8c5] cursor-pointer">
                  სტუმარი უკვე იმყოფება რანჩოს ტერიტორიაზე (Checked In)
                </label>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#8b6d3a]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-[#281c13] hover:bg-[#3d2b1f] text-[#a08a70] rounded-lg transition"
                >
                  გაუქმება
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-[#8b0000] to-[#5a0000] text-[#ffd700] font-bold rounded-lg border border-[#c59b27] hover:brightness-110 transition"
                >
                  შენახვა
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
