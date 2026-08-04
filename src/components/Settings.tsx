import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { SUPABASE_SQL_SCHEMA } from '../lib/supabaseSchema';
import { 
  Settings as SettingsIcon, 
  Save, 
  Download, 
  Upload, 
  RefreshCw, 
  Check, 
  Sparkles, 
  ShieldCheck, 
  Sliders, 
  Database,
  Calendar,
  Layers,
  FileText,
  BellRing,
  Code,
  Copy,
  CheckCircle2,
  Table
} from 'lucide-react';

export const Settings: React.FC = () => {
  const { state, updateSettings, exportDataJSON, importDataJSON, resetToDefaultData, isAdmin } = useApp();

  const [eventName, setEventName] = useState(state.settings.eventName);
  const [eventDate, setEventDate] = useState(state.eventDate);
  const [minBet, setMinBet] = useState(state.settings.minBet);
  const [commissionPercent, setCommissionPercent] = useState(state.settings.commissionPercent);
  const [warningRatio, setWarningRatio] = useState(state.settings.warningRatio);
  const [criticalRatio, setCriticalRatio] = useState(state.settings.criticalRatio);
  const [maxVisitorsCapacity, setMaxVisitorsCapacity] = useState(state.settings.maxVisitorsCapacity);
  const [targetVisitorsCapacity, setTargetVisitorsCapacity] = useState(state.settings.targetVisitorsCapacity);
  const [maxVipGuests, setMaxVipGuests] = useState(state.settings.maxVipGuests);
  const [maxOrganizerFamily, setMaxOrganizerFamily] = useState(state.settings.maxOrganizerFamily);

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [showSqlSchema, setShowSqlSchema] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      eventName,
      minBet: Number(minBet),
      commissionPercent: Number(commissionPercent),
      warningRatio: Number(warningRatio),
      criticalRatio: Number(criticalRatio),
      maxVisitorsCapacity: Number(maxVisitorsCapacity),
      targetVisitorsCapacity: Number(targetVisitorsCapacity),
      maxVipGuests: Number(maxVipGuests),
      maxOrganizerFamily: Number(maxOrganizerFamily),
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importDataJSON(content);
        if (success) {
          setImportStatus('მონაცემები წარმატებით აღდგა!');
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
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[#3d2b1f] pb-4">
        <h2 className="text-2xl font-rye text-gold-gradient flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-[#c59b27]" />
          <span>ორგანიზატორის პარამეტრები (Settings)</span>
        </h2>
        <p className="text-xs text-[#b09e85] mt-1 font-western">
          ფსონების ლიმიტები, რისკების კოეფიციენტები, ტერიტორიის ტევადობა და მონაცემების შენახვა
        </p>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-950/80 border border-emerald-500 text-emerald-200 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>პარამეტრები წარმატებით შენახულია!</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        
        {/* Group 1: General Event Info */}
        <div className="bg-wood-card rounded-xl p-5 border border-[#3d2b1f] space-y-4">
          <h3 className="font-rye text-base text-[#ffd700] flex items-center gap-2 border-b border-[#3d2b1f] pb-2">
            <Calendar className="w-4 h-4 text-[#c59b27]" />
            <span>ღონისძიების ინფორმაცია</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#c59b27] font-bold mb-1">ღონისძიების დასახელება</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27] disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-[#c59b27] font-bold mb-1">ღონისძიების თარიღი</label>
              <input
                type="date"
                disabled={!isAdmin}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27] disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Group 2: Betting & Risk Parameters */}
        <div className="bg-wood-card rounded-xl p-5 border border-[#3d2b1f] space-y-4">
          <h3 className="font-rye text-base text-[#ffd700] flex items-center gap-2 border-b border-[#3d2b1f] pb-2">
            <Sliders className="w-4 h-4 text-[#c59b27]" />
            <span>ფსონების და რისკების მართვის პარამეტრები</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-[#c59b27] font-bold mb-1">მინიმალური ფსონი ($)</label>
              <input
                type="number"
                disabled={!isAdmin}
                value={minBet}
                onChange={(e) => setMinBet(Number(e.target.value))}
                className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] font-bold focus:outline-none focus:border-[#c59b27] disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-[#c59b27] font-bold mb-1">ორგანიზატორის საკომისიო (%)</label>
              <input
                type="number"
                disabled={!isAdmin}
                value={commissionPercent}
                onChange={(e) => setCommissionPercent(Number(e.target.value))}
                className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] font-bold focus:outline-none focus:border-[#c59b27] disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-[#c59b27] font-bold mb-1">გაფრთხილების შეფარდება (2:1)</label>
              <input
                type="number"
                step="0.1"
                disabled={!isAdmin}
                value={warningRatio}
                onChange={(e) => setWarningRatio(Number(e.target.value))}
                className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-amber-300 font-bold focus:outline-none focus:border-amber-500 disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <span className="text-[10px] text-[#8b6d3a] mt-0.5 block">ნაგულისხმევი: 2.0</span>
            </div>

            <div>
              <label className="block text-[#c59b27] font-bold mb-1">კრიტიკული შეფარდება (3:1)</label>
              <input
                type="number"
                step="0.1"
                disabled={!isAdmin}
                value={criticalRatio}
                onChange={(e) => setCriticalRatio(Number(e.target.value))}
                className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-rose-400 font-bold focus:outline-none focus:border-rose-500 disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <span className="text-[10px] text-[#8b6d3a] mt-0.5 block">ნაგულისხმევი: 3.0</span>
            </div>
          </div>
        </div>

        {/* Group 3: Ranch Territory Capacity Limits */}
        <div className="bg-wood-card rounded-xl p-5 border border-[#3d2b1f] space-y-4">
          <h3 className="font-rye text-base text-[#ffd700] flex items-center gap-2 border-b border-[#3d2b1f] pb-2">
            <ShieldCheck className="w-4 h-4 text-[#c59b27]" />
            <span>რანჩოს ტერიტორიის ტევადობის ლიმიტები</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-[#c59b27] font-bold mb-1">მაქსიმალური ტევადობა (კაცი)</label>
              <input
                type="number"
                disabled={!isAdmin}
                value={maxVisitorsCapacity}
                onChange={(e) => setMaxVisitorsCapacity(Number(e.target.value))}
                className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-rose-400 font-bold focus:outline-none focus:border-[#c59b27] disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <span className="text-[10px] text-[#8b6d3a] mt-0.5 block">ზღვარი: 45 ადამიანი</span>
            </div>

            <div>
              <label className="block text-[#c59b27] font-bold mb-1">მიზნობრივი ტევადობა (კაცი)</label>
              <input
                type="number"
                disabled={!isAdmin}
                value={targetVisitorsCapacity}
                onChange={(e) => setTargetVisitorsCapacity(Number(e.target.value))}
                className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-emerald-400 font-bold focus:outline-none focus:border-[#c59b27] disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <span className="text-[10px] text-[#8b6d3a] mt-0.5 block">რეკომენდებული: 35</span>
            </div>

            <div>
              <label className="block text-[#c59b27] font-bold mb-1">VIP სტუმრების ლიმიტი</label>
              <input
                type="number"
                disabled={!isAdmin}
                value={maxVipGuests}
                onChange={(e) => setMaxVipGuests(Number(e.target.value))}
                className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#ffd700] font-bold focus:outline-none focus:border-[#c59b27] disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <span className="text-[10px] text-[#8b6d3a] mt-0.5 block">მაქს. 5 VIP</span>
            </div>

            <div>
              <label className="block text-[#c59b27] font-bold mb-1">ორგანიზატორი ოჯახის წევრები</label>
              <input
                type="number"
                disabled={!isAdmin}
                value={maxOrganizerFamily}
                onChange={(e) => setMaxOrganizerFamily(Number(e.target.value))}
                className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-amber-400 font-bold focus:outline-none focus:border-[#c59b27] disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <span className="text-[10px] text-[#8b6d3a] mt-0.5 block">მაქს. 10 კაცი</span>
            </div>
          </div>
        </div>

        {isAdmin && (
          <button
            type="submit"
            className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-[#8b0000] to-[#5a0000] text-[#ffd700] font-bold text-sm rounded-xl border border-[#c59b27] shadow-xl hover:brightness-110 transition flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>პარამეტრების შენახვა</span>
          </button>
        )}
      </form>

      {/* Supabase Database Migration & SQL Schema Section */}
      <div className="bg-wood-card rounded-xl p-5 border border-[#3d2b1f] space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-3 flex-wrap gap-2">
          <h3 className="font-rye text-base text-[#ffd700] flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-400" />
            <span>Supabase მონაცემთა ბაზის მართვა & SQL სქემა</span>
          </h3>
          <span className="text-[10px] bg-emerald-950/80 text-emerald-300 border border-emerald-700/80 px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>რეალურ დროში სინქრონიზაცია</span>
          </span>
        </div>

        <p className="text-xs text-[#b09e85] leading-relaxed">
          აპლიკაცია ყველა ცვლილებას (მებრძოლები, ფაით ქარდი, ფსონები, სტუმრები, წესები და პარამეტრები) მყისიერად ინახავს Supabase PostgreSQL მონაცემთა ბაზაში. გვერდის გადატვირთვის ან სხვა მოწყობილობიდან შესვლისას მონაცემები ავტომატურად იტვირთება ბაზიდან.
        </p>

        {/* Supabase Tables Checklist */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs pt-1">
          <div className="bg-[#110c08] p-2.5 rounded-lg border border-[#3d2b1f] flex items-center gap-2">
            <Table className="w-3.5 h-3.5 text-[#c59b27]" />
            <span className="font-bold text-[#e5d8c5]">fighters</span>
            <span className="text-[10px] text-emerald-400 ml-auto font-mono">({state.fighters.length})</span>
          </div>
          <div className="bg-[#110c08] p-2.5 rounded-lg border border-[#3d2b1f] flex items-center gap-2">
            <Table className="w-3.5 h-3.5 text-[#c59b27]" />
            <span className="font-bold text-[#e5d8c5]">fights</span>
            <span className="text-[10px] text-emerald-400 ml-auto font-mono">({state.fights.length})</span>
          </div>
          <div className="bg-[#110c08] p-2.5 rounded-lg border border-[#3d2b1f] flex items-center gap-2">
            <Table className="w-3.5 h-3.5 text-[#c59b27]" />
            <span className="font-bold text-[#e5d8c5]">bets</span>
            <span className="text-[10px] text-emerald-400 ml-auto font-mono">({state.bets.length})</span>
          </div>
          <div className="bg-[#110c08] p-2.5 rounded-lg border border-[#3d2b1f] flex items-center gap-2">
            <Table className="w-3.5 h-3.5 text-[#c59b27]" />
            <span className="font-bold text-[#e5d8c5]">visitors</span>
            <span className="text-[10px] text-emerald-400 ml-auto font-mono">({state.visitors.length})</span>
          </div>
          <div className="bg-[#110c08] p-2.5 rounded-lg border border-[#3d2b1f] flex items-center gap-2">
            <Table className="w-3.5 h-3.5 text-[#c59b27]" />
            <span className="font-bold text-[#e5d8c5]">rules</span>
            <span className="text-[10px] text-emerald-400 ml-auto font-mono">({state.rules.length})</span>
          </div>
          <div className="bg-[#110c08] p-2.5 rounded-lg border border-[#3d2b1f] flex items-center gap-2">
            <Table className="w-3.5 h-3.5 text-[#c59b27]" />
            <span className="font-bold text-[#e5d8c5]">settings</span>
            <span className="text-[10px] text-emerald-400 ml-auto font-mono">Active</span>
          </div>
          <div className="bg-[#110c08] p-2.5 rounded-lg border border-[#3d2b1f] flex items-center gap-2">
            <Table className="w-3.5 h-3.5 text-[#c59b27]" />
            <span className="font-bold text-[#e5d8c5]">app_data</span>
            <span className="text-[10px] text-emerald-400 ml-auto font-mono">Backup</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowSqlSchema(!showSqlSchema)}
            className="flex items-center gap-2 bg-[#281c13] hover:bg-[#3d2b1f] text-[#ffd700] px-4 py-2.5 rounded-lg border border-[#c59b27] font-bold text-xs transition"
          >
            <Code className="w-4 h-4 text-emerald-400" />
            <span>{showSqlSchema ? 'SQL სქემის დამალვა' : 'Supabase SQL სქემის ნახვა / კოპირება'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopySql}
            className="flex items-center gap-2 bg-[#1b271b] hover:bg-[#253825] text-emerald-400 px-4 py-2.5 rounded-lg border border-emerald-600 font-bold text-xs transition"
          >
            {copiedSql ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-emerald-400" />}
            <span>{copiedSql ? 'SQL კოდი დაკოპირდა!' : 'SQL Schema-ს კოპირება'}</span>
          </button>
        </div>

        {/* Expandable SQL Viewer */}
        {showSqlSchema && (
          <div className="mt-4 bg-[#0d0906] border border-[#3d2b1f] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#c59b27] font-bold">
              <span>Supabase SQL Editor ინსტრუქცია:</span>
              <button
                onClick={handleCopySql}
                className="flex items-center gap-1 text-[11px] text-emerald-400 hover:underline"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>კოპირება</span>
              </button>
            </div>
            <ol className="text-[11px] text-[#a08a70] space-y-1 list-decimal list-inside pl-1">
              <li>გახსენით თქვენი Supabase პროექტის დეშბორდი (<a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="text-emerald-400 underline">supabase.com</a>).</li>
              <li>მარცხენა მენიუში აირჩიეთ <strong className="text-[#e5d8c5]">SQL Editor</strong>.</li>
              <li>დააჭირეთ <strong className="text-[#e5d8c5]">New Query</strong>.</li>
              <li>ჩასვით ქვემოთ მოცემული SQL კოდი და დააჭირეთ <strong className="text-emerald-400">RUN</strong> ღილაკს.</li>
            </ol>
            <pre className="bg-[#080503] text-emerald-300 font-mono text-[10px] p-3 rounded-lg border border-[#281a10] overflow-x-auto max-h-80 select-all leading-relaxed">
              {SUPABASE_SQL_SCHEMA}
            </pre>
          </div>
        )}
      </div>

      {/* Backup & Restore Data Section */}
      <div className="bg-wood-card rounded-xl p-5 border border-[#3d2b1f] space-y-4">
        <h3 className="font-rye text-base text-[#ffd700] flex items-center gap-2 border-b border-[#3d2b1f] pb-2">
          <Database className="w-4 h-4 text-[#c59b27]" />
          <span>მონაცემთა ბაზის შენახვა & აღდგენა (JSON Export / Import)</span>
        </h3>

        <p className="text-xs text-[#b09e85] leading-relaxed">
          ყველა მონაცემი (მებრძოლები, ბრძოლები, ფსონები, სტუმრები და წესები) ინახება ლოკალურად. 
          შეგიძლიათ ჩამოტვირთოთ JSON ფაილი, გადაიტანოთ სხვა კომპიუტერში და იქიდანვე ატვირთოთ!
        </p>

        {importStatus && (
          <div className="bg-[#8b0000]/80 text-white p-2.5 rounded-lg text-xs font-bold border border-[#ffd700] text-center">
            {importStatus}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {/* Download JSON */}
          <button
            type="button"
            onClick={exportDataJSON}
            className="flex items-center gap-2 bg-[#281c13] hover:bg-[#3d2b1f] text-[#ffd700] px-4 py-2.5 rounded-lg border border-[#c59b27] font-bold text-xs transition"
          >
            <Download className="w-4 h-4" />
            <span>მონაცემების ჩამოტვირთვა (JSON Backup)</span>
          </button>

          {isAdmin && (
            <>
              {/* Upload JSON */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 bg-[#281c13] hover:bg-[#3d2b1f] text-emerald-400 px-4 py-2.5 rounded-lg border border-emerald-600 font-bold text-xs transition"
              >
                <Upload className="w-4 h-4" />
                <span>მონაცემების ატვირთვა (JSON Restore)</span>
              </button>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".json"
                className="hidden"
              />

              {/* Reset */}
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('ნამდვილად გსურთ საწყისი მონაცემების აღდგენა?')) {
                    resetToDefaultData();
                  }
                }}
                className="flex items-center gap-2 bg-[#281c13] hover:bg-rose-900/50 text-rose-400 px-4 py-2.5 rounded-lg border border-rose-800 font-bold text-xs transition ml-auto"
              >
                <RefreshCw className="w-4 h-4" />
                <span>საწყისი მონაცემები</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Future Features Roadmap Preview */}
      <div className="bg-wood-dark rounded-xl p-5 border border-[#3d2b1f] space-y-3">
        <h3 className="font-rye text-base text-gold-gradient flex items-center gap-2 border-b border-[#3d2b1f] pb-2">
          <Sparkles className="w-4 h-4 text-[#ffd700]" />
          <span>მომავალი გაფართოების ფუნქციები (Roadmap)</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="bg-[#110c08] p-3 rounded-lg border border-[#281a10] opacity-80">
            <div className="font-bold text-[#c59b27] flex items-center gap-1.5">
              <Layers className="w-4 h-4" />
              <span>ჩემპიონატის რეჟიმი & ქამრის ისტორია</span>
            </div>
            <p className="text-[10px] text-[#a08a70] mt-1">ჩემპიონის ქამრის გადაცემა, სეზონური ტურნირი და ELO რეიტინგი.</p>
          </div>

          <div className="bg-[#110c08] p-3 rounded-lg border border-[#281a10] opacity-80">
            <div className="font-bold text-emerald-400 flex items-center gap-1.5">
              <BellRing className="w-4 h-4" />
              <span>Discord & SMS შეტყობინებები</span>
            </div>
            <p className="text-[10px] text-[#a08a70] mt-1">Discord Webhook ავტომატური პოსტები ბრძოლის შედეგებზე.</p>
          </div>

          <div className="bg-[#110c08] p-3 rounded-lg border border-[#281a10] opacity-80">
            <div className="font-bold text-amber-400 flex items-center gap-1.5">
              <FileText className="w-4 h-4" />
              <span>PDF ფინანსური რეპორტები</span>
            </div>
            <p className="text-[10px] text-[#a08a70] mt-1">ღონისძიების ფინანსური უწყისების დაგენერირება PDF ფორმატში.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
