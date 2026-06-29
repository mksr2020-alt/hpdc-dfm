import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type AlloyType = 'Aluminum' | 'Magnesium' | 'Zinc';

export function GateDesignWidget() {
  const [alloy, setAlloy] = useState<AlloyType>('Aluminum');
  const [partVolume, setPartVolume] = useState(500); // cm3
  const [fillTime, setFillTime] = useState(30); // ms
  const [gateVelocity, setGateVelocity] = useState(40); // m/s

  // Recommended Gate Velocities
  const recommendations = {
    'Aluminum': { min: 25, max: 55, optimal: 40 },
    'Magnesium': { min: 35, max: 80, optimal: 55 },
    'Zinc': { min: 30, max: 60, optimal: 45 }
  };

  const rec = recommendations[alloy];

  // Gate Area (cm2) = Volume (cm3) / (Fill Time (s) * Gate Velocity (cm/s))
  const gateArea = partVolume / ((fillTime / 1000) * (gateVelocity * 100));
  // Gate thickness is usually 1-3mm, calculate estimated width assuming 2mm thickness
  const gateThickness = 0.2; // cm (2mm)
  const gateWidth = gateArea / gateThickness;

  const getStatus = () => {
    if (gateVelocity > rec.max || gateVelocity < rec.min) return 'danger';
    if (Math.abs(gateVelocity - rec.optimal) > 10) return 'warning';
    return 'optimal';
  };

  const status = getStatus();

  const getStatusColor = () => {
    if (status === 'danger') return 'text-[#FF4444]';
    if (status === 'warning') return 'text-[#F27D26]';
    return 'text-[#44FF44]';
  };

  const getMessage = () => {
    if (gateVelocity > rec.max) return `Danger: Velocity exceeds ${rec.max} m/s. Severe risk of die soldering, steel erosion, and gate blush defects for ${alloy}.`;
    if (gateVelocity < rec.min) return `Danger: Velocity below ${rec.min} m/s. High risk of premature freezing, cold shuts, and poor surface finish.`;
    if (status === 'warning') return `Sub-optimal velocity. While acceptable, ${rec.optimal} m/s is typically best for ${alloy} to balance tool life and part quality.`;
    return `Optimal gate velocity for ${alloy}. Balances atomized flow with minimal die wear.`;
  };

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Gate Design & Velocity</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="flex gap-2 mb-6">
            <button onClick={() => setAlloy('Aluminum')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${alloy === 'Aluminum' ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Aluminum</button>
            <button onClick={() => setAlloy('Magnesium')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${alloy === 'Magnesium' ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Magnesium</button>
            <button onClick={() => setAlloy('Zinc')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${alloy === 'Zinc' ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Zinc</button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Part Volume</span>
                <span className="font-mono text-[#F27D26] text-xs">{partVolume} cm³</span>
              </label>
              <input type="range" min="50" max="2000" step="10" value={partVolume} onChange={(e) => setPartVolume(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Target Fill Time</span>
                <span className="font-mono text-[#F27D26] text-xs">{fillTime} ms</span>
              </label>
              <input type="range" min="10" max="100" step="1" value={fillTime} onChange={(e) => setFillTime(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Gate Velocity (vg)</span>
                <span className="font-mono text-[#F27D26] text-xs">{gateVelocity} m/s</span>
              </label>
              <input type="range" min="10" max="100" step="1" value={gateVelocity} onChange={(e) => setGateVelocity(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              <div className="relative w-full h-2 mt-2">
                <div className="absolute top-0 h-1 bg-[#FF4444] rounded-l" style={{ left: 0, right: `${100 - (rec.min/100)*100}%` }} />
                <div className="absolute top-0 h-1 bg-[#44FF44]" style={{ left: `${(rec.min/100)*100}%`, right: `${100 - (rec.max/100)*100}%` }} />
                <div className="absolute top-0 h-1 bg-[#FF4444] rounded-r" style={{ left: `${(rec.max/100)*100}%`, right: 0 }} />
                <div className="absolute top-1 text-[8px] text-gray-500 font-mono" style={{ left: `${(rec.min/100)*100}%`, transform: 'translateX(-50%)' }}>{rec.min}</div>
                <div className="absolute top-1 text-[8px] text-gray-500 font-mono" style={{ left: `${(rec.max/100)*100}%`, transform: 'translateX(-50%)' }}>{rec.max}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8">
            <div className="bg-[#16191E] border border-[#2D3139] p-3">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Required Gate Area</div>
              <div className="font-mono text-xl text-[#E0E0E0]">{gateArea.toFixed(2)} <span className="text-xs text-[#8E9299]">cm²</span></div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Est. Width (2mm thick)</div>
              <div className="font-mono text-xl text-[#E0E0E0]">{(gateWidth * 10).toFixed(1)} <span className="text-xs text-[#8E9299]">mm</span></div>
            </div>
          </div>

          <div className="mt-4 p-4 bg-[#16191E] border border-[#2D3139]">
            <div className={`flex items-start gap-3 ${getStatusColor()}`}>
              {status === 'optimal' ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
              <p className="text-sm font-medium leading-relaxed text-[#8E9299]">{getMessage()}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border-l border-[#2D3139] pl-8">
          <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Cavity Flow Simulation</div>
          
          <div className="relative w-full h-64 bg-[#0F1115] border border-[#2D3139] flex flex-col items-center justify-center overflow-hidden">
             
             <svg width="240" height="200" viewBox="0 0 240 200">
               {/* Runner */}
               <path d="M 0 80 L 60 80 L 60 120 L 0 120 Z" fill="#2D3139" />
               <text x="5" y="105" fill="#8E9299" fontSize="10" fontFamily="monospace">RUNNER</text>
               
               {/* Gate restriction (Visualizer scales to gate velocity, tight = high velocity) */}
               {/* At normal 40m/s gate width is visual baseline. At 80, gate is tiny */}
               <motion.path 
                 d={`M 60 80 L 80 ${100 - (100 / gateVelocity) * 10} L 80 ${100 + (100 / gateVelocity) * 10} L 60 120 Z`}
                 fill="#4A5568"
               />
               
               {/* Cavity Frame */}
               <path d="M 80 20 L 220 20 L 220 180 L 80 180 Z" fill="none" stroke="#2D3139" strokeWidth="2" />
               
               {/* Flow simulation */}
               {gateVelocity > rec.max ? (
                 <g>
                   <motion.path 
                     d={`M 81 100 Q 150 ${20 + Math.random()*20} 210 ${80 + Math.random()*40}`}
                     fill="none" stroke="#FF4444" strokeWidth="4" opacity="0.6" strokeDasharray="10 5"
                     animate={{ strokeDashoffset: [0, -100] }}
                     transition={{ repeat: Infinity, duration: 0.5, ease: 'linear' }}
                   />
                   <motion.path 
                     d={`M 81 100 Q 150 ${180 - Math.random()*20} 210 ${80 + Math.random()*40}`}
                     fill="none" stroke="#F27D26" strokeWidth="3" opacity="0.6" strokeDasharray="5 5"
                     animate={{ strokeDashoffset: [0, -80] }}
                     transition={{ repeat: Infinity, duration: 0.4, ease: 'linear' }}
                   />
                   <motion.circle cx="85" cy="100" r="10" fill="#FF4444" opacity="0.5" filter="blur(4px)" animate={{ r: [8, 12] }} transition={{ repeat: Infinity, duration: 0.2 }} />
                 </g>
               ) : gateVelocity < rec.min ? (
                 <g>
                   <motion.path 
                     d="M 80 60 C 140 60, 140 140, 80 140 Z"
                     fill="#3D4149"
                     animate={{ d: ["M 80 60 C 120 60, 120 140, 80 140 Z", "M 80 50 C 150 50, 150 150, 80 150 Z"] }}
                     transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                   />
                   <text x="90" y="105" fill="#8E9299" fontSize="10" fontFamily="monospace">FREEZING</text>
                 </g>
               ) : (
                 <g>
                   <motion.path 
                     d="M 80 20 L 80 180"
                     fill="none" stroke="#F27D26" strokeWidth="20" strokeLinecap="round" opacity="0.5" filter="blur(8px)"
                     animate={{ x: [0, 140], opacity: [0.8, 0] }}
                     transition={{ repeat: Infinity, duration: fillTime/50, ease: 'linear' }}
                   />
                   <motion.path 
                     d="M 80 20 L 80 180"
                     fill="none" stroke="#44FF44" strokeWidth="10" strokeLinecap="round" opacity="0.3" filter="blur(4px)"
                     animate={{ x: [0, 120], opacity: [0.9, 0] }}
                     transition={{ repeat: Infinity, duration: fillTime/50, delay: 0.2, ease: 'linear' }}
                   />
                 </g>
               )}
             </svg>

             {gateVelocity > rec.max && (
               <div className="absolute top-4 right-4 text-[#FF4444] font-bold text-[10px] uppercase tracking-widest bg-[#0F1115] p-1.5 border border-[#FF4444]">
                 Erosion / Soldering
               </div>
             )}
             {gateVelocity < rec.min && (
               <div className="absolute top-4 right-4 text-[#FF4444] font-bold text-[10px] uppercase tracking-widest bg-[#0F1115] p-1.5 border border-[#FF4444]">
                 Cold Shut Risk
               </div>
             )}
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Gate Design" howToUse="Adjust gate thickness, width, and velocity. See how it impacts flow type (atomized vs. continuous)." interpretation="The gate must atomize the metal for proper filling, requiring high gate velocities (30-50 m/s). Too thin gates freeze prematurely; too thick gates require excessive trimming effort." />
    </div>
  );
}

