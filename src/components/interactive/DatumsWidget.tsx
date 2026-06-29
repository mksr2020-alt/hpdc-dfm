import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Target, CheckCircle2, AlertTriangle, ShieldAlert, Box, Info, Play } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type PrimaryStrategy = '3-point' | 'plane';
type Condition = 'cast' | 'machined';
type Location = 'same-half' | 'across-pl';

export function DatumsWidget() {
  const [primaryType, setPrimaryType] = useState<PrimaryStrategy>('3-point');
  const [datumCondition, setDatumCondition] = useState<Condition>('cast');
  const [datumLocation, setDatumLocation] = useState<Location>('same-half');
  const [targetSize, setTargetSize] = useState(10); // mm

  let stabilityScore = 100;
  let stabilityRisk = 'low';
  let warnings: string[] = [];

  if (primaryType === 'plane' && datumCondition === 'cast') {
    stabilityScore -= 40;
    warnings.push("Cast planar datums are prone to warping, flash, and ejector marks, leading to rocking during machining setup.");
  }
  
  if (datumLocation === 'across-pl') {
    stabilityScore -= 30;
    warnings.push("Datums crossing the parting line incorporate die shift tolerance, degrading referencing accuracy for secondary operations.");
  }

  if (primaryType === '3-point' && targetSize < 8) {
    stabilityScore -= 15;
    warnings.push("Small datum targets may deform under clamping pressure or be difficult for CMM probes to hit consistently.");
  }

  if (stabilityScore < 50) {
    stabilityRisk = 'high';
  } else if (stabilityScore < 80) {
    stabilityRisk = 'medium';
  }

  const [isAnimating, setIsAnimating] = useState(false);

  const handleSimulate = () => {
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 2500);
  };

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[#F2C94C]/10 rounded text-[#F2C94C]">
          <Target className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Datums & Locating Features</h3>
          <p className="text-xs text-[#8E9299]">Establish stable 3-2-1 referencing for machining and inspection.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Primary Datum [A] (Z-Axis)</label>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => setPrimaryType('3-point')}
                  className={`py-2 px-3 text-[10px] font-bold uppercase tracking-wider rounded transition-colors border text-left flex justify-between items-center ${primaryType === '3-point' ? 'bg-[#F2C94C] text-black border-[#F2C94C]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'}`}
                >
                  <span>3-Point Targets</span>
                  {primaryType === '3-point' && <CheckCircle2 className="w-3 h-3" />}
                </button>
                <button
                  onClick={() => setPrimaryType('plane')}
                  className={`py-2 px-3 text-[10px] font-bold uppercase tracking-wider rounded transition-colors border text-left flex justify-between items-center ${primaryType === 'plane' ? 'bg-[#F2C94C] text-black border-[#F2C94C]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'}`}
                >
                  <span>Full Planar Face</span>
                  {primaryType === 'plane' && <CheckCircle2 className="w-3 h-3" />}
                </button>
              </div>
            </div>

            <div>
               <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Datum Condition</label>
               <select 
                value={datumCondition} 
                onChange={(e) => setDatumCondition(e.target.value as Condition)}
                className="w-full bg-[#1A1D23] border border-[#2D3139] text-xs p-2.5 text-[#E0E0E0] outline-none focus:border-[#F2C94C] rounded transition-colors mb-4"
              >
                <option value="cast">As-Cast Surface</option>
                <option value="machined">Pre-Machined Surface</option>
              </select>

               <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Datum Distribution</label>
               <select 
                value={datumLocation} 
                onChange={(e) => setDatumLocation(e.target.value as Location)}
                className="w-full bg-[#1A1D23] border border-[#2D3139] text-xs p-2.5 text-[#E0E0E0] outline-none focus:border-[#F2C94C] rounded transition-colors"
              >
                <option value="same-half">All Datums in Same Die Half</option>
                <option value="across-pl">Datums Split Across Parting Line</option>
              </select>
            </div>
          </div>

          <AnimatePresence>
            {primaryType === '3-point' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="pt-2 mb-6 border-t border-[#2D3139] mt-2">
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2 mt-4">
                    <span>Target Pad Diameter</span>
                    <span className="font-mono text-white text-xs">Ø {targetSize} mm</span>
                  </label>
                  <input type="range" min="4" max="25" step="1" value={targetSize} onChange={(e) => setTargetSize(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F2C94C]" />
                  <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono opacity-60"><span>4mm (Pin)</span><span>25mm (Pad)</span></div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-2 gap-3 mb-6">
             <div className={`border p-4 rounded flex flex-col justify-center text-center relative overflow-hidden transition-colors ${stabilityRisk === 'low' ? 'bg-[#44FF44]/10 border-[#44FF44]/30' : stabilityRisk === 'medium' ? 'bg-[#F2C94C]/10 border-[#F2C94C]/30' : 'bg-[#FF4444]/10 border-[#FF4444]/30'}`}>
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1 relative z-10">Locating Stability</div>
              <div className={`font-mono text-3xl font-bold relative z-10 ${stabilityRisk === 'low' ? 'text-[#44FF44]' : stabilityRisk === 'medium' ? 'text-[#F2C94C]' : 'text-[#FF4444]'}`}>
                {stabilityScore}%
              </div>
            </div>
             <div className="bg-[#1A1D23] border border-[#2D3139] p-4 rounded flex flex-col justify-center text-left">
              <div className="text-[9px] text-[#2196F3] uppercase tracking-widest mb-2 font-bold">3-2-1 Principle</div>
              <ul className="text-[9px] text-[#8E9299] space-y-1">
                <li><strong className="text-white">Primary (3 pts):</strong> Defines Z plane.</li>
                <li><strong className="text-white">Secondary (2 pts):</strong> Defines Y line.</li>
                <li><strong className="text-white">Tertiary (1 pt):</strong> Defines X stop.</li>
              </ul>
            </div>
          </div>

          {warnings.length > 0 && (
            <div className={`p-4 border rounded bg-[#FF4444]/10 border-[#FF4444]/30 flex flex-col gap-3`}>
              <div className="flex items-center gap-2">
                 <ShieldAlert className="w-4 h-4 text-[#FF4444]" />
                 <span className="text-[10px] font-bold text-[#FF4444] uppercase tracking-wider">Design Warnings</span>
              </div>
              <ul className="space-y-2">
                {warnings.map((w, i) => (
                  <li key={i} className="text-xs text-[#E0E0E0] pl-4 relative">
                    <span className="absolute left-0 top-1.5 w-1.5 h-1.5 bg-[#FF4444] rounded-full"></span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {warnings.length === 0 && (
            <div className="p-4 border rounded bg-[#44FF44]/10 border-[#44FF44]/30 flex items-start gap-3">
               <CheckCircle2 className="w-5 h-5 text-[#44FF44] shrink-0 mt-0.5" />
               <p className="text-xs text-[#E0E0E0]">Excellent datum strategy. 3-point locating within the same die half provides highly repeatable fixturing for secondary CNC operations.</p>
            </div>
          )}

          <button 
            onClick={handleSimulate}
            disabled={isAnimating}
            className="w-full mt-6 py-3 bg-[#2D3139] text-[#E0E0E0] hover:bg-[#3D4149] rounded disabled:opacity-50 text-[10px] font-bold uppercase tracking-widest transition-colors flex justify-center items-center gap-2"
          >
            <Play className="w-4 h-4" /> Simulate Fixturing
          </button>
        </div>

        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[400px]">
          <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
            <span>Datum Visualization</span>
            <span className="text-[#F2C94C]">[A] {primaryType === '3-point' ? 'Target Pads' : 'Full Plane'}</span>
          </div>
          
          <div className="w-full flex-1 relative flex items-center justify-center mt-8">
             <svg width="100%" height="100%" viewBox="0 0 350 300" preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#2D3139" strokeWidth="0.5" strokeDasharray="2 2" />
                </pattern>
                <pattern id="roughness" width="10" height="10" patternUnits="userSpaceOnUse">
                   <path d="M 0 5 Q 2.5 0 5 5 T 10 5" fill="none" stroke="#8E9299" strokeWidth="0.5" opacity="0.5"/>
                </pattern>
                <pattern id="machined" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#2196F3" strokeWidth="1" opacity="0.3" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <g transform="translate(175, 150)">
                {/* Parting Line representation */}
                {datumLocation === 'across-pl' && (
                  <g>
                    <line x1="-150" y1="0" x2="150" y2="0" stroke="#FF4444" strokeWidth="1" strokeDasharray="5 5" />
                    <text x="-140" y="-5" fill="#FF4444" fontSize="9" opacity="0.8">Parting Line</text>
                  </g>
                )}

                {/* Abstract Part */}
                <motion.g 
                  animate={isAnimating ? { 
                    rotate: primaryType === 'plane' && datumCondition === 'cast' ? [0, -5, 5, -2, 2, 0] : (datumLocation === 'across-pl' ? [0, 2, -2, 0] : [0, 0]),
                    y: primaryType === 'plane' && datumCondition === 'cast' ? [0, -5, 0] : [0, 0]
                  } : { rotate: 0, y: 0 }} 
                  transition={{ duration: 2.5, ease: "easeInOut" }}
                >
                  <path d="M -80 -60 L 80 -60 L 100 60 L -100 60 Z" fill="#252A33" stroke="#8E9299" strokeWidth="2" />
                  
                  {/* Fill pattern for condition */}
                  <path d="M -80 -60 L 80 -60 L 100 60 L -100 60 Z" fill={datumCondition === 'cast' ? "url(#roughness)" : "url(#machined)"} />
                  
                  {/* Primary Datums [A] (Yellow) */}
                  {primaryType === '3-point' ? (
                    <g>
                      <circle cx="-60" cy="-40" r={targetSize / 2 + 2} fill="#F2C94C" stroke="#252A33" strokeWidth="2" />
                      <circle cx="60" cy="-40" r={targetSize / 2 + 2} fill="#F2C94C" stroke="#252A33" strokeWidth="2" />
                      <circle cx="0" cy="40" r={targetSize / 2 + 2} fill="#F2C94C" stroke="#252A33" strokeWidth="2" />
                      
                      {/* Tooling locator visual */}
                      <circle cx="-60" cy="-40" r="2" fill="#1A1D23" />
                      <circle cx="60" cy="-40" r="2" fill="#1A1D23" />
                      <circle cx="0" cy="40" r="2" fill="#1A1D23" />
                      
                      <text x="-60" y="-20" fill="#F2C94C" fontSize="10" textAnchor="middle" fontWeight="bold">A1</text>
                      <text x="60" y="-20" fill="#F2C94C" fontSize="10" textAnchor="middle" fontWeight="bold">A2</text>
                      <text x="0" y="60" fill="#F2C94C" fontSize="10" textAnchor="middle" fontWeight="bold">A3</text>
                    </g>
                  ) : (
                    <g>
                      <path d="M -80 -60 L 80 -60 L 100 60 L -100 60 Z" fill="#F2C94C" opacity="0.2" />
                      <text x="0" y="5" fill="#F2C94C" fontSize="16" textAnchor="middle" fontWeight="bold" opacity="0.5">[A] Plane</text>
                      {datumCondition === 'cast' && (
                        <motion.path 
                          d="M -70 50 Q 0 70 70 50" fill="none" stroke="#FF4444" strokeWidth="2" strokeDasharray="4 4" 
                          animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5 }} 
                        />
                      )}
                    </g>
                  )}

                  {/* Secondary Datums [B] (Blue) */}
                  <g transform={datumLocation === 'across-pl' ? "translate(0, 30)" : ""}>
                    <rect x="-105" y="-10" width="10" height="20" fill="#2196F3" stroke="#1A1D23" strokeWidth="1" />
                    <rect x="-105" y="30" width="10" height="20" fill="#2196F3" stroke="#1A1D23" strokeWidth="1" />
                    <circle cx="-100" cy="0" r="2" fill="#1A1D23" />
                    <circle cx="-100" cy="40" r="2" fill="#1A1D23" />
                    <text x="-120" y="20" fill="#2196F3" fontSize="10" textAnchor="middle" fontWeight="bold">B</text>
                  </g>

                  {/* Tertiary Datum [C] (Green) */}
                  <g transform={datumLocation === 'across-pl' ? "translate(0, -30)" : ""}>
                    <rect x="-10" y="-70" width="20" height="10" fill="#44FF44" stroke="#1A1D23" strokeWidth="1" />
                    <circle cx="0" cy="-65" r="2" fill="#1A1D23" />
                    <text x="0" y="-80" fill="#44FF44" fontSize="10" textAnchor="middle" fontWeight="bold">C</text>
                  </g>
                </motion.g>
              </g>
             </svg>
          </div>
          
          <div className="absolute bottom-0 w-full p-4 bg-[#1A1D23] border-t border-[#2D3139] z-40">
             <div className="flex items-start gap-2">
               <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#8E9299]" />
               <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                 Establishing a reliable datum reference frame (DRF) is critical for secondary CNC machining. Cast features fluctuate due to shrinkage and die wear; using small, flat, ejector-pin-free target pads ensures the part seats identically in the fixture every time.
               </p>
             </div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Datums" howToUse="Select primary, secondary, and tertiary datum features. Analyze their location (same die half vs. across parting line)." interpretation="Datums should ideally be located in the same die half to eliminate mismatch errors. Avoid using drafted surfaces or ejector pin locations as critical datums." />
    </div>
  );
}

