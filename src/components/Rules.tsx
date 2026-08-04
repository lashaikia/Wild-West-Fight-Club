import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RuleItem } from '../types';
import { 
  BookOpen, 
  Swords, 
  CircleDollarSign, 
  ShieldAlert, 
  Plus, 
  Edit2, 
  Trash2, 
  Check, 
  X,
  Printer,
  Copy,
  FileText,
  Image,
  Share2
} from 'lucide-react';

export const Rules: React.FC = () => {
  const { state, addRule, updateRule, deleteRule, isAdmin } = useApp();

  const [activeCategory, setActiveCategory] = useState<'all' | 'fight' | 'betting' | 'ranch'>('all');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RuleItem | null>(null);
  const [ruleCategory, setRuleCategory] = useState<'fight' | 'betting' | 'ranch'>('fight');
  const [ruleText, setRuleText] = useState('');
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const fightRules = state.rules.filter((r) => r.category === 'fight');
  const bettingRules = state.rules.filter((r) => r.category === 'betting');
  const ranchRules = state.rules.filter((r) => r.category === 'ranch');

  const handleOpenAddModal = (cat: 'fight' | 'betting' | 'ranch' = 'fight') => {
    setEditingRule(null);
    setRuleCategory(cat);
    setRuleText('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (rule: RuleItem) => {
    setEditingRule(rule);
    setRuleCategory(rule.category);
    setRuleText(rule.text);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleText.trim()) return;

    if (editingRule) {
      updateRule(editingRule.id, ruleText.trim());
    } else {
      addRule(ruleCategory, ruleText.trim());
    }
    setIsModalOpen(false);
  };

  // Copy formatted rules text to clipboard for Discord / Messenger
  const handleCopyFormattedText = () => {
    let formattedText = `📜 ${state.settings.eventName.toUpperCase()} - ოფიციალური წესები 📜\n`;
    formattedText += `თარიღი: ${state.eventDate}\n\n`;

    formattedText += `🥊 ბრძოლის წესები:\n`;
    fightRules.forEach((r, i) => {
      formattedText += `${i + 1}. ${r.text}\n`;
    });

    formattedText += `\n💰 ფსონების წესები:\n`;
    bettingRules.forEach((r, i) => {
      formattedText += `${i + 1}. ${r.text}\n`;
    });

    formattedText += `\n🛡️ რანჩოს ტერიტორიის წესები:\n`;
    ranchRules.forEach((r, i) => {
      formattedText += `${i + 1}. ${r.text}\n`;
    });

    formattedText += `\n— WILDS'S RANCH OFFICIAL CODE X —`;

    navigator.clipboard.writeText(formattedText);
    setCopyFeedback('წესების ტექსტი წარმატებით დაკოპირდა!');
    setTimeout(() => setCopyFeedback(null), 3000);
  };

  // Trigger browser print dialog for printing or saving as PDF
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Print CSS Styles for PDF and Print export */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-rules, #printable-rules * {
            visibility: visible;
          }
          #printable-rules {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: #ffffff !important;
            color: #000000 !important;
            padding: 20px;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Copy Feedback Notification */}
      {copyFeedback && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-lg border border-emerald-400 shadow-2xl animate-fade-in flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{copyFeedback}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-[#3d2b1f] pb-4">
        <div>
          <h2 className="text-2xl font-rye text-gold-gradient flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#c59b27]" />
            <span>რანჩოს ოფიციალური წესები (Ranch Rules)</span>
          </h2>
          <p className="text-xs text-[#b09e85] mt-1 font-western">
            ორთაბრძოლების, ფსონების და ტერიტორიული უსაფრთხოების რეგლამენტი
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2 text-xs">
          {/* Copy Text Button */}
          <button
            onClick={handleCopyFormattedText}
            title="წესების ტექსტის კოპირება Discord/Messenger-ში გასაგზავნად"
            className="flex items-center gap-1.5 bg-[#281c13] hover:bg-[#3d2b1f] text-[#e5d8c5] font-bold px-3 py-2 rounded-lg border border-[#5a3e2b] transition shadow"
          >
            <Copy className="w-3.5 h-3.5 text-[#c59b27]" />
            <span>ტექსტად კოპირება</span>
          </button>

          {/* Print / Export PDF Button */}
          <button
            onClick={handlePrint}
            title="წესების დაბეჭდვა ან PDF ფაილად შენახვა"
            className="flex items-center gap-1.5 bg-[#281c13] hover:bg-[#3d2b1f] text-[#ffd700] font-bold px-3 py-2 rounded-lg border border-[#c59b27] transition shadow"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>დაბეჭდვა / PDF</span>
          </button>

          {/* Open Card Poster View Modal */}
          <button
            onClick={() => setIsPrintModalOpen(true)}
            title="წესების ოფიციალური პოსტერული / ბარათის სახით ნახვა"
            className="flex items-center gap-1.5 bg-[#281c13] hover:bg-[#3d2b1f] text-emerald-400 font-bold px-3 py-2 rounded-lg border border-emerald-600 transition shadow"
          >
            <Image className="w-3.5 h-3.5" />
            <span>სურათის/ბარათის ხედი</span>
          </button>

          {/* Add Rule Button */}
          {isAdmin && (
            <button
              onClick={() => handleOpenAddModal('fight')}
              className="flex items-center gap-1.5 bg-gradient-to-r from-[#8b0000] to-[#5a0000] hover:from-[#a00000] text-[#ffd700] font-bold px-3.5 py-2 rounded-lg border border-[#c59b27] shadow-lg transition"
            >
              <Plus className="w-4 h-4" />
              <span>ახალი წესი</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex bg-[#110c08] border border-[#3d2b1f] p-1 rounded-xl text-xs overflow-x-auto">
        <button
          onClick={() => setActiveCategory('all')}
          className={`px-4 py-2 rounded-lg font-bold transition whitespace-nowrap ${
            activeCategory === 'all' ? 'bg-[#3d2b1f] text-[#ffd700]' : 'text-[#a08a70] hover:text-[#e5d8c5]'
          }`}
        >
          ყველა წესი ({state.rules.length})
        </button>
        <button
          onClick={() => setActiveCategory('fight')}
          className={`px-4 py-2 rounded-lg font-bold transition whitespace-nowrap ${
            activeCategory === 'fight' ? 'bg-[#3d2b1f] text-emerald-400' : 'text-[#a08a70] hover:text-[#e5d8c5]'
          }`}
        >
          ბრძოლის წესები ({fightRules.length})
        </button>
        <button
          onClick={() => setActiveCategory('betting')}
          className={`px-4 py-2 rounded-lg font-bold transition whitespace-nowrap ${
            activeCategory === 'betting' ? 'bg-[#3d2b1f] text-[#ffd700]' : 'text-[#a08a70] hover:text-[#e5d8c5]'
          }`}
        >
          ფსონების წესები ({bettingRules.length})
        </button>
        <button
          onClick={() => setActiveCategory('ranch')}
          className={`px-4 py-2 rounded-lg font-bold transition whitespace-nowrap ${
            activeCategory === 'ranch' ? 'bg-[#3d2b1f] text-amber-400' : 'text-[#a08a70] hover:text-[#e5d8c5]'
          }`}
        >
          ტერიტორიის წესები ({ranchRules.length})
        </button>
      </div>

      {/* Rules Sections Container */}
      <div id="printable-rules" className="space-y-6">
        
        {/* Printable Header - hidden on screen, visible on print */}
        <div className="hidden print:block text-center border-b-2 border-black pb-4 mb-4">
          <h1 className="text-2xl font-bold uppercase">{state.settings.eventName}</h1>
          <p className="text-sm italic">ოფიციალური რეგლამენტი და კოდექსი &bull; თარიღი: {state.eventDate}</p>
        </div>

        {/* Section 1: Fight Rules */}
        {(activeCategory === 'all' || activeCategory === 'fight') && (
          <div className="bg-wood-card rounded-xl p-5 border border-[#3d2b1f] space-y-3">
            <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-3">
              <h3 className="font-rye text-lg text-emerald-400 flex items-center gap-2">
                <Swords className="w-5 h-5 text-emerald-500" />
                <span>ბრძოლის წესები</span>
              </h3>
              {isAdmin && (
                <button
                  onClick={() => handleOpenAddModal('fight')}
                  className="text-xs text-[#c59b27] hover:text-[#ffd700] flex items-center gap-1 no-print"
                >
                  <Plus className="w-3.5 h-3.5" /> + დამატება
                </button>
              )}
            </div>

            <div className="space-y-2">
              {fightRules.map((r, idx) => (
                <div key={r.id} className="bg-[#110c08] p-3 rounded-lg border border-[#281a10] flex items-start justify-between gap-3 text-xs print:bg-white print:text-black print:border-gray-300">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded bg-[#281c13] text-[#c59b27] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 print:bg-gray-200 print:text-black">
                      {idx + 1}
                    </span>
                    <p className="text-[#e5d8c5] print:text-black font-medium leading-relaxed">{r.text}</p>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center gap-1 shrink-0 no-print">
                      <button onClick={() => handleOpenEditModal(r)} className="p-1 hover:bg-[#3d2b1f] text-[#c59b27] rounded">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => deleteRule(r.id)} className="p-1 hover:bg-rose-900/40 text-rose-400 rounded">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 2: Betting Rules */}
        {(activeCategory === 'all' || activeCategory === 'betting') && (
          <div className="bg-wood-card rounded-xl p-5 border border-[#3d2b1f] space-y-3">
            <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-3">
              <h3 className="font-rye text-lg text-[#ffd700] flex items-center gap-2">
                <CircleDollarSign className="w-5 h-5 text-[#ffd700]" />
                <span>ფსონების წესები</span>
              </h3>
              {isAdmin && (
                <button
                  onClick={() => handleOpenAddModal('betting')}
                  className="text-xs text-[#c59b27] hover:text-[#ffd700] flex items-center gap-1 no-print"
                >
                  <Plus className="w-3.5 h-3.5" /> + დამატება
                </button>
              )}
            </div>

            <div className="space-y-2">
              {bettingRules.map((r, idx) => (
                <div key={r.id} className="bg-[#110c08] p-3 rounded-lg border border-[#281a10] flex items-start justify-between gap-3 text-xs print:bg-white print:text-black print:border-gray-300">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded bg-[#281c13] text-[#ffd700] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 print:bg-gray-200 print:text-black">
                      {idx + 1}
                    </span>
                    <p className="text-[#e5d8c5] print:text-black font-medium leading-relaxed">{r.text}</p>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center gap-1 shrink-0 no-print">
                      <button onClick={() => handleOpenEditModal(r)} className="p-1 hover:bg-[#3d2b1f] text-[#c59b27] rounded">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => deleteRule(r.id)} className="p-1 hover:bg-rose-900/40 text-rose-400 rounded">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: Ranch Territory Rules */}
        {(activeCategory === 'all' || activeCategory === 'ranch') && (
          <div className="bg-wood-card rounded-xl p-5 border border-[#3d2b1f] space-y-3">
            <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-3">
              <h3 className="font-rye text-lg text-amber-400 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-500" />
                <span>რანჩოს ტერიტორიაზე შემოსვლის წესები</span>
              </h3>
              {isAdmin && (
                <button
                  onClick={() => handleOpenAddModal('ranch')}
                  className="text-xs text-[#c59b27] hover:text-[#ffd700] flex items-center gap-1 no-print"
                >
                  <Plus className="w-3.5 h-3.5" /> + დამატება
                </button>
              )}
            </div>

            <div className="space-y-2">
              {ranchRules.map((r, idx) => (
                <div key={r.id} className="bg-[#110c08] p-3 rounded-lg border border-[#281a10] flex items-start justify-between gap-3 text-xs print:bg-white print:text-black print:border-gray-300">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded bg-[#281c13] text-amber-400 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 print:bg-gray-200 print:text-black">
                      {idx + 1}
                    </span>
                    <p className="text-[#e5d8c5] print:text-black font-medium leading-relaxed">{r.text}</p>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center gap-1 shrink-0 no-print">
                      <button onClick={() => handleOpenEditModal(r)} className="p-1 hover:bg-[#3d2b1f] text-[#c59b27] rounded">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => deleteRule(r.id)} className="p-1 hover:bg-rose-900/40 text-rose-400 rounded">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Official Poster / Card Modal View */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#1c140d] w-full max-w-2xl rounded-2xl p-6 border-2 border-[#c59b27] shadow-2xl space-y-6 my-8 relative">
            
            {/* Modal Controls */}
            <div className="flex items-center justify-between border-b border-[#3d2b1f] pb-3 no-print">
              <div className="flex items-center gap-2 text-[#ffd700] font-bold text-sm">
                <FileText className="w-5 h-5 text-[#c59b27]" />
                <span>ოფიციალური კოდექსის ბარათი (Poster View)</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyFormattedText}
                  className="px-3 py-1.5 bg-[#281c13] hover:bg-[#3d2b1f] text-[#e5d8c5] text-xs font-bold rounded border border-[#5a3e2b] transition flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" /> კოპირება
                </button>
                <button
                  onClick={handlePrint}
                  className="px-3 py-1.5 bg-gradient-to-r from-[#8b0000] to-[#5a0000] text-[#ffd700] text-xs font-bold rounded border border-[#c59b27] transition flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" /> დაბეჭდვა / PDF
                </button>
                <button onClick={() => setIsPrintModalOpen(false)} className="text-[#a08a70] hover:text-white p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Poster Card Document Content */}
            <div className="bg-[#f2e6ce] text-[#2b1810] p-6 rounded-xl border-4 border-[#5a3e2b] shadow-inner space-y-5 font-georgian">
              {/* Poster Header */}
              <div className="text-center border-b-2 border-[#8b6d3a] pb-4">
                <div className="text-[10px] uppercase tracking-widest text-[#8b0000] font-bold">WILDS'S RANCH OFFICIAL CODEX</div>
                <h2 className="font-rye text-xl md:text-2xl text-[#3a1a08] tracking-wide mt-1 uppercase">
                  {state.settings.eventName}
                </h2>
                <div className="text-xs text-[#6e4e37] font-western mt-1 italic">
                  ოფიციალური რეგლამენტი &bull; თარიღი: {state.eventDate}
                </div>
              </div>

              {/* Fight Rules Poster Section */}
              <div>
                <h4 className="font-rye text-sm text-[#8b0000] border-b border-[#8b6d3a] pb-1 mb-2 flex items-center gap-1.5">
                  <Swords className="w-4 h-4 text-[#8b0000]" />
                  <span>I. ბრძოლის წესები</span>
                </h4>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#2b1810] leading-relaxed">
                  {fightRules.map((r) => (
                    <li key={r.id} className="pl-1">
                      <span className="font-semibold">{r.text}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Betting Rules Poster Section */}
              <div>
                <h4 className="font-rye text-sm text-[#8b0000] border-b border-[#8b6d3a] pb-1 mb-2 flex items-center gap-1.5">
                  <CircleDollarSign className="w-4 h-4 text-[#8b0000]" />
                  <span>II. ფსონების წესები</span>
                </h4>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#2b1810] leading-relaxed">
                  {bettingRules.map((r) => (
                    <li key={r.id} className="pl-1">
                      <span className="font-semibold">{r.text}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Ranch Territory Rules Poster Section */}
              <div>
                <h4 className="font-rye text-sm text-[#8b0000] border-b border-[#8b6d3a] pb-1 mb-2 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-[#8b0000]" />
                  <span>III. რანჩოს ტერიტორიის წესები</span>
                </h4>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#2b1810] leading-relaxed">
                  {ranchRules.map((r) => (
                    <li key={r.id} className="pl-1">
                      <span className="font-semibold">{r.text}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Poster Footer Stamp */}
              <div className="pt-4 border-t-2 border-[#8b6d3a] flex items-center justify-between text-[10px] text-[#6e4e37] font-western italic">
                <span>დამოწმებულია რანჩოს ადმინისტრაციის მიერ</span>
                <span className="font-bold text-[#8b0000] uppercase">Wilds's Ranch &bull; RDR2 RP</span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Add / Edit Rule Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-parchment-modal w-full max-w-md rounded-xl p-6 border-western-gold shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#8b6d3a] pb-3">
              <h3 className="font-rye text-lg text-gold-gradient">
                {editingRule ? 'წესის რედაქტირება' : 'ახალი წესის დამატება'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-[#a08a70] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#c59b27] font-bold mb-1">წესის კატეგორია</label>
                <select
                  value={ruleCategory}
                  onChange={(e) => setRuleCategory(e.target.value as 'fight' | 'betting' | 'ranch')}
                  className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                >
                  <option value="fight">ბრძოლის წესები</option>
                  <option value="betting">ფსონების წესები</option>
                  <option value="ranch">რანჩოს ტერიტორიის წესები</option>
                </select>
              </div>

              <div>
                <label className="block text-[#c59b27] font-bold mb-1">წესის ტექსტი *</label>
                <textarea
                  required
                  rows={3}
                  value={ruleText}
                  onChange={(e) => setRuleText(e.target.value)}
                  placeholder="შეიყვანეთ წესის აღწერა..."
                  className="w-full bg-[#110c08] border border-[#5a3e2b] rounded-lg p-2.5 text-[#e5d8c5] focus:outline-none focus:border-[#c59b27]"
                />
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
                  className="px-5 py-2 bg-gradient-to-r from-[#8b0000] to-[#5a0000] text-[#ffd700] font-bold rounded-lg border border-[#c59b27] hover:brightness-110 transition flex items-center gap-1"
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

