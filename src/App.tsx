import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { Fighters } from './components/Fighters';
import { FightCard } from './components/FightCard';
import { Betting } from './components/Betting';
import { Visitors } from './components/Visitors';
import { Rules } from './components/Rules';
import { Statistics } from './components/Statistics';
import { Settings } from './components/Settings';

const MainContent: React.FC = () => {
  const { activeTab } = useApp();

  return (
    <main className="max-w-7xl mx-auto px-4 py-6">
      {activeTab === 'dashboard' && <Dashboard />}
      {activeTab === 'fighters' && <Fighters />}
      {activeTab === 'fightCard' && <FightCard />}
      {activeTab === 'betting' && <Betting />}
      {activeTab === 'visitors' && <Visitors />}
      {activeTab === 'rules' && <Rules />}
      {activeTab === 'statistics' && <Statistics />}
      {activeTab === 'settings' && <Settings />}
    </main>
  );
};

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-[#110d0a] text-[#e5d8c5] font-georgian flex flex-col justify-between">
        <div>
          <Navbar />
          <MainContent />
        </div>

        {/* Footer */}
        <footer className="bg-[#0d0906] border-t border-[#3d2b1f] py-4 text-center text-xs text-[#a08a70] mt-12 font-western">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div>
              &copy; {new Date().getFullYear()} RDR2 RP Ranch Fight Manager &bull; ველური დასავლეთის რანჩო
            </div>
            <div className="text-[11px] text-[#8b6d3a]">
              Wilds's Ranch Saloon Edition &bull; ლოკალური შენახვა & JSON ექსპორტი
            </div>
          </div>
        </footer>
      </div>
    </AppProvider>
  );
}
