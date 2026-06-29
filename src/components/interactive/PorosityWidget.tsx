import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type ProcessType = 'standard' | 'vacuum' | 'squeeze';
type AlloyType = 'Aluminium (A380)' | 'Magnesium (AZ91D)' | 'Zinc (Zamak 3)';

export function PorosityWidget() {
  const [alloy, setAlloy] = useState<AlloyType>('Aluminium (A380)');
  const [wallThickness, setWallThickness] = useState(4.0);
  const [gateVelocity, setGateVelocity] = useState(30); // m/s
  const [processType, setProcessType] = useState<ProcessType>('standard');
  const [sectionChange, setSectionChange] = useState(2.5); // Ratio

  // Base Shrinkage Factors based on Alloy
  const alloyShrinkageFactors = {
    'Aluminium (A380)': 1.5,
    'Magnesium (AZ91D)': 1.2,
    'Zinc (Zamak 3)': 0.8,
  };

  // Calculations for Gas Porosity (Trapped Air)
  // Higher velocity = more turbulence = more gas. Vacuum helps.
  let gasPorosity = (gateVelocity / 40) * 2.0;
  if (processType === 'vacuum') gasPorosity *= 0.2;
  if (processType === 'squeeze') gasPorosity *= 0.5;

  // Calculations for Shrinkage Porosity (Solidification)
  // High thickness and high section changes = more shrinkage.
  let shrinkagePorosity = (wallThickness / 2) * alloyShrinkageFactors[alloy];
  shrinkagePorosity *= (sectionChange / 1.5);
  if (processType === 'squeeze') shrinkagePorosity *= 0.1; // Squeeze casting eliminates most shrinkage

  const totalPorosity = gasPorosity + shrinkagePorosity;

  const getStatus = () => {
    if (totalPorosity > 5.0) return 'danger';
    if (totalPorosity > 2.0) return 'warning';
    return 'optimal';
  };

  const status = getStatus();

  const getStatusColor = () => {
    if (status === 'danger') return 'text-[#FF4444]';
    if (status === 'warning') return 'text-[#F27D26]';
    return 'text-[#44FF44]';
  };

  const getMessage = () => {
    if (processType === 'squeeze') return 'Squeeze casting applies high pressure during solidification, virtually eliminating both gas and shrinkage porosity. Ideal for structural parts.';
    if (totalPorosity > 5.0) return 'High porosity risk. The part will likely fail pressure leak tests and have severely degraded mechanical properties.';
    if (gasPorosity > 2.0) return `High gas porosity (trapped air). Gate velocity (${gateVelocity} m/s) is too high causing atomization. Consider Vacuum Assist.`;
    if (shrinkagePorosity > 2.0) return `High shrinkage porosity in heavy sections. The ${sectionChange}:1 thickness transition causes isolated hot spots. Consider coring.`;
    return 'Acceptable porosity levels for commercial grade die castings (Class B).';
  };

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Porosity Prediction & Control</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="flex flex-wrap gap-2 mb-6">
            {(Object.keys(alloyShrinkageFactors) as AlloyType[]).map(a => (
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
            <button onClick={() => setProcessType('standard')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${processType === 'standard' ? 'bg-[#44FF44] text-black border-[#44FF44]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Standard</button>
            <button onClick={() => setProcessType('vacuum')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${processType === 'vacuum' ? 'bg-[#44FF44] text-black border-[#44FF44]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Vacuum</button>
            <button onClick={() => setProcessType('squeeze')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${processType === 'squeeze' ? 'bg-[#44FF44] text-black border-[#44FF44]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Squeeze</button>
          </div>

            <div className="space-y-6">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Gate Velocity (m/s)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{gateVelocity} m/s</span>
                </label>
                <input type="range" min="10" max="60" step="5" value={gateVelocity} onChange={(e) => setGateVelocity(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>10</span><span>60</span></div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Max Wall (mm)</span>
                    <span className="font-mono text-[#F27D26] text-xs">{wallThickness.toFixed(1)}</span>
                  </label>
                  <input type="range" min="1" max="15" step="0.5" value={wallThickness} onChange={(e) => setWallThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                  <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>1.0</span><span>15.0</span></div>
                </div>
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Wall Transition Ratio</span>
                    <span className="font-mono text-[#F27D26] text-xs">{sectionChange.toFixed(1)}:1</span>
                  </label>
                  <input type="range" min="1" max="5" step="0.1" value={sectionChange} onChange={(e) => setSectionChange(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                  <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>1.0</span><span>5.0</span></div>
                </div>
              </div>
            </div>

          <div className="flex gap-4 mt-6">
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Gas Porosity</div>
              <div className="font-mono text-lg text-[#F27D26]">{gasPorosity.toFixed(2)}%</div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Shrinkage Porosity</div>
              <div className="font-mono text-lg text-[#44FF44]">{shrinkagePorosity.toFixed(2)}%</div>
            </div>
          </div>

          <div className="mt-4 p-4 bg-[#16191E] border border-[#2D3139]">
            <div className={`flex items-start gap-3 ${getStatusColor()}`}>
              {status === 'optimal' ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
              <p className="text-sm font-medium leading-relaxed">{getMessage()}</p>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col items-center justify-center border-l border-[#2D3139] pl-8">
           <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Cross-Section Defect Mapping</div>
           <div className="relative w-full h-64 bg-[#0F1115] border border-[#2D3139] flex items-center justify-center overflow-hidden">
             <svg width="100%" height="100%" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid meet">
               <defs>
                 <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="0%" stopColor="#8E9299" />
                   <stop offset="100%" stopColor="#4A5568" />
                 </linearGradient>
                 <filter id="blur">
                   <feGaussianBlur stdDeviation="3" />
                 </filter>
               </defs>

               {/* Base Part geometry */}
               <path d={`M 20 80 L 150 80 L 150 ${80 - (sectionChange * 10)} L 280 ${80 - (sectionChange * 10)} L 280 ${120 + (sectionChange * 10) + (wallThickness * 2)} L 150 ${120 + (sectionChange * 10) + (wallThickness * 2)} L 150 120 L 20 120 Z`} fill="url(#metal)" stroke="#E0E0E0" strokeWidth="2" />
               
               {/* Gate visualization */}
               <path d="M 0 95 L 20 95 L 20 105 L 0 105 Z" fill="#F27D26" />
               <motion.path 
                 d="M -10 100 L 25 100" 
                 stroke="#F27D26" 
                 strokeWidth="3" 
                 strokeDasharray="5,5"
                 animate={{ x: [0, 15] }}
                 transition={{ repeat: Infinity, duration: Math.max(0.1, 30/gateVelocity), ease: 'linear' }}
               />

               {/* Gas Porosity (Trapped Air) */}
               {Array.from({ length: Math.floor(gasPorosity * 20) }).map((_, i) => {
                 const x = 50 + Math.random() * 200;
                 let y = 100 + (Math.random() - 0.5) * 30;
                 if (x > 150) {
                   y = 100 + (Math.random() - 0.5) * (40 + sectionChange*10);
                 }
                 return (
                   <motion.circle 
                     key={`gas-${i}`} 
                     cx={x} 
                     cy={y} 
                     r={Math.random() * 1.5 + 0.5} 
                     fill="#16191E" 
                     animate={{ opacity: [0.3, 1, 0.3], r: [Math.random() * 1.5 + 0.5, Math.random() * 2 + 1, Math.random() * 1.5 + 0.5] }}
                     transition={{ duration: Math.random() * 2 + 1, repeat: Infinity }}
                   />
                 );
               })}

               {/* Shrinkage Porosity */}
               {shrinkagePorosity > 0.5 && (
                 <motion.g animate={{ opacity: [0.5, 0.9, 0.5] }} transition={{ repeat: Infinity, duration: 2 }}>
                   {/* Hot spot heat map */}
                   <circle cx={215} cy={100 + (wallThickness)} r={10 + shrinkagePorosity * 4} fill="#FF4444" opacity="0.4" filter="url(#blur)" />
                   
                   {/* Shrinkage voids (spongy, irregular) */}
                   {Array.from({ length: Math.floor(shrinkagePorosity * 10) }).map((_, i) => (
                     <path 
                       key={`shrink-${i}`}
                       d={`M ${215 + (Math.random()-0.5)*20} ${100 + wallThickness + (Math.random()-0.5)*20} l ${Math.random()*4-2} ${Math.random()*4-2} l ${Math.random()*4-2} ${Math.random()*4-2} Z`} 
                       fill="#0F1115" 
                     />
                   ))}
                 </motion.g>
               )}
             </svg>
           </div>
           <div className="flex gap-4 mt-3 w-full justify-center">
             <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#16191E] border border-gray-500"></div><span className="text-[9px] text-gray-500 uppercase">Gas Voids</span></div>
             <div className="flex items-center gap-2"><div className="w-2 h-2 bg-[#0F1115] border border-[#FF4444]"></div><span className="text-[9px] text-gray-500 uppercase">Shrinkage</span></div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Porosity" howToUse="Adjust wall thickness transitions and venting levels to see the impact on gas and shrinkage porosity." interpretation="Shrinkage porosity occurs in thick, isolated sections that freeze last. Gas porosity is caused by trapped air. Uniform walls and good venting minimize both." />
    </div>
  );
}

