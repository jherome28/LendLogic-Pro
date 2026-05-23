import { useState } from 'react';
import { motion } from 'motion/react';
import { RefreshCw } from 'lucide-react';

export default function CalculatorTab() {
  const [pawnAmount, setPawnAmount] = useState<number>(500);
  const [pawnInput, setPawnInput] = useState<string>('500');

  // Sync formatted numeric input
  const handleInputChange = (val: string) => {
    setPawnInput(val);
    const cleaned = parseFloat(val.replace(/[^0-9.]/g, ''));
    if (!isNaN(cleaned) && cleaned >= 0) {
      setPawnAmount(cleaned);
    } else if (val === '') {
      setPawnAmount(0);
    }
  };

  // Calculations
  const buybackAmount = ((pawnAmount * 0.52) + (10 + pawnAmount)) * 1.08375;
  const repawnValue = buybackAmount - pawnAmount;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);
  };

  return (
    <div className="space-y-8" id="calculator-tab-container">
      {/* 2-column Sleek Layout (1/3 Loan Config and 2/3 Outputs) */}
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Left Column: Loan Configuration Side card (1/3 width) */}
        <div className="w-full lg:w-1/3 bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-6 md:p-8 border border-slate-100 flex flex-col justify-between gap-6" id="input-card">
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full" />
              Loan Configuration
            </h2>

            <div className="space-y-6">
              {/* Numeric Input container formatted with slate background */}
              <div className="relative">
                <label htmlFor="pawn-amount-input" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Pawn Amount
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-slate-450 font-bold text-lg sm:text-xl">$</span>
                  <input
                    type="text"
                    name="pawn-amount-input"
                    id="pawn-amount-input"
                    className="w-full pl-9 pr-12 py-4 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-indigo-550 focus:border-indigo-500 focus:bg-white focus:outline-none text-2xl font-bold text-slate-800 transition-all font-mono"
                    placeholder="0.00"
                    value={pawnInput}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onBlur={() => setPawnInput(pawnAmount.toString())}
                  />
                  {pawnAmount > 0 && (
                    <div className="absolute right-4 flex items-center">
                      <button
                        type="button"
                        id="clear-pawn-input"
                        onClick={() => {
                          setPawnAmount(0);
                          setPawnInput('');
                        }}
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="mt-3 text-xs text-slate-450 leading-relaxed">
                  Enter the principal pawn amount to calculate the total buyback and repawn surplus instantly.
                </p>
              </div>
            </div>
          </div>

          {/* Configuration Constants */}
          <div className="pt-4 border-t border-slate-100 space-y-3" id="config-multipliers-list">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-400">MARKUP RATE</span>
              <span className="font-bold text-slate-700">52.00%</span>
            </div>
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-400">TAX MULTIPLIER</span>
              <span className="font-bold text-slate-700">8.375%</span>
            </div>
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-400">FIXED TRANSACTION FEE</span>
              <span className="font-bold text-slate-700">$10.00</span>
            </div>
          </div>
        </div>

        {/* Right Column: Calculations Outputs (2/3 width) */}
        <div className="w-full lg:w-2/3 flex flex-col gap-6" id="results-cards-grid">
          
          {/* Big Calculated Output Card: Total Buyback (Top) */}
          <div className="flex-1 bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-8 sm:p-10 border border-slate-100 flex flex-col justify-center items-center text-center" id="buyback-result-card">
            <span className="text-indigo-600 font-bold uppercase tracking-widest text-xs sm:text-sm mb-4">Calculated Total</span>
            <h3 className="text-xs font-bold text-slate-400 uppercase mb-2 tracking-wide">Buyback Amount</h3>
            <div id="buyback-amount-value" className="text-5xl sm:text-7xl font-extrabold text-slate-900 tracking-tighter transition-all font-sans">
              {formatCurrency(buybackAmount)}
            </div>
            <div className="mt-8 h-1.5 w-24 bg-indigo-100 rounded-full" />
          </div>

          {/* Deep Indigo High-Contrast Output Card: Repawn Net Value (Bottom) */}
          <div className="bg-indigo-900 rounded-2xl shadow-xl p-8 flex flex-col sm:flex-row items-center justify-between overflow-hidden relative min-h-48 text-white" id="repawn-result-card">
            <div className="relative z-10 text-center sm:text-left mb-4 sm:mb-0">
              <h3 className="text-indigo-200 font-bold uppercase tracking-widest text-xs mb-2">Repawn Value</h3>
              <div id="repawn-value-value" className="text-4xl sm:text-5xl font-bold tracking-tight font-sans">
                {formatCurrency(repawnValue)}
              </div>
            </div>
            <div className="relative z-10 text-center sm:text-right">
              <p className="text-indigo-200 text-xs sm:text-sm max-w-[220px] opacity-85 leading-relaxed">
                The calculated net difference between dynamic buyback cost and principal pawn amount.
              </p>
            </div>
            {/* Design Circular Vector SVG overlay */}
            <svg className="absolute right-0 top-0 h-full text-indigo-850 opacity-25 -mr-10 pointer-events-none select-none" viewBox="0 0 200 200" fill="currentColor">
              <path d="M0 100c0-55.23 44.77-100 100-100s100 44.77 100 100-44.77 100-100 100S0 155.23 0 100z" />
            </svg>
          </div>

        </div>

      </div>

    </div>
  );
}
