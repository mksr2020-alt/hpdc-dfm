import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type AlloyType = 'Aluminum' | 'Magnesium' | 'Zinc';

export function ClampingForceWidget() {
  const [alloy, setAlloy] = useState<AlloyType>('Aluminum');
  const [projectedArea, setProjectedArea] = useState(400); // cm2
  const [safetyFactor, setSafetyFactor] = useState(1.2);

  // Typical Specific Injection Pressures (bar)
  const pressures = {
    'Aluminum': { default: 800, range: [400, 1200] },
    'Magnesium': { default: 600, range: [300, 1000] },
    'Zinc': { default: 250, range: [150, 400] }
  };
  
  const [injectionPressure, setInjectionPressure] = useState(pressures['Aluminum'].default);

  // Update pressure when alloy changes
  const handleAlloyChange = (newAlloy: AlloyType) => {
    setAlloy(newAlloy);
    setInjectionPressure(pressures[newAlloy].default);
  };

  // Force (kN) = Area (cm2) * Pressure (bar) / 10
  // Tonnage (t) = Force (kN) / 9.81 (or roughly / 10)
  const theoreticalForceKN = (projectedArea * injectionPressure) / 10;
  const recommendedTonnage = (theoreticalForceKN / 9.81) * safetyFactor;

  const machineSizes = [250, 400, 600, 800, 1000, 1200, 1600, 2000, 2500, 3200, 4000];
  const selectedMachine = machineSizes.find(size => size >= recommendedTonnage) || 4000;
  
  const machineUtilization = (recommendedTonnage / selectedMachine) * 100;

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Clamping Force & Tonnage Calculator</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="flex gap-2 mb-6">
            <button onClick={() => handleAlloyChange('Aluminum')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${alloy === 'Aluminum' ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Aluminum</button>
            <button onClick={() => handleAlloyChange('Magnesium')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${alloy === 'Magnesium' ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Magnesium</button>
            <button onClick={() => handleAlloyChange('Zinc')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${alloy === 'Zinc' ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Zinc</button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Total Projected Area</span>
                <span className="font-mono text-[#F27D26] text-xs">{projectedArea} cm²</span>
              </label>
              <input
                type="range" min="50" max="2500" step="10" value={projectedArea}
                onChange={(e) => setProjectedArea(parseInt(e.target.value))}
                className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
              />
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Specific Injection Pressure</span>
                <span className="font-mono text-[#F27D26] text-xs">{injectionPressure} bar</span>
              </label>
              <input
                type="range" min={pressures[alloy].range[0]} max={pressures[alloy].range[1]} step="10" value={injectionPressure}
                onChange={(e) => setInjectionPressure(parseInt(e.target.value))}
                className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
              />
              <div className="flex justify-between text-[8px] text-gray-500 mt-1 font-mono">
                <span>{pressures[alloy].range[0]} bar (Thick Wall)</span>
                <span>{pressures[alloy].range[1]} bar (Thin Wall)</span>
              </div>
            </div>
            
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Safety Factor (Flash Prevention)</span>
                <span className="font-mono text-[#F27D26] text-xs">{safetyFactor.toFixed(1)}x</span>
              </label>
              <input
                type="range" min="1.0" max="1.5" step="0.1" value={safetyFactor}
                onChange={(e) => setSafetyFactor(parseFloat(e.target.value))}
                className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="p-4 bg-[#16191E] border border-[#2D3139] text-center">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Separation Force</div>
              <div className="font-mono text-xl text-[#FF4444]">{Math.ceil(theoreticalForceKN)} <span className="text-xs text-[#8E9299]">kN</span></div>
            </div>
            <div className="p-4 bg-[#16191E] border border-[#2D3139] text-center">
              <div className="text-[10px] text-[#F27D26] uppercase tracking-widest mb-1">Required Machine</div>
              <div className="font-mono text-xl text-[#E0E0E0]">{selectedMachine} <span className="text-xs text-[#8E9299]">t</span></div>
            </div>
          </div>
          
          <div className="mt-4 p-3 border border-[#2D3139] bg-[#0F1115]">
             <div className="flex justify-between text-[9px] uppercase tracking-widest text-gray-500 mb-2">
               <span>Machine Utilization</span>
               <span className={machineUtilization > 95 ? 'text-[#FF4444]' : 'text-[#44FF44]'}>{machineUtilization.toFixed(1)}%</span>
             </div>
             <div className="w-full h-2 bg-[#2D3139]">
               <div className={`h-full ${machineUtilization > 95 ? 'bg-[#FF4444]' : 'bg-[#44FF44]'}`} style={{ width: `${Math.min(machineUtilization, 100)}%` }} />
             </div>
             {machineUtilization > 95 && <p className="text-[9px] text-[#FF4444] mt-2 font-bold uppercase tracking-widest">Warning: Operating near maximum machine capacity. High risk of flashing.</p>}
          </div>
        </div>

        <div className="flex flex-col border-l border-[#2D3139] pl-8">
          <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Die Separation Force Simulation</div>
          
          <div className="relative w-full h-56 bg-[#16191E] border border-[#2D3139] flex flex-col justify-center overflow-hidden">
             
             {/* Machine Frame */}
             <div className="absolute top-8 left-0 right-0 h-3 bg-gradient-to-b from-[#4A5568] to-[#2D3139]" />
             <div className="absolute bottom-8 left-0 right-0 h-3 bg-gradient-to-b from-[#4A5568] to-[#2D3139]" />
             
             {/* Fixed Platen */}
             <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-[#2D3139] to-[#3D4149] border-r border-[#16191E]" />
             
             {/* Moving Platen - visualizes clamping pressure */}
             <motion.div 
               className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[#2D3139] to-[#3D4149] border-l border-[#16191E] flex items-center"
               animate={{ x: [2, -2, 2] }}
               transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
             >
               {/* Toggle mechanism abstract representation */}
               <div className="absolute -left-12 w-12 h-1 bg-[#8E9299] origin-right -rotate-12" />
               <div className="absolute -left-12 w-12 h-1 bg-[#8E9299] origin-right rotate-12" />
             </motion.div>
             
             {/* Die Halves */}
             <div className="absolute left-12 right-16 top-12 bottom-12 flex justify-center items-center">
               {/* Fixed Die */}
               <div className="w-1/2 h-full bg-[#0F1115] border-r-2 border-[#F27D26] relative">
                  {/* Metal filling cavity */}
                  <motion.div 
                    className="absolute right-0 top-1/4 bottom-1/4 bg-[#F27D26] blur-sm opacity-60"
                    style={{ width: `${(injectionPressure / 1200) * 100}%` }}
                    animate={{ opacity: [0.4, 0.8, 0.4] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  />
               </div>
               
               {/* Moving Die */}
               <motion.div 
                 className="w-1/2 h-full bg-[#0F1115] border-l-2 border-[#F27D26]"
                 animate={{ x: [0, Math.max(0.5, (machineUtilization/100) * 4), 0] }}
                 transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
               />
               
               {/* Separation Force Vectors */}
               <motion.div 
                 className="absolute top-1/2 -translate-y-1/2 text-center text-[#FF4444] font-bold text-xs whitespace-nowrap"
                 animate={{ scale: [1, 1 + (machineUtilization/200), 1] }}
                 transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
               >
                 ← P = {(theoreticalForceKN/1000).toFixed(1)} MN →
               </motion.div>
             </div>
             
          </div>
          
          <div className="mt-4 p-3 bg-[#16191E] border border-[#2D3139] flex gap-3 text-sm text-[#8E9299]">
             <Info className="w-4 h-4 text-[#F27D26] shrink-0 mt-0.5" />
             <p>Clamping force must exceed the separation force generated by the injection pressure acting on the projected area. If separation occurs, the die "blows open", causing massive flash.</p>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Clamping Force" howToUse="Input the projected area of the part and runner system. Select the material and casting pressure." interpretation="The required clamping force must exceed the separation force generated by the injection pressure over the projected area. Inadequate clamping force results in die flashing and dimensional inaccuracies." />
    </div>
  );
}
