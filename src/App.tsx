/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Coffee, Sparkles, User, Zap, Filter, CupSoda, Award, Star, Store, Building2, Factory, Sprout, ShoppingBag } from 'lucide-react';

// --- Types ---

type UpgradeType = 'click' | 'auto';

interface Upgrade {
  id: string;
  name: string;
  type: UpgradeType;
  baseCost: number;
  basePower: number;
  count: number;
  maxLevel: number;
  costMultiplier: number;
  description: string;
  icon: React.ReactNode;
}

// --- Data ---

const INITIAL_UPGRADES: Upgrade[] = [
  {
    id: 'sugar',
    name: 'Adoçar o Café',
    type: 'click',
    baseCost: 15,
    basePower: 1,
    count: 0,
    maxLevel: 10,
    costMultiplier: 1.8,
    description: '+1 ml por clique',
    icon: <Sparkles className="w-5 h-5" />,
  },
  {
    id: 'filter',
    name: 'Filtro de Papel',
    type: 'auto',
    baseCost: 50,
    basePower: 2,
    count: 0,
    maxLevel: 10,
    costMultiplier: 1.5,
    description: '+2 ml/seg',
    icon: <Filter className="w-5 h-5" />,
  },
  {
    id: 'french_press',
    name: 'Prensa Francesa',
    type: 'auto',
    baseCost: 250,
    basePower: 8,
    count: 0,
    maxLevel: 10,
    costMultiplier: 1.6,
    description: '+8 ml/seg',
    icon: <CupSoda className="w-5 h-5" />,
  },
  {
    id: 'barista',
    name: 'Barista Junior',
    type: 'auto',
    baseCost: 1000,
    basePower: 25,
    count: 0,
    maxLevel: 10,
    costMultiplier: 1.7,
    description: '+25 ml/seg',
    icon: <User className="w-5 h-5" />,
  },
  {
    id: 'specialty',
    name: 'Grãos Especiais',
    type: 'click',
    baseCost: 500,
    basePower: 50,
    count: 0,
    maxLevel: 10,
    costMultiplier: 2.5,
    description: '+50 ml por clique',
    icon: <Star className="w-5 h-5" />,
  },
  {
    id: 'machine',
    name: 'Máquina Italiana',
    type: 'auto',
    baseCost: 5000,
    basePower: 100,
    count: 0,
    maxLevel: 10,
    costMultiplier: 1.8,
    description: '+100 ml/seg',
    icon: <Zap className="w-5 h-5" />,
  },
  {
    id: 'kiosk',
    name: 'Quiosque de Café',
    type: 'auto',
    baseCost: 20000,
    basePower: 250,
    count: 0,
    maxLevel: 10,
    costMultiplier: 1.9,
    description: '+250 ml/seg',
    icon: <Store className="w-5 h-5" />,
  },
  {
    id: 'cafeteria',
    name: 'Cafeteria Zucchi',
    type: 'auto',
    baseCost: 75000,
    basePower: 500,
    count: 0,
    maxLevel: 10,
    costMultiplier: 2.0,
    description: '+500 ml/seg',
    icon: <ShoppingBag className="w-5 h-5" />,
  },
  {
    id: 'chain',
    name: 'Rede de Lojas',
    type: 'auto',
    baseCost: 250000,
    basePower: 750,
    count: 0,
    maxLevel: 10,
    costMultiplier: 2.1,
    description: '+750 ml/seg',
    icon: <Building2 className="w-5 h-5" />,
  },
  {
    id: 'roasting',
    name: 'Quilos de Torra',
    type: 'auto',
    baseCost: 1000000,
    basePower: 1000,
    count: 0,
    maxLevel: 10,
    costMultiplier: 2.2,
    description: '+1 L/seg',
    icon: <Factory className="w-5 h-5" />,
  },
  {
    id: 'farm',
    name: 'Fazenda de Café',
    type: 'auto',
    baseCost: 5000000,
    basePower: 1500,
    count: 0,
    maxLevel: 10,
    costMultiplier: 2.3,
    description: '+1.5 L/seg',
    icon: <Sprout className="w-5 h-5" />,
  },
];

// --- Components ---

