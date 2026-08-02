import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { ActiveTab } from '../types';
import { 
  LayoutDashboard, 
  Swords, 
  Scroll, 
  CircleDollarSign, 
  Users, 
  BookOpen, 
  Trophy, 
  Settings, 
  Volume2, 
  VolumeX, 
  Download, 
  Upload, 
  AlertTriangle,
  RefreshCw,
  LogIn,
  LogOut,
  Lock,
  X
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    state, 
    updateSettings, 
    exportDataJSON, 
    importDataJSON, 
    resetToDefaultData,
    activeRiskAlertsCount,
    isAdmin,
    adminLogin,
    adminLogout
  } = useApp();

  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    const res = await adminLogin(email.trim(), password);
    setLoginLoading(false);
    if (res.error) {
      setLoginError(res.error);
    } else {
      setIsLoginModalOpen(false);
      setEmail('');
      setPassword('');
    }
  };

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'დეშბორდი', icon: LayoutDashboard },
    { id: 'fighters', label: 'მებრძოლები', icon: Swords },
    { id: 'fightCard', label: 'ფაით ქარდი', icon: Scroll },
    { id: 'betting', label: 'ფსონები', icon: CircleDollarSign },
    { id: 'visitors', label: 'სტუმრები', icon: Users },
    { id: 'rules', label: 'წესები', icon: BookOpen },
    { id: 'statistics', label: 'სტატისტიკა', icon: Trophy },
    { id: 'settings', label: 'პარამეტრები', icon: Settings },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importDataJSON(content);
        if (success) {
          setImportStatus('მონაცემები წარმატებით აიტვირთა!');
        } else {
          setImportStatus('შეცდომა! ფაილის ფორმატი არასწორია.');
        }
        setTimeout(() => setImportStatus(null), 3500);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <header className="sticky top-0 z-50 bg-[#17110c] border-b-2 border-[#8b6d3a] shadow-2xl">
      {/* Top Banner with Western Wood / Leather Texture */}
      <div className="bg-gradient-to-r from-[#0d0906] via-[#23180f] to-[#0d0906] border-b border-[#3d2b1f] px-4 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#8b0000] to-[#5a0000] border border-[#c59b27] flex items-center justify-center shadow-lg">
              <Swords className="w-6 h-6 text-[#ffd700]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-rye text-lg md:text-xl text-gold-gradient tracking-wide uppercase">
                  RDR2 RP RANCH FIGHT MANAGER
                </h1>
                <span className="bg-[#8b0000] text-[#ffd700] text-[10px] font-bold px-2 py-0.5 rounded border border-[#c59b27] uppercase">
                  WESTERN
                </span>
              </div>
              <p className="text-xs text-[#b09e85] font-western italic">
                {state.settings.eventName} &bull; {state.eventDate}
              </p>
            </div>
          </div>

          {/* Quick Controls & Backup/Restore */}
          <div className="flex items-center flex-wrap gap-2 text-xs">
            {/* Alert Indicator */}
            {activeRiskAlertsCount > 0 && (
              <button 
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center gap-1.5 bg-[#8b0000]/80 hover:bg-[#8b0000] text-amber-200 font-semibold px-2.5 py-1 rounded border border-amber-500 animate-pulse transition"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                <span>{activeRiskAlertsCount} გაფრთხილება</span>
              </button>
            )}

            {/* Export JSON Button */}
            <button
              onClick={exportDataJSON}
              title="მონაცემების ჩამოტვირთვა JSON ფაილად (Backup)"
              className="flex items-center gap-1.5 bg-[#281c13] hover:bg-[#3d2b1f] text-[#e5d8c5] px-2.5 py-1.5 rounded border border-[#5a3e2b] transition"
            >
              <Download className="w-3.5 h-3.5 text-[#c59b27]" />
              <span className="hidden sm:inline">ექსპორტი (JSON)</span>
            </button>

            {/* Import JSON Button (Admin Only) */}
            {isAdmin && (
              <button
                onClick={() => fileInputRef.current?.click()}
                title="მონაცემების ატვირთვა JSON ფაილიდან (Restore)"
                className="flex items-center gap-1.5 bg-[#281c13] hover:bg-[#3d2b1f] text-[#e5d8c5] px-2.5 py-1.5 rounded border border-[#5a3e2b] transition"
              >
                <Upload className="w-3.5 h-3.5 text-[#c59b27]" />
                <span className="hidden sm:inline">იმპორტი</span>
              </button>
            )}

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".json"
              className="hidden"
            />

            {/* Reset Data (Admin Only) */}
            {isAdmin && (
              <button
                onClick={() => {
                  if (window.confirm('ნამდვილად გსურთ საწყისი მონაცემების აღდგენა? მიმდინარე მონაცემები გადაიწერება!')) {
                    resetToDefaultData();
                  }
                }}
                title="საწყისი მონაცემების აღდგენა"
                className="p-1.5 bg-[#281c13] hover:bg-[#3d2b1f] text-[#a08a70] hover:text-[#e5d8c5] rounded border border-[#3d2b1f] transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Sound Toggle */}
            <button
              onClick={() => updateSettings({ soundEnabled: !state.settings.soundEnabled })}
              title={state.settings.soundEnabled ? 'ხმის გამორთვა' : 'ხმის ჩართვა'}
              className="p-1.5 bg-[#281c13] hover:bg-[#3d2b1f] text-[#c59b27] rounded border border-[#5a3e2b] transition"
            >
              {state.settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-rose-400" />
              )}
            </button>

            {/* Admin Login / Logout button */}
            {isAdmin ? (
              <button
                onClick={adminLogout}
                title="ადმინისტრატორის ანგარიშიდან გასვლა"
                className="flex items-center gap-1.5 bg-emerald-900/40 hover:bg-emerald-900/70 text-emerald-300 px-2.5 py-1.5 rounded border border-emerald-600 transition"
              >
                <LogOut className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline font-bold">ადმინ. გასვლა</span>
              </button>
            ) : (
              <button
                onClick={() => setIsLoginModalOpen(true)}
                title="ადმინისტრატორის ავტორიზაცია (Login)"
                className="flex items-center gap-1.5 bg-[#281c13] hover:bg-[#3d2b1f] text-[#ffd700] px-2.5 py-1.5 rounded border border-[#c59b27] transition shadow"
              >
                <LogIn className="w-3.5 h-3.5 text-[#ffd700]" />
                <span className="hidden sm:inline font-bold">ადმინ. შესვლა</span>
              </button>
            )}
          </div>
        </div>

        {/* Import Status Message */}
        {importStatus && (
          <div className="mt-2 text-center text-xs font-semibold py-1 bg-[#8b0000]/90 text-white rounded border border-[#ffd700]">
            {importStatus}
          </div>
        )}
      </div>

      {/* Main Page Navigation Tabs */}
      <nav className="bg-[#120d09] px-2 overflow-x-auto scrollbar-none border-t border-[#281a10]">
        <div className="max-w-7xl mx-auto flex items-center justify-start md:justify-center gap-1 min-w-max py-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-t-md font-semibold text-xs transition-all relative ${
                  isActive
                    ? 'bg-[#1f1711] text-[#ffd700] border-t-2 border-x border-[#8b6d3a] shadow-inner font-bold'
                    : 'text-[#a89580] hover:text-[#e5d8c5] hover:bg-[#1a120c]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#ffd700]' : 'text-[#8b6d3a]'}`} />
                <span>{item.label}</span>

                {/* Badge for Visitors tab overflow alert */}
                {item.id === 'visitors' && state.visitors.filter(v => v.checkedIn).length + state.fighters.filter(f => f.status === 'active').length > state.settings.maxVisitorsCapacity && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                )}

                {/* Active Indicator Line */}
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#c59b27] shadow-[0_0_8px_#c59b27]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Admin Login Modal (No Signup/Register) */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#1c140e] border-2 border-[#8b6d3a] rounded-xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              onClick={() => {
                setIsLoginModalOpen(false);
                setLoginError(null);
              }}
              className="absolute top-4 right-4 text-[#a08a70] hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4 text-[#ffd700]">
              <Lock className="w-6 h-6" />
              <h2 className="font-rye text-lg">ადმინისტრატორის ავტორიზაცია</h2>
            </div>

            <p className="text-xs text-[#b09e85] mb-5 leading-relaxed">
              შესვლა შესაძლებელია მხოლოდ Supabase Auth-ში უკვე დარეგისტრირებული ადმინისტრატორის ანგარიშით.
            </p>

            {loginError && (
              <div className="mb-4 p-2.5 bg-rose-950/80 border border-rose-500 rounded text-rose-300 text-xs">
                {loginError}
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#c59b27] mb-1">
                  ელ-ფოსტა (Email)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@ranch.com"
                  className="w-full px-3 py-2 bg-[#120d09] border border-[#5a3e2b] rounded text-[#e5d8c5] text-sm focus:outline-none focus:border-[#ffd700]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#c59b27] mb-1">
                  პაროლი (Password)
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-[#120d09] border border-[#5a3e2b] rounded text-[#e5d8c5] text-sm focus:outline-none focus:border-[#ffd700]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(false)}
                  className="px-4 py-2 bg-[#281c13] hover:bg-[#3d2b1f] text-[#a08a70] hover:text-white rounded text-xs font-semibold border border-[#5a3e2b] transition"
                >
                  გაუქმება
                </button>
                <button
                  type="submit"
                  disabled={loginLoading}
                  className="px-5 py-2 bg-gradient-to-r from-[#8b0000] to-[#5a0000] hover:from-[#a00000] hover:to-[#6b0000] text-[#ffd700] rounded text-xs font-bold border border-[#c59b27] transition shadow disabled:opacity-50"
                >
                  {loginLoading ? 'ავტორიზაცია...' : 'შესვლა (Login)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
