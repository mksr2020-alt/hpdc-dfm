import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Info, DollarSign } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

export function CastingYieldWidget() {
  const [partWeight, setPartWeight] = useState(0.5); // kg
  const [cavities, setCavities] = useState(2);
  const [runnerWeight, setRunnerWeight] = useState(0.8); // kg
  const [overflowWeight, setOverflowWeight] = useState(0.4); // kg

  const metalCostPerKg = 4.50; // Arbitrary cost for aluminum alloy per kg

  const totalPartWeight = partWeight * cavities;
  const totalShotWeight = totalPartWeight + runnerWeight + overflowWeight;
  const scrapWeight = runnerWeight + overflowWeight;

  const yieldPct = (totalPartWeight / totalShotWeight) * 100;
  
  // Remelting energy cost (hidden factory cost of poor yield)
  // Approx 1.5 kWh/kg to remelt, let's say $0.15 / kWh
  const remeltCostPerShot = scrapWeight * 1.5 * 0.15;
  const remeltCostPer100k = remeltCostPerShot * 100000;

  // Circle chart values (SVG stroke-dasharray)
  const circumference = 2 * Math.PI * 80;
  const partDash = (totalPartWeight / totalShotWeight) * circumference;
  const runnerDash = (runnerWeight / totalShotWeight) * circumference;
  const overflowDash = (overflowWeight / totalShotWeight) * circumference;

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Casting Yield & Material Efficiency</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="flex gap-2 mb-6">
            {[1, 2, 4, 8].map(num => (
               <button 
                 key={num}
                 onClick={() => setCavities(num)} 
                 className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${cavities === num ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}
               >
                 {num} Cavity
               </button>
            ))}
          </div>

          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Part Weight (Single)</span>
                <span className="font-mono text-[#F27D26] text-xs">{partWeight.toFixed(2)} kg</span>
              </label>
              <input type="range" min="0.05" max="5.0" step="0.05" value={partWeight} onChange={(e) => setPartWeight(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Biscuit & Runner Weight</span>
                <span className="font-mono text-[#F27D26] text-xs">{runnerWeight.toFixed(2)} kg</span>
              </label>
              <input type="range" min="0.1" max="5.0" step="0.1" value={runnerWeight} onChange={(e) => setRunnerWeight(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>
            
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Overflows & Vents Weight</span>
                <span className="font-mono text-[#F27D26] text-xs">{overflowWeight.toFixed(2)} kg</span>
              </label>
              <input type="range" min="0.0" max="3.0" step="0.1" value={overflowWeight} onChange={(e) => setOverflowWeight(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8">
            <div className="bg-[#16191E] border border-[#2D3139] p-4 text-center">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Casting Yield</div>
              <div className={`font-mono text-3xl ${yieldPct > 60 ? 'text-[#44FF44]' : yieldPct > 45 ? 'text-[#F27D26]' : 'text-[#FF4444]'}`}>{yieldPct.toFixed(1)} <span className="text-sm text-[#8E9299]">%</span></div>
            </div>
            <div className="bg-[#0F1115] border border-[#2D3139] p-4 text-center flex flex-col justify-center">
              <div className="text-[10px] text-[#FF4444] uppercase tracking-widest mb-1 flex justify-center items-center gap-1"><DollarSign className="w-3 h-3" /> Remelt Cost (100k)</div>
              <div className="font-mono text-xl text-[#E0E0E0]">${(remeltCostPer100k).toLocaleString(undefined, {maximumFractionDigits:0})}</div>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col border-l border-[#2D3139] pl-8">
           <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Shot Weight Distribution</div>
           
           <div className="relative w-full h-64 border border-[#2D3139] bg-[#0F1115] flex flex-col items-center justify-center">
             
             {/* SVG Donut Chart */}
             <svg width="200" height="200" viewBox="-100 -100 200 200" className="transform -rotate-90">
               {/* Background Track */}
               <circle cx="0" cy="0" r="80" fill="none" stroke="#2D3139" strokeWidth="24" />
               
               {/* Part Segment (Green) */}
               <motion.circle 
                 cx="0" cy="0" r="80" fill="none" stroke="#44FF44" strokeWidth="24"
                 strokeDasharray={`${partDash} ${circumference}`}
                 strokeDashoffset="0"
                 transition={{ type: 'spring', stiffness: 50 }}
               />
               
               {/* Runner Segment (Orange) */}
               <motion.circle 
                 cx="0" cy="0" r="80" fill="none" stroke="#F27D26" strokeWidth="24"
                 strokeDasharray={`${runnerDash} ${circumference}`}
                 strokeDashoffset={-partDash}
                 transition={{ type: 'spring', stiffness: 50 }}
               />

               {/* Overflow Segment (Red) */}
               <motion.circle 
                 cx="0" cy="0" r="80" fill="none" stroke="#FF4444" strokeWidth="24"
                 strokeDasharray={`${overflowDash} ${circumference}`}
                 strokeDashoffset={-(partDash + runnerDash)}
                 transition={{ type: 'spring', stiffness: 50 }}
               />
             </svg>

             {/* Center Text */}
             <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <span className="text-[10px] text-gray-500 uppercase tracking-widest">Total Shot</span>
               <span className="font-mono text-2xl text-[#E0E0E0]">{totalShotWeight.toFixed(2)}<span className="text-sm text-[#8E9299]">kg</span></span>
             </div>
           </div>

           <div className="mt-4 grid grid-cols-3 gap-2">
             <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#44FF44]" /><span className="text-[9px] text-gray-400 font-mono">PART</span></div>
             <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#F27D26]" /><span className="text-[9px] text-gray-400 font-mono">RUNNER</span></div>
             <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#FF4444]" /><span className="text-[9px] text-gray-400 font-mono">OVERFLOW</span></div>
           </div>

           <div className="mt-4 p-3 bg-[#16191E] border border-[#2D3139] flex gap-3 text-sm text-[#8E9299]">
             <Info className="w-4 h-4 text-[#F27D26] shrink-0 mt-0.5" />
             <p>A yield below 50% means you are casting more scrap than sellable product. This significantly increases energy costs, melt loss, and wear on the machine.</p>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Casting Yield" howToUse="Input the part weight, runner system weight, and biscuit weight. Adjust the number of cavities." interpretation="Casting yield is the ratio of the part weight to the total shot weight. Higher yield means less remelt and better energy efficiency. Aim for >60% yield for optimal cost-effectiveness." />
    </div>
  );
}
