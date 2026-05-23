import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldAlert, RefreshCw, Layers, Sliders, Info, 
  TrendingUp, TrendingDown, Clock, Scale, Coins 
} from 'lucide-react';
import { MetalData, PreciousMetal } from '../types';

export default function SpotPriceTab() {
  const [data, setData] = useState<MetalData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMetal, setSelectedMetal] = useState<string>('AU'); // AU = Gold
  const [scrapWeight, setScrapWeight] = useState<number>(10);
  const [scrapWeightInput, setScrapWeightInput] = useState<string>('10');
  const [scrapKarat, setScrapKarat] = useState<number>(14);

  const handleWeightChange = (valStr: string) => {
    // Only allow decimals and digits
    const cleaned = valStr.replace(/[^0-9.]/g, '');
    setScrapWeightInput(cleaned);
    const parsed = parseFloat(cleaned);
    if (!isNaN(parsed) && parsed >= 0) {
      setScrapWeight(parsed);
    } else {
      setScrapWeight(0);
    }
  };

  const handlePresetWeight = (w: number) => {
    setScrapWeight(w);
    setScrapWeightInput(w.toString());
  };

  const TROY_OZ_TO_GRAMS = 31.1035;

  const fetchPrices = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/prices');
      if (!res.ok) {
        throw new Error(`Failed code ${res.status}: ${res.statusText}`);
      }
      const json = await res.json();
      if (!json?.PreciousMetals?.PM) {
        throw new Error('Invalid metal prices schema returned from server');
      }
      setData(json);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Connection error fetching metal prices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrices();
    // Auto-refresh spot prices every 2 minutes
    const interval = setInterval(fetchPrices, 120000);
    return () => clearInterval(interval);
  }, []);

  const getMetalName = (symbol: string) => {
    switch (symbol.toUpperCase()) {
      case 'AU': return 'Gold';
      case 'AG': return 'Silver';
      case 'PT': return 'Platinum';
      default: return symbol;
    }
  };

  const getMetalColor = (symbol: string) => {
    switch (symbol.toUpperCase()) {
      case 'AU': return 'from-amber-400 to-yellow-600 bg-amber-50 text-amber-700 hover:bg-amber-100/50';
      case 'AG': return 'from-slate-300 to-slate-500 bg-slate-100 text-slate-700 hover:bg-slate-200/50';
      case 'PT': return 'from-slate-400 to-indigo-500 bg-indigo-50 text-indigo-700 hover:bg-indigo-100/50';
      default: return 'from-slate-400 to-slate-600 bg-slate-50 text-slate-600 hover:bg-slate-100';
    }
  };

  const formatCurrency = (val: number, minimumDigits = 2) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: minimumDigits,
      maximumFractionDigits: Math.max(minimumDigits, 4),
    }).format(val);
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4" id="loading-spinner">
        <RefreshCw className="w-10 h-10 text-indigo-600 animate-spin" />
        <p className="text-slate-500 text-sm font-medium">Fetching live precious metal prices from Kitco...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center max-w-lg mx-auto" id="error-pane">
        <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-red-900 mb-2">Failed to load spot prices</h3>
        <p className="text-red-700 text-sm mb-6 leading-relaxed">{error}</p>
        <button
          onClick={fetchPrices}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-medium rounded-xl shadow-sm transition-all text-sm cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" /> Try Again
        </button>
      </div>
    );
  }

  const pmList = data?.PreciousMetals?.PM || [];
  const selectedMetalData = pmList.find(m => m.Symbol === selectedMetal);

  // Convert prices to grams helper
  const toGram = (ozPrice: number) => ozPrice / TROY_OZ_TO_GRAMS;

  // Gold purity specs
  const karats = [
    { label: '24K (Pure)', purity: 1.0 },
    { label: '22K (Jewelry)', purity: 22 / 24 },
    { label: '21K (Standard)', purity: 21 / 24 },
    { label: '18K (Premium)', purity: 18 / 24 },
    { label: '14K (Standard)', purity: 14 / 24 },
    { label: '10K (Budget)', purity: 10 / 24 },
    { label: '9K (European)', purity: 9 / 24 }
  ];

  return (
    <div className="space-y-8" id="spot-price-tab-container">
      {/* Sleek Design Theme Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-slate-200" id="status-bar">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-baseline gap-2">
            Market Spot Values <span className="text-base font-medium text-slate-400">/ Gram</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">Live market prices derived with precision from global commodity indices.</p>
        </div>
        <div className="flex items-center gap-4 text-left sm:text-right">
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider space-y-1">
            <div>SOURCE: KITCO GLOBAL PRECIOUS METALS</div>
            <div>
              LAST UPDATED:{' '}
              <span className="text-slate-700 font-extrabold">
                {pmList[0]?.Timestamp ? new Date(pmList[0].Timestamp.replace(' ', 'T') + 'Z').toLocaleTimeString() : 'N/A'}
              </span>
            </div>
          </div>
          <button
            onClick={fetchPrices}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 hover:border-slate-350 active:bg-slate-100/50 rounded-xl bg-white text-xs font-bold text-slate-705 text-slate-700 transition-all cursor-pointer h-10 shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : 'text-slate-500'}`} />
            {loading ? 'Refreshing' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Dynamic calculator based on spot price data */}
      {selectedMetalData && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/40 p-6 md:p-8 space-y-6" id="metal-calc-tools">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Coins className="w-5.5 h-5.5 text-indigo-500" />
                {getMetalName(selectedMetal)} Scrap Purity Calculator
              </h3>
              <p className="text-xs text-slate-400 font-medium">Configure purity factors to calculate pure metal content valuation.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              {/* Enter or type in weight input field */}
              <div className="space-y-2">
                <label className="flex justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <span>Scrap Weight</span>
                  <span className="text-indigo-600 font-extrabold">{scrapWeight.toFixed(2)} Grams</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="decimal"
                    pattern="[0-9]*[.,]?[0-9]*"
                    placeholder="Enter weight in grams..."
                    value={scrapWeightInput}
                    onChange={(e) => handleWeightChange(e.target.value)}
                    className="w-full pl-4 pr-16 py-3 border-2 border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100/50 rounded-xl text-sm font-bold text-slate-800 bg-white transition-all shadow-sm outline-none"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 bg-slate-50 border border-slate-150 rounded-lg px-2.5 py-1 select-none pointer-events-none uppercase tracking-wider font-mono">
                    grams
                  </div>
                </div>
              </div>

              {/* Standard presets weight */}
              <div className="space-y-2">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-semibold">Preset weights</span>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {[1, 5, 10, 50, 100, 250, 500].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => handlePresetWeight(w)}
                      className={`py-1.5 px-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer flex justify-center items-center h-9 ${
                        scrapWeight === w ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-xs' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'
                      }`}
                    >
                      {w}g
                    </button>
                  ))}
                </div>
              </div>

              {/* For Gold - Karats select */}
              {selectedMetal === 'AU' && (
                <div className="space-y-2">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gold purity (Karat)</span>
                  <div className="grid grid-cols-3 gap-2">
                    {karats.map((k) => {
                      const karatValue = Math.round(k.purity * 24);
                      return (
                        <button
                          key={k.label}
                          type="button"
                          onClick={() => setScrapKarat(karatValue)}
                          className={`py-2 px-1 text-center text-xs font-bold rounded-xl border transition-all cursor-pointer flex flex-col justify-center items-center h-12 ${
                            scrapKarat === karatValue ? 'bg-amber-50 text-amber-800 border-amber-200 shadow-xs' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'
                          }`}
                        >
                          <span>{k.label}</span>
                          <span className="text-[10px] opacity-60 font-mono font-bold">{(k.purity * 100).toFixed(1)}%</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Price Output Breakdown Card */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-150 border-slate-100 flex flex-col justify-between shadow-xs animate-fade-in" id="scrap-output-breakdown">
              <div className="space-y-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                  Calculation Summary
                </span>
                <div className="space-y-3 font-medium">
                  <div className="flex justify-between items-center text-xs border-b border-slate-200/50 pb-2">
                    <span className="text-slate-500">Live Spot per Gram</span>
                    <span className="font-bold text-slate-800">{formatCurrency(toGram(selectedMetalData.Mid), 2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs border-b border-slate-200/50 pb-2">
                    <span className="text-slate-500">Weight</span>
                    <span className="font-bold text-slate-800">{scrapWeight.toFixed(2)} grams</span>
                  </div>
                  {selectedMetal === 'AU' && (
                    <div className="flex justify-between items-center text-xs border-b border-slate-200/50 pb-2">
                      <span className="text-slate-500">Gold Karat Purity</span>
                      <span className="font-bold text-slate-800">
                        {scrapKarat}K / 24K ({((scrapKarat / 24) * 100).toFixed(1)}%)
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-xs border-b border-slate-200/50 pb-2">
                    <span className="text-slate-500">Pure Metal Weight</span>
                    <span className="font-bold text-slate-800 font-mono">
                      {selectedMetal === 'AU' ? (scrapWeight * (scrapKarat / 24)).toFixed(3) : scrapWeight.toFixed(3)} grams
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-200/60 text-center lg:text-left">
                <span className="block text-[11px] font-bold text-indigo-650 uppercase tracking-widest mb-1.5">Estimated Value</span>
                <div className="text-4xl font-extrabold text-slate-900 tracking-tight font-sans" id="estimated-scrap-value">
                  {formatCurrency(
                    toGram(selectedMetalData.Mid) * 
                    scrapWeight * 
                    (selectedMetal === 'AU' ? (scrapKarat / 24) : 1)
                  )}
                </div>
                <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1 justify-center lg:justify-start">
                  <Info className="w-3.5 h-3.5 text-slate-300" /> Standard exchange-derived spot valuation. Refinery fees not deducted.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Metals Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="metals-grid">
        {pmList.map((metal: PreciousMetal) => {
          const isGold = metal.Symbol === 'AU';
          const isSilver = metal.Symbol === 'AG';
          const isPlatinum = metal.Symbol === 'PT';
          const isSelected = selectedMetal === metal.Symbol;
          const pricePerGram = toGram(metal.Mid);
          const bidPerGram = toGram(metal.Bid);
          const askPerGram = toGram(metal.Ask);
          const isPositive = metal.Change >= 0;

          // Compute selected state card border variables
          let activeBorderClass = 'border-slate-100 hover:border-slate-300 shadow-xl shadow-slate-200/40 text-left';
          if (isSelected) {
            if (isGold) activeBorderClass = 'border-amber-400 ring-4 ring-amber-400/10 shadow-xl shadow-amber-100/30 text-left';
            else if (isSilver) activeBorderClass = 'border-slate-400 ring-4 ring-slate-400/10 shadow-xl shadow-slate-200/30 text-left';
            else if (isPlatinum) activeBorderClass = 'border-indigo-550 border-indigo-500 ring-4 ring-indigo-500/10 shadow-xl shadow-indigo-100/30 text-left';
          }

          return (
            <div
              key={metal.Symbol}
              id={`metal-card-${metal.Symbol}`}
              onClick={() => setSelectedMetal(metal.Symbol)}
              className={`relative bg-white border-2 rounded-2xl p-8 relative overflow-hidden group transition-all duration-200 cursor-pointer flex flex-col justify-between ${activeBorderClass}`}
            >
              {/* Sleek top right floating symbol overlay badge */}
              <div className="absolute top-0 right-0 p-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-base border shadow-xs ${
                  isGold ? 'bg-amber-50 text-amber-600 border-amber-100/50' : 
                  isSilver ? 'bg-slate-50 text-slate-600 border-slate-100/50' : 
                  'bg-indigo-50 text-indigo-600 border-indigo-100/50'
                }`}>
                  {metal.Symbol}
                </div>
              </div>

              {/* Card Badge and Name */}
              <div>
                <h3 className="text-slate-400 font-bold uppercase text-xs mb-1 tracking-widest leading-none">
                  {getMetalName(metal.Symbol)}
                </h3>
                <p className="text-[10px] text-slate-400 font-mono font-medium uppercase mb-4">Spot per gram</p>

                {/* Primary price per gram */}
                <div className="space-y-1">
                  <div className="flex items-baseline gap-1" id={`price-gram-display-${metal.Symbol}`}>
                    <span className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-sans">
                      {formatCurrency(pricePerGram, 2)}
                    </span>
                  </div>
                </div>

                {/* Percentage dynamic indicator */}
                <div className={`text-sm font-bold flex items-center gap-1 mt-2 ${
                  isPositive ? 'text-emerald-600' : 'text-rose-600'
                }`}>
                  {isPositive ? '+' : ''}{metal.ChangePercentage}%
                  <span className="text-slate-400 font-normal ml-1">
                    {formatCurrency(metal.Mid, 2)} /oz
                  </span>
                </div>
              </div>

              {/* Spread Details Bid/Ask */}
              <div className="mt-8 pt-4 border-t border-slate-100 space-y-4">
                <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  <div>
                    <span className="block opacity-75 mb-0.5">Bid Buy</span>
                    <span className="text-xs font-bold text-slate-700 font-mono">{formatCurrency(bidPerGram, 2)}</span>
                  </div>
                  <div>
                    <span className="block opacity-75 mb-0.5">Ask Sell</span>
                    <span className="text-xs font-bold text-slate-700 font-mono">{formatCurrency(askPerGram, 2)}</span>
                  </div>
                </div>

                {/* Metric progress accent indicator bar */}
                <div className="mt-4 h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100/50">
                  <div className={`h-full rounded-full transition-all duration-500 ${
                    isGold ? 'bg-amber-450 bg-amber-400 w-[75%]' : 
                    isSilver ? 'bg-slate-400 w-[50%]' : 
                    'bg-indigo-400 w-[66%]'
                  }`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Info notice bar in bg-amber-50 matching the Design mockup */}
      <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-center gap-4 text-emerald-850 text-indigo-750 text-amber-900 text-sm italic shadow-xs" id="conversion-notice-bar">
        <svg className="w-5 h-5 flex-shrink-0 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="font-sans text-amber-900 leading-relaxed text-xs sm:text-sm">
          <strong>Conversion factors:</strong> Prices shown are calculated dynamically based on 1 troy ounce = 31.1035 grams. Market data feed is refreshed automatically in real-time.
        </span>
      </div>
    </div>
  );
}
