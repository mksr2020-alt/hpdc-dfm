import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Layers, Info, AlertTriangle } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type ProcessType = 'Die Casting' | 'Sand Casting' | 'Investment Casting';

export function SurfaceFinishWidget() {
  const [finishType, setFinishType] = useState('vdi-24');
  const [process, setProcess] = useState<ProcessType>('Die Casting');
  const [baseDraft, setBaseDraft] = useState(1.0); // Base draft in degrees
  
  // Example VDI 3400 / SPI equivalents
  // Usually, add 1-1.5 degrees of draft per 0.025mm of texture depth.
  const finishes: Record<string, { name: string, ra: number, depth: number, addedDraft: number }> = {
    'spi-a2': { name: 'SPI A-2 (High Polish)', ra: 0.05, depth: 0, addedDraft: 0 },
    'spi-c1': { name: 'SPI C-1 (Matte)', ra: 0.5, depth: 0.01, addedDraft: 0.5 },
    'vdi-24': { name: 'VDI 24 (Fine)', ra: 1.6, depth: 0.02, addedDraft: 1.0 },
    'vdi-30': { name: 'VDI 30 (Medium)', ra: 3.2, depth: 0.05, addedDraft: 1.5 },
    'vdi-36': { name: 'VDI 36 (Heavy)', ra: 6.3, depth: 0.10, addedDraft: 2.5 },
    'vdi-42': { name: 'VDI 42 (Deep)', ra: 12.5, depth: 0.20, addedDraft: 4.0 },
  };

  const selected = finishes[finishType];
  
  // Process modifiers
  let processBaseDraft = baseDraft;
  let processDraftMultiplier = 1.0;
  
  if (process === 'Sand Casting') {
    processBaseDraft = Math.max(2.0, baseDraft * 2);
    processDraftMultiplier = 1.5; // Texture drags more in sand
  } else if (process === 'Investment Casting') {
    processBaseDraft = Math.max(0.5, baseDraft * 0.5);
    processDraftMultiplier = 1.0;
  }

  const textureDraft = selected.addedDraft * processDraftMultiplier;
  const requiredDraft = processBaseDraft + textureDraft;

  // Calculate visual properties
  const draftExaggeration = requiredDraft * 3;
  const isHighRisk = process === 'Die Casting' && finishType === 'vdi-42' && baseDraft < 2;

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[#2196F3]/10 rounded text-[#2196F3]">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Surface Finish & Texture</h3>
          <p className="text-xs text-[#8E9299]">Calculate required draft compensation for textured walls.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="mb-6">
            <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Casting Process</label>
            <div className="flex flex-wrap gap-2">
              {(['Die Casting', 'Sand Casting', 'Investment Casting'] as ProcessType[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setProcess(p)}
                  className={`flex-1 py-2 px-1 text-[10px] font-bold uppercase tracking-wider rounded transition-colors border ${process === p ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'}`}
                >
                  {p.replace(' Casting', '')}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6 mb-8">
            <div>
               <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Surface Finish Standard</label>
               <select 
                value={finishType} 
                onChange={(e) => setFinishType(e.target.value)}
                className="w-full bg-[#1A1D23] border border-[#2D3139] text-xs p-2.5 text-[#E0E0E0] outline-none focus:border-[#2196F3] rounded transition-colors"
              >
                {Object.entries(finishes).map(([key, f]) => (
                  <option key={key} value={key}>{f.name} (Ra ~{f.ra}µm)</option>
                ))}
              </select>
            </div>

            <div className="pt-2">
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Base Draft Required (Untextured)</span>
                <span className="font-mono text-white text-xs">{baseDraft.toFixed(1)}°</span>
              </label>
              <input type="range" min="0.5" max="5.0" step="0.5" value={baseDraft} onChange={(e) => setBaseDraft(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#2196F3]" />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono opacity-60"><span>0.5° (Min)</span><span>5.0° (Deep)</span></div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
             <div className="bg-[#1A1D23] border border-[#2D3139] p-3 rounded flex flex-col justify-center text-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Process Base</div>
              <div className="font-mono text-lg text-[#E0E0E0]">{processBaseDraft.toFixed(1)}°</div>
            </div>
             <div className="bg-[#1A1D23] border border-[#2D3139] p-3 rounded flex flex-col justify-center text-center">
              <div className="text-[9px] text-[#2196F3] uppercase tracking-widest mb-1">Texture Comp</div>
              <div className="font-mono text-lg text-[#2196F3]">+{textureDraft.toFixed(1)}°</div>
            </div>
             <div className="bg-[#1A1D23] border border-[#2196F3]/30 p-3 rounded flex flex-col justify-center text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-[#2196F3]/5"></div>
              <div className="text-[9px] text-[#E0E0E0] uppercase tracking-widest mb-1 relative z-10">Total Draft</div>
              <div className="font-mono text-xl text-[#44FF44] font-bold relative z-10">{requiredDraft.toFixed(1)}°</div>
            </div>
          </div>

          {isHighRisk && (
            <div className="p-3 border rounded bg-[#FF4444]/10 border-[#FF4444]/30 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-[#FF4444] shrink-0 mt-0.5" />
              <p className="text-xs text-[#FF4444]">Deep textures with low base draft risk severe scuff marks and part sticking during die ejection.</p>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[400px]">
          <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10">Ejection Clearance Visualizer</div>
          
          <div className="w-full flex-1 relative flex items-center justify-center mt-8">
             <svg width="100%" height="100%" viewBox="0 0 350 300" preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#2D3139" strokeWidth="0.5" strokeDasharray="2 2" />
                </pattern>
                <pattern id="roughness" width="8" height="8" patternUnits="userSpaceOnUse">
                  <path d="M 0 4 Q 2 0 4 4 T 8 4" fill="none" stroke="#F2C94C" strokeWidth="1" />
                </pattern>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#8E9299" />
                </marker>
                <marker id="arrow-up" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 10 L 5 0 L 10 10 z" fill="#44FF44" />
                </marker>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <g>
                {/* Die walls (Stationary) */}
                <path d="M 50 250 L 175 250" stroke="#3D4149" strokeWidth="6" />
                <path d="M 175 250 L 300 250" stroke="#3D4149" strokeWidth="6" />
                
                {/* Visualizing Die Cavity Texture */}
                {selected.depth > 0 && (
                  <>
                    <rect x="50" y="80" width={125 - draftExaggeration} height="170" fill="url(#roughness)" opacity="0.3" />
                    <rect x={175 + draftExaggeration} y="80" width={125 - draftExaggeration} height="170" fill="url(#roughness)" opacity="0.3" />
                  </>
                )}

                {/* Ejecting Part */}
                <motion.g
                  animate={{ y: [0, -60, -60, 0] }}
                  transition={{ repeat: Infinity, duration: 3, times: [0, 0.4, 0.8, 1] }}
                >
                  <path 
                    d={`M 175 80 L ${175 - draftExaggeration} 250 L ${175 + draftExaggeration} 250 Z`}
                    fill="#2196F3" stroke="#E0E0E0" strokeWidth="2" opacity="0.8"
                  />
                  <text x="175" y="210" fill="#E0E0E0" fontSize="12" textAnchor="middle" fontWeight="bold">Part</text>
                  
                  {/* Ejection arrows */}
                  <line x1="175" y1="180" x2="175" y2="120" stroke="#44FF44" strokeWidth="2" markerEnd="url(#arrow-up)" />
                </motion.g>

                {/* Scuff marks (drag marks) visualization if draft is too low relative to texture */}
                {textureDraft > 0 && (
                  <motion.g animate={{ opacity: [0, 1, 1, 0] }} transition={{ repeat: Infinity, duration: 3, times: [0, 0.4, 0.8, 1] }}>
                    <line x1={175 - draftExaggeration - 5} y1="150" x2={175 - draftExaggeration - 5} y2="200" stroke={isHighRisk ? "#FF4444" : "#44FF44"} strokeWidth="2" opacity="0.6" strokeDasharray="2 2" />
                    <line x1={175 + draftExaggeration + 5} y1="170" x2={175 + draftExaggeration + 5} y2="220" stroke={isHighRisk ? "#FF4444" : "#44FF44"} strokeWidth="2" opacity="0.6" strokeDasharray="2 2" />
                  </motion.g>
                )}

                {/* Dimensioning */}
                <path d={`M 175 80 L ${175 - draftExaggeration} 250`} stroke="#8E9299" strokeWidth="1" strokeDasharray="4 4" />
                <path d={`M 175 80 L 175 250`} stroke="#8E9299" strokeWidth="1" strokeDasharray="4 4" />
                <path d={`M 175 230 A 50 50 0 0 0 ${175 - draftExaggeration * (150/170)} 230`} fill="none" stroke="#F2C94C" strokeWidth="1" />
                <text x={175 - draftExaggeration/2 - 10} y="225" fill="#F2C94C" fontSize="10" textAnchor="end">{requiredDraft.toFixed(1)}°</text>

                <text x="175" y="270" fill="#8E9299" fontSize="10" textAnchor="middle">Die Steel</text>
              </g>
             </svg>
          </div>
          
          <div className="absolute bottom-0 w-full p-4 bg-[#1A1D23] border-t border-[#2D3139] z-40">
             <div className="flex items-start gap-2">
               <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#8E9299]" />
               <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                 Add {processDraftMultiplier.toFixed(1)}° of draft per 0.025mm of texture depth for {process}. Failure to add texture draft causes die drag marks and damages both the part and the tool.
               </p>
             </div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Surface Finish" howToUse="Select post-processing operations (vibratory deburr, shot blasting, painting) to see the resulting surface roughness." interpretation="As-cast surfaces have minor imperfections (flow marks). Cosmetic parts require secondary finishing like painting or powder coating, which adds cost." />
    </div>
  );
}

