import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Info } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

export function ProjectedAreaWidget() {
  const [partArea, setPartArea] = useState(150); // cm2 per part
  const [cavities, setCavities] = useState(2);
  const [runnerComplexity, setRunnerComplexity] = useState(1.5); // multiplier based on distance/layout

  const totalPartArea = partArea * cavities;
  // Runner area scales with cavities and complexity (longer runners needed to reach more cavities)
  const runnerArea = (30 * cavities) * runnerComplexity; 
  // Overflows scale with parts
  const overflowArea = 40 * cavities; 

  const totalArea = totalPartArea + runnerArea + overflowArea;

  // Percentage breakdown for visualization
  const p_part = (totalPartArea / totalArea) * 100;
  const p_runner = (runnerArea / totalArea) * 100;
  const p_overflow = (overflowArea / totalArea) * 100;

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Projected Area & Cavity Layout</h3>
      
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
                <span>Part Projected Area (per part)</span>
                <span className="font-mono text-[#F27D26] text-xs">{partArea} cm²</span>
              </label>
              <input type="range" min="10" max="500" step="10" value={partArea} onChange={(e) => setPartArea(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Runner Complexity (Length/Branching)</span>
                <span className="font-mono text-[#F27D26] text-xs">{runnerComplexity.toFixed(1)}x</span>
              </label>
              <input type="range" min="1.0" max="2.5" step="0.1" value={runnerComplexity} onChange={(e) => setRunnerComplexity(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-2 mt-6 mb-4 text-center">
             <div className="bg-[#16191E] border border-[#2D3139] p-2">
               <div className="text-[9px] text-gray-500 uppercase">Parts</div>
               <div className="font-mono text-[#44FF44]">{totalPartArea.toFixed(0)} <span className="text-[9px]">cm²</span></div>
             </div>
             <div className="bg-[#16191E] border border-[#2D3139] p-2">
               <div className="text-[9px] text-gray-500 uppercase">Runner</div>
               <div className="font-mono text-[#F27D26]">{runnerArea.toFixed(0)} <span className="text-[9px]">cm²</span></div>
             </div>
             <div className="bg-[#16191E] border border-[#2D3139] p-2">
               <div className="text-[9px] text-gray-500 uppercase">Overflows</div>
               <div className="font-mono text-[#FF4444]">{overflowArea.toFixed(0)} <span className="text-[9px]">cm²</span></div>
             </div>
          </div>

          <div className="bg-[#16191E] border border-[#2D3139] p-4 text-center">
            <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Total Projected Area (For Clamping)</div>
            <div className="font-mono text-3xl text-[#E0E0E0]">{totalArea.toFixed(0)} <span className="text-sm text-[#8E9299]">cm²</span></div>
          </div>
        </div>
        
        <div className="flex flex-col border-l border-[#2D3139] pl-8">
           <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Area Breakdown (Die Face)</div>
           
           <div className="relative w-full h-40 flex overflow-hidden border border-[#2D3139]">
             <motion.div className="bg-gradient-to-b from-[#44FF44] to-[#2B992B] flex items-center justify-center border-r border-[#16191E]" style={{ width: `${p_part}%` }}>
               {p_part > 15 && <span className="text-black font-bold text-xs uppercase -rotate-90 md:rotate-0 tracking-widest">Part ({p_part.toFixed(0)}%)</span>}
             </motion.div>
             <motion.div className="bg-gradient-to-b from-[#F27D26] to-[#A6551A] flex items-center justify-center border-r border-[#16191E]" style={{ width: `${p_runner}%` }}>
               {p_runner > 15 && <span className="text-black font-bold text-xs uppercase -rotate-90 md:rotate-0 tracking-widest">Run ({p_runner.toFixed(0)}%)</span>}
             </motion.div>
             <motion.div className="bg-gradient-to-b from-[#FF4444] to-[#992B2B] flex items-center justify-center" style={{ width: `${p_overflow}%` }}>
               {p_overflow > 15 && <span className="text-black font-bold text-xs uppercase -rotate-90 md:rotate-0 tracking-widest">Ovf ({p_overflow.toFixed(0)}%)</span>}
             </motion.div>
           </div>

           <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-6 mb-2">Simulated Layout Map</div>
           <div className="relative w-full h-32 bg-[#0F1115] border border-[#2D3139] flex items-center justify-center overflow-hidden">
             
             {/* Biscuit / Sprue */}
             <circle cx="120" cy="64" r="15" fill="#F27D26" opacity="0.8" />
             
             {/* Runner Network based on Cavities */}
             <svg width="240" height="128" viewBox="0 0 240 128">
               <g stroke="#F27D26" strokeWidth={runnerComplexity * 3} fill="none" opacity="0.8">
                 {cavities >= 1 && <line x1="120" y1="64" x2="180" y2="64" />}
                 {cavities >= 2 && <line x1="120" y1="64" x2="60" y2="64" />}
                 {cavities >= 4 && (
                   <>
                     <line x1="180" y1="64" x2="180" y2="30" />
                     <line x1="180" y1="64" x2="180" y2="98" />
                     <line x1="60" y1="64" x2="60" y2="30" />
                     <line x1="60" y1="64" x2="60" y2="98" />
                   </>
                 )}
                 {cavities === 8 && (
                   <>
                      <line x1="180" y1="30" x2="210" y2="30" />
                      <line x1="180" y1="30" x2="150" y2="30" />
                      <line x1="180" y1="98" x2="210" y2="98" />
                      <line x1="180" y1="98" x2="150" y2="98" />
                      
                      <line x1="60" y1="30" x2="30" y2="30" />
                      <line x1="60" y1="30" x2="90" y2="30" />
                      <line x1="60" y1="98" x2="30" y2="98" />
                      <line x1="60" y1="98" x2="90" y2="98" />
                   </>
                 )}
               </g>

               {/* Parts and Overflows */}
               {(() => {
                 const renderPart = (x: number, y: number) => (
                   <g key={`${x}-${y}`}>
                     {/* Part */}
                     <rect x={x-12} y={y-12} width="24" height="24" fill="#44FF44" opacity="0.8" rx="2" />
                     {/* Overflow */}
                     <rect x={x+14} y={y-5} width="6" height="10" fill="#FF4444" opacity="0.8" />
                   </g>
                 );
                 return (
                   <>
                     {cavities === 1 && renderPart(180, 64)}
                     {cavities === 2 && <>{renderPart(180, 64)}{renderPart(60, 64)}</>}
                     {cavities === 4 && <>{renderPart(180, 30)}{renderPart(180, 98)}{renderPart(60, 30)}{renderPart(60, 98)}</>}
                     {cavities === 8 && <>{renderPart(210, 30)}{renderPart(150, 30)}{renderPart(210, 98)}{renderPart(150, 98)}{renderPart(30, 30)}{renderPart(90, 30)}{renderPart(30, 98)}{renderPart(90, 98)}</>}
                   </>
                 );
               })()}
             </svg>
           </div>
           
           <div className="mt-4 p-3 bg-[#16191E] border border-[#2D3139] flex gap-3 text-sm text-[#8E9299]">
             <Info className="w-4 h-4 text-[#F27D26] shrink-0 mt-0.5" />
             <p>Every element filled with metal on the parting line exerts separation force. Runners and overflows must be included in clamping force calculations.</p>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Projected Area" howToUse="Adjust the X and Y dimensions of the part to see the total projected area." interpretation="Projected area is the 2D shadow of the part on the parting plane. It determines the machine tonnage required. Larger areas require larger, more expensive die casting machines." />
    </div>
  );
}
