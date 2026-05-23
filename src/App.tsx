import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator, Coins, TrendingUp } from 'lucide-react';
import { TabId } from './types';
import CalculatorTab from './components/CalculatorTab';
import SpotPriceTab from './components/SpotPriceTab';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('calculator');

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans text-slate-800" id="app-root-container">
      {/* Navbar in Sleek Interface Design */}
      <nav id="sleek-nav" className="min-h-20 bg-white border-b border-slate-200 flex flex-col md:flex-row items-center justify-between px-6 md:px-12 py-4 md:py-0 shadow-sm shrink-0 gap-4 sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-xs shadow-indigo-200">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-slate-900 leading-none">LendLogic Pro</span>
            <span className="hidden sm:inline-block text-[10px] text-cyan-700 font-bold ml-2 px-1.5 py-0.5 bg-cyan-50 rounded-md border border-cyan-100">PAWN & MARKETS</span>
          </div>
        </div>

        {/* Navigation Selector Button Group */}
        <div className="flex bg-slate-100 p-1 rounded-xl shadow-inner" id="navbar-tab-menu">
          <button
            id="nav-tab-calculator"
            onClick={() => setActiveTab('calculator')}
            className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeTab === 'calculator'
                ? 'bg-white shadow-sm text-indigo-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Buyback / Repawn
          </button>
          <button
            id="nav-tab-spot"
            onClick={() => setActiveTab('spotPrice')}
            className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeTab === 'spotPrice'
                ? 'bg-white shadow-sm text-indigo-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Spot Value
          </button>
        </div>

        {/* Live Proxy Connection status on right */}
        <div className="flex items-center space-x-2 text-xs font-bold text-slate-400">
          <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
          <span className="tracking-wider uppercase">LIVE CONNECTION</span>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 p-4 sm:p-8 lg:p-12 max-w-7xl mx-auto w-full">
        {/* Dynamic Tab Body */}
        <div className="relative" id="tab-content-portal">
          <AnimatePresence mode="wait">
            {activeTab === 'calculator' ? (
              <motion.div
                key="calculator-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="w-full"
              >
                <CalculatorTab />
              </motion.div>
            ) : (
              <motion.div
                key="spotPrice-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="w-full"
              >
                <SpotPriceTab />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footnote matching Design layout */}
      <footer className="w-full bg-white border-t border-slate-200 py-8 px-6 text-center text-xs text-slate-400 mt-auto" id="page-footer">
        <p className="font-semibold text-slate-650">LendLogic Pro © 2026</p>
        <p className="max-w-2xl mx-auto mt-2 text-[11px] leading-relaxed">
          Dynamic calculations computed instantly. Real-time metal spot prices are retrieved via private proxy tunnels mapped to Kitco Scrapit. Conversions use 1 troy oz = 31.1035 grams.
        </p>
      </footer>
    </div>
  );
}
