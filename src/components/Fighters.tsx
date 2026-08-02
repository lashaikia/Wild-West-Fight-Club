import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Fighter, FighterStatus } from '../types';
import { 
  Swords, 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  Trophy, 
  Zap, 
  Percent, 
  User, 
  X,
  Check,
  Flame,
  Shield
} from 'lucide-react';

export const Fighters: React.FC = () => {
  const { state, addFighter, updateFighter, deleteFighter, isAdmin } = useApp();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [selectedFamily, setSelectedFamily] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFighter, setEditingFighter] = useState<Fighter | null>(null);

  // Form Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [rpName, setRpName] = useState('');
  const [family, setFamily] = useState('');
  const [status, setStatus] = useState<FighterStatus>('active');

  const familiesList = Array.from(new Set(state.fighters.map((f) => f.family).filter(Boolean)));

  const handleOpenAddModal = () => {
    setEditingFighter(null);
    setFirstName('');
    setLastName('');
    setRpName('');
    setFamily('Van der Linde');
    setStatus('active');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (f: Fighter) => {
    setEditingFighter(f);
    setFirstName(f.firstName);
    setLastName(f.lastName);
    setRpName(f.rpName);
    setFamily(f.family);
    setStatus(f.status);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      alert('გთხოვთ შეავსოთ სახელი და გვარი!');
      return;
    }

    if (editingFighter) {
      updateFighter(editingFighter.id, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        rpName: rpName.trim() || `${firstName} ${lastName}`,
        family: family.trim() || 'დამოუკიდებელი',
        status,
      });
    } else {
      addFighter({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        rpName: rpName.trim() || `${firstName} ${lastName}`,
        family: family.trim() || 'დამოუკიდებელი',
        status,
      });
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`ნამდვილად გსურთ მებრძოლის წაშლა: ${name}?`)) {
      deleteFighter(id);
    }
  };

  const filteredFighters = state.fighters.filter((f) => {
    const matchesSearch = 
      `${f.firstName} ${f.lastName} ${f.rpName} ${f.family}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || f.status === statusFilter;
    const matchesFamily = selectedFamily === 'all' || f.family === selectedFamily;
    return matchesSearch && matchesStatus && matchesFamily;
  });

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#3d2b1f] pb-4">
        <div>
          <h2 className="text-2xl font-rye text-gold-gradient flex items-center gap-2">
            <Swords className="w-6 h-6 text-[#c59b27]" />
            <span>მებრძოლების კატალოგი</span>
          </h2>
          <p className="text-xs text-[#b09e85] mt-1 font-western">
            რანჩოს ყველა რეგისტრირებული მებრძოლი, სტატისტიკა და ოჯახები
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 bg-gradient-to-r from-[#8b0000] to-[#5a0000] hover:from-[#a00000] hover:to-[#6a0000] text-[#ffd700] font-bold text-xs px-4 py-2.5 rounded-lg border border-[#c59b27] shadow-lg transition"
          >
            <Plus className="w-4 h-4" />
            <span>ახალი მებრძოლის დამატება</span>
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-wood-card p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-3 border border-[#3d2b1f]">
        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#8b6d3a] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ძებნა სახელით, ოჯახით..."
            className="w-full bg-[#110c08] border border-[#3d2b1f] rounded-lg pl-9 pr-3 py-2 text-xs text-[#e5d8c5] placeholder-[#73604d] focus:outline-none focus:border-[#c59b27]"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto text-xs">
          {/* Family Selector */}
          <select
            value={selectedFamily}
            onChange={(e) => setSelectedFamily(e.target.value)}
            className="bg-[#110c08] border border-[#3d2b1f] text-[#e5d8c5] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#c59b27]"
          >
            <option value="all">ყველა ოჯახი / კლანი</option>
            {familiesList.map((fam) => (
              <option key={fam} value={fam}>{fam}</option>
            ))}
          </select>

          {/* Status Buttons */}
          <div className="flex bg-[#110c08] border border-[#3d2b1f] p-1 rounded-lg">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded text-xs transition ${
                statusFilter === 'all' ? 'bg-[#3d2b1f] text-[#ffd700] font-bold' : 'text-[#a08a70]'
              }`}
            >
              ყველა
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1 rounded text-xs transition ${
                statusFilter === 'active' ? 'bg-[#3d2b1f] text-emerald-400 font-bold' : 'text-[#a08a70]'
              }`}
            >
              აქტიური
            </button>
            <button
              onClick={() => setStatusFilter('inactive')}
              className={`px-3 py-1 rounded text-xs transition ${
                statusFilter === 'inactive' ? 'bg-[#3d2b1f] text-rose-400 font-bold' : 'text-[#a08a70]'
              }`}
            >
              არააქტიური
            </button>
          </div>
        </div>
      </div>

      {/* Fighters Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFighters.map((f) => (
          <div
            key={f.id}
            className="bg-wood-card rounded-xl border border-[#3d2b1f] hover:border-[#8b6d3a] p-4 relative flex flex-col justify-between transition group shadow-lg"
          >
            {/* Header & Status */}
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-lg bg-[#281c13] border-2 border-[#8b6d3a] flex items-center justify-center text-[#c59b27] font-rye font-bold text-base shadow">
                      {f.firstName.charAt(0)}
                    </div>
                    <span
                      className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-[#17110c] ${
                        f.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                      title={f.status === 'active' ? 'აქტიური' : 'არააქტიური'}
                    />
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-[#e5d8c5] group-hover:text-[#ffd700] transition">
                      {f.firstName} {f.lastName}
                    </h3>
                    <p className="text-xs text-[#c59b27] italic font-western">{f.rpName}</p>
                    <div className="flex items-center gap-1 mt-1 text-[10px] text-[#a08a70]">
                      <Shield className="w-3 h-3 text-[#8b6d3a]" />
                      <span>{f.family}</span>
                    </div>
                  </div>
                </div>

                {/* Edit / Delete Action Buttons */}
                {isAdmin && (
                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition">
                    <button
                      onClick={() => handleOpenEditModal(f)}
                      className="p-1.5 hover:bg-[#3d2b1f] text-[#c59b27] rounded transition"
                      title="რედაქტირება"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(f.id, `${f.firstName} ${f.lastName}`)}
                      className="p-1.5 hover:bg-rose-900/50 text-rose-400 rounded transition"
                      title="წაშლა"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Stats Box */}
              <div className="bg-[#110c08] p-3 rounded-lg border border-[#281a10] grid grid-cols-3 gap-2 text-center text-xs my-3">
                <div>
                  <div className="text-[10px] text-[#a08a70] uppercase">ბრძოლა</div>
                  <div className="font-bold text-[#e5d8c5] mt-0.5">{f.fights}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#a08a70] uppercase">მოგება/წაგება</div>
                  <div className="font-bold text-emerald-400 mt-0.5">
                    {f.wins} <span className="text-rose-400">/ {f.losses}</span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#a08a70] uppercase">ნოკაუტი KO</div>
                  <div className="font-bold text-[#ffd700] mt-0.5">{f.knockouts}</div>
                </div>
              </div>
            </div>

            {/* Footer Win Rate & Streak */}
            <div className="flex items-center justify-between pt-2 border-t border-[#281a10] text-xs">
              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <Percent className="w-3.5 h-3.5 text-emerald-500" />
                <span>Win Rate: <strong>{f.winRate}%</strong></span>
              </div>

              <div className="flex items-center gap-1 text-amber-400 font-semibold">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>სერია: <strong>{f.currentStreak} W</strong></span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredFighters.length === 0 && (
        <div className="text-center py-12 bg-wood-dark rounded-xl border border-[#3d2b1f] text-[#a08a70]">
          <Swords className="w-12 h-12 text-[#3d2b1f] mx-auto mb-2" />
          <p className="font-bold text-sm">მებრძოლები ვერ მოიძებნა</p>
          <p className="text-xs mt-1">შეცვალეთ ძებნის პარამეტრები ან დაამატეთ ახალი მებრძოლი.</p>
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-parchment-modal w-full max-w-lg rounded-xl p-6 border-western-gold shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between border-b border-[#8b6d3a] pb-3">
              <h3 className="font-rye text-lg text-gold-gradient">
                {editingFighter ? 'მებრძოლის რედაქტირება' : 'ახალი მებრძოლის დამატება'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#a08a70] hover:text-white p-1 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#c59b27] font-semibold mb-1">სახელი *</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="მაგ: არტურ"
                    className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg px-3 py-2 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                  />
                </div>
                <div>
                  <label className="block text-[#c59b27] font-semibold mb-1">გვარი *</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="მაგ: მორგანი"
                    className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg px-3 py-2 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#c59b27] font-semibold mb-1">RP სახელი / მეტსახელი</label>
                <input
                  type="text"
                  value={rpName}
                  onChange={(e) => setRpName(e.target.value)}
                  placeholder='მაგ: Arthur "The Iron Fist" Morgan'
                  className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg px-3 py-2 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                />
              </div>

              <div>
                <label className="block text-[#c59b27] font-semibold mb-1">ოჯახი / კლანი (Family)</label>
                <input
                  type="text"
                  value={family}
                  onChange={(e) => setFamily(e.target.value)}
                  placeholder="მაგ: Van der Linde, O'Driscoll..."
                  className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg px-3 py-2 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                />
              </div>

              <div>
                <label className="block text-[#c59b27] font-semibold mb-1">სტატუსი</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as FighterStatus)}
                  className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg px-3 py-2 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                >
                  <option value="active">აქტიური (მზად არის ბრძოლისთვის)</option>
                  <option value="inactive">არააქტიური</option>
                </select>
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
                  className="px-5 py-2 bg-gradient-to-r from-[#8b0000] to-[#5a0000] text-[#ffd700] font-bold rounded-lg border border-[#c59b27] hover:brightness-110 transition flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>შენახვა</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
