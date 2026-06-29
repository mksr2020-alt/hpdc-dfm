import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type AlloyType = 'Aluminium (A380)' | 'Magnesium (AZ91D)' | 'Zinc (Zamak 3)';
type DesignType = 'solid' | 'cored' | 'topology';

export function WeightSavingWidget() {
  const [alloy, setAlloy] = useState<AlloyType>('Aluminium (A380)');
  const [design, setDesign] = useState<DesignType>('cored');
  
  const [length, setLength] = useState(100);
  const [width, setWidth] = useState(100);
  const [height, setHeight] = useState(20);

  // Densities in g/cm3
  const densities = {
    'Aluminium (A380)': 2.76,
    'Magnesium (AZ91D)': 1.81,
    'Zinc (Zamak 3)': 6.60,
  };

  const density = densities[alloy];

  // Base volume in cm3
  const baseVolume = (length * width * height) / 1000; 
  
  let volume = baseVolume;
  let toolCost = 1.0;
  
  if (design === 'cored') {
    volume = baseVolume * 0.6; // 40% volume reduction
    toolCost = 1.2;
  } else if (design === 'topology') {
    volume = baseVolume * 0.45; // 55% volume reduction
    toolCost = 1.5;
  }

  const weight = (volume * density) / 1000; // in kg
  
  // Baseline is solid aluminum
  const baselineWeight = (baseVolume * densities['Aluminium (A380)']) / 1000;
  const savingKg = baselineWeight - weight;
  const savingPct = (savingKg / baselineWeight) * 100;
  
  // CO2 footprint (Scope 3 - Material extraction, rough estimates kg CO2 / kg material)
  const co2Factors = {
    'Aluminium (A380)': 8.5,
    'Magnesium (AZ91D)': 14.0, // Mg is energy intensive to extract
    'Zinc (Zamak 3)': 3.0,
  };
  
  const co2Footprint = weight * co2Factors[alloy];
  const baselineCo2 = baselineWeight * co2Factors['Aluminium (A380)'];
  const co2Reduction = baselineCo2 - co2Footprint;

  const getStatusColor = () => {
    if (savingPct < 0) return 'text-[#FF4444]';
    if (savingPct > 30) return 'text-[#44FF44]';
    return 'text-[#F27D26]';
  };

  const getMessage = () => {
    if (alloy === 'Zinc (Zamak 3)') return 'Zinc is very heavy. While it casts beautifully and has a low CO2 per kg, the final part weight is significantly higher than Aluminum or Magnesium.';
    if (alloy === 'Magnesium (AZ91D)') return 'Magnesium is ultra-lightweight. Even solid Mg is lighter than cored Aluminum, but material CO2 footprint per kg is higher.';
    if (design === 'topology') return 'Topology optimization maximizes strength-to-weight ratio. Provides ultimate weight savings but increases tooling cost and complexity significantly.';
    if (design === 'cored') return 'Standard rib-and-web coring. The most cost-effective way to reduce weight and avoid shrinkage defects in die casting.';
    return 'Solid block design. High weight, high material cost, and massive risk of shrinkage porosity in the center. Avoid.';
  };

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Weight & CO2 Optimization</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="flex flex-wrap gap-2 mb-6">
            {(Object.keys(densities) as AlloyType[]).map(a => (
              <button
                key={a}
                onClick={() => setAlloy(a)}
                className={`flex-1 min-w-[100px] py-1.5 text-[9px] uppercase font-bold tracking-widest border transition-colors ${alloy === a ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}
              >
                {a.split(' ')[0]}
              </button>
            ))}
          </div>

          <div className="flex gap-2 mb-6">
            <button onClick={() => setDesign('solid')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${design === 'solid' ? 'bg-[#3D4149] text-white border-[#8E9299]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Solid Block</button>
            <button onClick={() => setDesign('cored')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${design === 'cored' ? 'bg-[#3D4149] text-white border-[#8E9299]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Standard Core</button>
            <button onClick={() => setDesign('topology')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${design === 'topology' ? 'bg-[#3D4149] text-white border-[#8E9299]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Topology Opt.</button>
          </div>

          <div className="space-y-4 mb-6">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="flex justify-between text-[9px] uppercase font-bold text-gray-500 mb-1">
                  <span>Length</span>
                  <span className="font-mono text-[#F27D26]">{length}mm</span>
                </label>
                <input type="range" min="50" max="500" step="10" value={length} onChange={(e) => setLength(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                <div className="flex justify-between text-[8px] text-gray-500 mt-2 font-mono"><span>50</span><span>500</span></div>
              </div>
              <div>
                <label className="flex justify-between text-[9px] uppercase font-bold text-gray-500 mb-1">
                  <span>Width</span>
                  <span className="font-mono text-[#F27D26]">{width}mm</span>
                </label>
                <input type="range" min="50" max="500" step="10" value={width} onChange={(e) => setWidth(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                <div className="flex justify-between text-[8px] text-gray-500 mt-2 font-mono"><span>50</span><span>500</span></div>
              </div>
              <div>
                <label className="flex justify-between text-[9px] uppercase font-bold text-gray-500 mb-1">
                  <span>Height</span>
                  <span className="font-mono text-[#F27D26]">{height}mm</span>
                </label>
                <input type="range" min="10" max="100" step="5" value={height} onChange={(e) => setHeight(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                <div className="flex justify-between text-[8px] text-gray-500 mt-2 font-mono"><span>10</span><span>100</span></div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-[#16191E] border border-[#2D3139] p-3">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Part Weight</div>
              <div className="font-mono text-xl text-[#E0E0E0]">{weight.toFixed(2)} kg</div>
              <div className={`text-[10px] mt-1 ${savingPct >= 0 ? 'text-[#44FF44]' : 'text-[#FF4444]'}`}>
                {savingPct >= 0 ? '-' : '+'}{Math.abs(savingPct).toFixed(1)}% vs Solid Al
              </div>
            </div>
            
            <div className="bg-[#16191E] border border-[#2D3139] p-3">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">CO2e Footprint</div>
              <div className="font-mono text-xl text-[#F27D26]">{co2Footprint.toFixed(1)} kg</div>
              <div className={`text-[10px] mt-1 ${co2Reduction >= 0 ? 'text-[#44FF44]' : 'text-[#FF4444]'}`}>
                {co2Reduction >= 0 ? '-' : '+'}{Math.abs(co2Reduction).toFixed(1)} kg vs Solid Al
              </div>
            </div>
          </div>

          <div className="mt-4 p-4 bg-[#16191E] border border-[#2D3139]">
            <div className={`flex items-start gap-3 ${getStatusColor()}`}>
              {savingPct > 0 ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
              <p className="text-sm font-medium leading-relaxed text-[#8E9299]">{getMessage()}</p>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col items-center justify-center border-l border-[#2D3139] pl-8">
           <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Structural Profile</div>
           <div className="relative w-full h-64 bg-[#0F1115] border border-[#2D3139] flex items-center justify-center overflow-hidden">
             
             {/* Weight Scale Animation */}
             <div className="absolute top-4 right-4 flex flex-col items-end opacity-50">
               <div className="text-[8px] font-mono text-gray-500 uppercase">Mass</div>
               <motion.div 
                 className="w-1 bg-[#F27D26]" 
                 animate={{ height: Math.min(weight * 5, 200) }} 
                 transition={{ type: 'spring', stiffness: 100 }}
               />
             </div>

             <svg width="200" height="200" viewBox="0 0 100 100">
               <defs>
                 <linearGradient id="al" x1="0" y1="0" x2="1" y2="1">
                   <stop offset="0%" stopColor="#8E9299" />
                   <stop offset="100%" stopColor="#4A5568" />
                 </linearGradient>
                 <linearGradient id="mg" x1="0" y1="0" x2="1" y2="1">
                   <stop offset="0%" stopColor="#A0AEC0" />
                   <stop offset="100%" stopColor="#718096" />
                 </linearGradient>
                 <linearGradient id="zn" x1="0" y1="0" x2="1" y2="1">
                   <stop offset="0%" stopColor="#CBD5E0" />
                   <stop offset="100%" stopColor="#A0AEC0" />
                 </linearGradient>
                 <filter id="shadow">
                   <feDropShadow dx="2" dy="2" stdDeviation="3" floodColor="#000" floodOpacity="0.5"/>
                 </filter>
               </defs>

               <motion.g 
                 initial={false}
                 animate={{ scale: alloy === 'Magnesium (AZ91D)' ? 1.05 : alloy === 'Zinc (Zamak 3)' ? 0.95 : 1 }}
                 transition={{ type: 'spring', stiffness: 200 }}
               >
                 {design === 'solid' && (
                   <rect x="10" y="10" width="80" height="80" rx="4" fill={`url(#${alloy.substring(0, 2).toLowerCase()})`} filter="url(#shadow)" />
                 )}
                 
                 {design === 'cored' && (
                   <path d="M 10 10 L 90 10 L 90 90 L 10 90 Z M 20 20 L 20 40 L 40 40 L 40 20 Z M 60 20 L 60 40 L 80 40 L 80 20 Z M 20 60 L 20 80 L 40 80 L 40 60 Z M 60 60 L 60 80 L 80 80 L 80 60 Z M 45 45 L 45 55 L 55 55 L 55 45 Z" fill={`url(#${alloy.substring(0, 2).toLowerCase()})`} filter="url(#shadow)" fillRule="evenodd" />
                 )}

                 {design === 'topology' && (
                   <path d="M 10 10 L 90 10 C 90 30, 70 50, 90 90 L 10 90 C 30 70, 30 30, 10 10 Z M 50 25 C 60 40, 60 60, 50 75 C 40 60, 40 40, 50 25 Z M 20 20 C 35 30, 35 70, 20 80 C 25 65, 25 35, 20 20 Z M 80 20 C 75 35, 75 65, 80 80 C 65 70, 65 30, 80 20 Z" fill={`url(#${alloy.substring(0, 2).toLowerCase()})`} filter="url(#shadow)" fillRule="evenodd" />
                 )}
               </motion.g>
             </svg>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Weight Saving" howToUse="Implement pockets, ribs, and thinner walls to observe the cumulative weight reduction." interpretation="Removing excess material through smart design directly lowers material costs and cycle times, making the part significantly more competitive." />
    </div>
  );
}