export default function App() {
  // --- State ---
  const [milliliters, setMilliliters] = useState<number>(0);
  const [lifetimeMilliliters, setLifetimeMilliliters] = useState<number>(0);
  const [upgrades, setUpgrades] = useState<Upgrade[]>(INITIAL_UPGRADES);
  const [clickEffect, setClickEffect] = useState<{ id: number; x: number; y: number; val: number }[]>([]);
  const [logoError, setLogoError] = useState(false);

  // --- Level System ---
  const getLevelInfo = (lifetime: number) => {
    // Formula: XP = 10 * Level^4
    // Level = (XP / 10)^(1/4)
    let level = Math.floor(Math.pow(lifetime / 10, 0.25));
    if (level < 1) level = 1;
    if (level > 100) level = 100;

    const currentLevelBaseXP = 10 * Math.pow(level, 4);
    const nextLevelXP = 10 * Math.pow(level + 1, 4);
    
    const titles = [
      "Visitante Curioso", "Amante de Cafeína", "Lavador de Xícaras", "Aprendiz de Atendente", 
      "Atendente de Balcão", "Barista Iniciante", "Barista", "Barista Experiente", 
      "Latte Artist", "Mestre de Extração", "Gerente de Cafeteria", "Provador Oficial", 
      "Mestre de Torra", "Consultor de Café", "Dono de Cafeteria", "Magnata das Franquias", 
      "Exportador Internacional", "Barão do Café", "Produtor de Elite", "Fazendeiro Lendário"
    ];
    
    // 20 titles, 5 levels each. Index = Math.floor((level - 1) / 5)
    const titleIndex = Math.min(Math.floor((level - 1) / 5), titles.length - 1);
    const title = titles[titleIndex];

    return { level, title, currentLevelBaseXP, nextLevelXP };
  };

  const { level, title, currentLevelBaseXP, nextLevelXP } = getLevelInfo(lifetimeMilliliters);
  const progressPercent = Math.min(100, Math.max(0, ((lifetimeMilliliters - currentLevelBaseXP) / (nextLevelXP - currentLevelBaseXP)) * 100));

  // Helper to add currency
  const earn = (amount: number) => {
    setMilliliters(prev => prev + amount);
    setLifetimeMilliliters(prev => prev + amount);
  };

  // Derived stats
  const clickPower = 1 + upgrades
    .filter((u) => u.type === 'click')
    .reduce((acc, u) => acc + u.count * u.basePower, 0);

  const autoProduction = upgrades
    .filter((u) => u.type === 'auto')
    .reduce((acc, u) => acc + u.count * u.basePower, 0);

  // --- Game Loop ---
  useEffect(() => {
    if (autoProduction === 0) return;

    const interval = setInterval(() => {
      earn(autoProduction / 10);
    }, 100); // Update every 100ms for smoothness

    return () => clearInterval(interval);
  }, [autoProduction]);

  // --- Handlers ---

  const handleMainClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Add currency
    earn(clickPower);

    // Visual effect
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const newEffect = { id: Date.now(), x, y, val: clickPower };
    setClickEffect((prev) => [...prev, newEffect]);

    // Cleanup effect after animation
    setTimeout(() => {
      setClickEffect((prev) => prev.filter((eff) => eff.id !== newEffect.id));
    }, 1000);
  };

  const buyUpgrade = (upgradeId: string) => {
    const upgrade = upgrades.find((u) => u.id === upgradeId);
    if (!upgrade) return;
    if (upgrade.count >= upgrade.maxLevel) return;

    const currentCost = Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.count));
    
    if (milliliters >= currentCost) {
      setMilliliters((prev) => prev - currentCost);
      setUpgrades((prev) =>
        prev.map((u) => (u.id === upgradeId ? { ...u, count: u.count + 1 } : u))
      );
    }
  };

  // --- Render Helpers ---

  const getCost = (u: Upgrade) => Math.floor(u.baseCost * Math.pow(u.costMultiplier, u.count));

  // Calculate best value upgrade
  const bestValueId = upgrades.reduce((bestId, u) => {
    if (u.count >= u.maxLevel) return bestId;
    const cost = getCost(u);
    const power = u.basePower;
    const efficiency = cost / power;
    
    if (!bestId) return u.id;
    
    const bestU = upgrades.find(up => up.id === bestId)!;
    const bestCost = getCost(bestU);
    const bestPower = bestU.basePower;
    const bestEfficiency = bestCost / bestPower;

    return efficiency < bestEfficiency ? u.id : bestId;
  }, '' as string);

  // Mobile Tab State
  const [activeTab, setActiveTab] = useState<'cafe' | 'shop'>('cafe');

  return (
    <div className="h-[100dvh] bg-[#F3F4F6] text-[#181C62] font-sans selection:bg-[#181C62] selection:text-white overflow-hidden flex flex-col">
      
      {/* --- Global Header (Sticky) --- */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 shadow-sm z-50 shrink-0 flex justify-between items-center h-auto min-h-[80px]">
         <div className="flex items-center gap-3">
            {!logoError ? (
              <img 
                src="/logo.png" 
                alt="Zucchi Cafés Especiais" 
                className="h-12 md:h-16 w-auto object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-bold italic text-[#181C62] leading-none" style={{ fontFamily: 'cursive' }}>Zucchi</span>
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#181C62]">Cafés Especiais</span>
              </div>
            )}
         </div>

         <div className="text-right">
            <div className="text-2xl md:text-4xl font-bold leading-none text-[#181C62]">
              {Math.floor(milliliters).toLocaleString()} <span className="text-sm text-gray-500 font-normal">ml</span>
            </div>
            <div className="flex gap-3 text-[10px] md:text-xs font-mono text-gray-500 mt-1 justify-end">
               <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> {clickPower}/click</span>
               <span className="flex items-center gap-1"><Filter className="w-3 h-3" /> {autoProduction.toFixed(1)}/s</span>
            </div>
         </div>
      </div>

      {/* --- Main Content Area --- */}
      <div className="flex-1 overflow-hidden flex flex-col md:flex-row relative">
        
        {/* Left Panel: The Café (Clicker) */}
        <div className={`
          flex-1 flex-col items-center justify-center p-6 bg-[#F8F9FA] relative overflow-hidden
          ${activeTab === 'cafe' ? 'flex' : 'hidden md:flex'}
        `}>
          
          {/* Decorative Background Elements */}
          <div className="absolute inset-0 opacity-5 pointer-events-none overflow-hidden">
             <Coffee className="absolute top-10 left-10 w-32 h-32" />
             <Coffee className="absolute bottom-20 right-10 w-48 h-48 rotate-12" />
          </div>

          <div className="relative z-10 flex flex-col items-center w-full max-w-md">
            <div className="mb-8 text-center w-full">
               <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Nível {level}</h2>
               <div className="bg-white px-6 py-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 w-full max-w-xs mx-auto">
                 
                 {/* Cup Progress */}
                 <div className="relative shrink-0">
                    <div className="w-12 h-10 border-2 border-[#181C62] border-t-0 rounded-b-xl relative overflow-hidden bg-gray-50">
                      <div 
                        className="absolute bottom-0 left-0 w-full bg-[#6F4E37] transition-all duration-500"
                        style={{ height: `${progressPercent}%` }}
                      />
                      {/* Shine effect on glass */}
                      <div className="absolute top-0 right-1 w-1 h-full bg-white/30 rounded-full" />
                    </div>
                    {/* Handle */}
                    <div className="absolute top-1 -right-3 w-3 h-5 border-2 border-[#181C62] border-l-0 rounded-r-md" />
                 </div>

                 <div className="flex-1 text-left">
                   <span className="font-bold text-[#181C62] text-base leading-tight block">{title}</span>
                   <div className="text-[10px] text-gray-400 font-mono mt-1">
                      {Math.floor(lifetimeMilliliters).toLocaleString()} / {Math.floor(nextLevelXP).toLocaleString()} XP
                   </div>
                 </div>
               </div>
            </div>

            {/* The Big Button */}
            <div className="relative group">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleMainClick}
                className="relative z-10 w-64 h-64 md:w-80 md:h-80 rounded-full bg-[#181C62] border-[12px] border-white shadow-2xl flex items-center justify-center group-hover:bg-[#1E2480] transition-colors duration-300 cursor-pointer outline-none active:scale-95 touch-manipulation"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                <div className="absolute inset-0 rounded-full border-4 border-white/10" />
                <Coffee className="w-32 h-32 md:w-40 md:h-40 text-white drop-shadow-lg" strokeWidth={1.5} />
              </motion.button>

              {/* Click Effects */}
              <AnimatePresence>
                {clickEffect.map((effect) => (
                  <motion.div
                    key={effect.id}
                    initial={{ opacity: 1, y: effect.y - 40, x: effect.x }}
                    animate={{ opacity: 0, y: effect.y - 150 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="absolute pointer-events-none text-3xl font-bold text-[#181C62] z-20 drop-shadow-sm"
                    style={{ left: 0, top: 0 }} 
                  >
                    +{effect.val}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <p className="mt-12 text-gray-400 text-sm italic max-w-xs text-center">
              "O segredo de um grande dia é um café excelente."
            </p>
          </div>
        </div>

        {/* Right Panel: The Shop */}
        <div className={`
          flex-1 md:max-w-[500px] bg-white flex-col border-l border-gray-200 shadow-xl z-20 h-full
          ${activeTab === 'shop' ? 'flex' : 'hidden md:flex'}
        `}>
          <div className="p-5 border-b border-gray-100 bg-gray-50 flex justify-between items-center shrink-0">
            <div>
              <h2 className="text-xl font-bold text-[#181C62] flex items-center gap-2">
                <Award className="w-5 h-5" />
                Menu de Evolução
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">Invista seus lucros para crescer</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-gray-50/50 overscroll-contain">
            {upgrades.map((upgrade) => {
              const isMaxed = upgrade.count >= upgrade.maxLevel;
              const cost = getCost(upgrade);
              const canAfford = milliliters >= cost && !isMaxed;
              const isBestValue = bestValueId === upgrade.id && !isMaxed && canAfford;

              return (
                <button
                  key={upgrade.id}
                  onClick={() => buyUpgrade(upgrade.id)}
                  disabled={!canAfford && !isMaxed}
                  className={`w-full relative flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left group touch-manipulation
                    ${isMaxed 
                      ? 'bg-[#181C62] border-[#181C62] text-white shadow-md' 
                      : canAfford 
                        ? 'bg-white border-gray-200 hover:border-[#181C62] hover:shadow-lg active:scale-[0.99]' 
                        : 'bg-gray-100 border-gray-200 opacity-70 grayscale-[0.5]'
                    }
                  `}
                >
                  {isBestValue && (
                    <div className="absolute -top-2 -right-2 bg-[#C19A6B] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm animate-bounce z-10">
                      MELHOR OPÇÃO
                    </div>
                  )}

                  {/* Icon Box */}
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 shadow-sm
                    ${isMaxed ? 'bg-white/20 text-white' : 'bg-[#F3F4F6] text-[#181C62]'}
                  `}>
                    {upgrade.icon}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <h3 className="font-bold text-sm md:text-base truncate pr-2">{upgrade.name}</h3>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded
                        ${isMaxed ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-600'}
                      `}>
                        Lvl {upgrade.count}/{upgrade.maxLevel}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-end">
                      <div className="text-xs opacity-80">
                         <span className={`font-mono ${isMaxed ? 'text-green-300' : 'text-green-600'} font-bold`}>
                           +{upgrade.basePower} {upgrade.type === 'click' ? 'ml/click' : 'ml/s'}
                         </span>
                      </div>
                      
                      {/* Price Button Look */}
                      <div className={`px-3 py-1 rounded-md text-xs font-bold font-mono transition-colors
                        ${isMaxed 
                          ? 'bg-white/20 text-white' 
                          : canAfford 
                            ? 'bg-[#181C62] text-white group-hover:bg-[#2a3085]' 
                            : 'bg-gray-300 text-gray-500'
                        }
                      `}>
                        {isMaxed ? 'MAX' : `${cost.toLocaleString()} ml`}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-1 bg-black/10 rounded-full overflow-hidden mt-2.5">
                      <div 
                        className={`h-full transition-all duration-300 ${isMaxed ? 'bg-green-400' : 'bg-[#C19A6B]'}`}
                        style={{ width: `${(upgrade.count / upgrade.maxLevel) * 100}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
            <div className="h-24 md:h-0 w-full" /> {/* Increased spacer for mobile bottom nav */}
          </div>
        </div>
      </div>

      {/* --- Mobile Bottom Navigation --- */}
      <div className="md:hidden bg-white border-t border-gray-200 flex justify-around items-center h-16 shrink-0 z-50 pb-[env(safe-area-inset-bottom)]">
        <button 
          onClick={() => setActiveTab('cafe')}
          className={`flex flex-col items-center gap-1 p-2 w-full transition-colors active:bg-gray-50 ${activeTab === 'cafe' ? 'text-[#181C62]' : 'text-gray-400'}`}
        >
          <Coffee className={`w-6 h-6 ${activeTab === 'cafe' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold uppercase tracking-wider">Café</span>
        </button>
        <button 
          onClick={() => setActiveTab('shop')}
          className={`flex flex-col items-center gap-1 p-2 w-full transition-colors active:bg-gray-50 ${activeTab === 'shop' ? 'text-[#181C62]' : 'text-gray-400'}`}
        >
          <div className="relative">
            <Store className={`w-6 h-6 ${activeTab === 'shop' ? 'fill-current' : ''}`} />
            {/* Notification dot if can afford something? (Optional enhancement) */}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider">Loja</span>
        </button>
      </div>

    </div>
  );
}

