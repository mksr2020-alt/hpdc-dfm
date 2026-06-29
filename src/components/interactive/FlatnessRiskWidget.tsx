import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Maximize, CheckCircle2, AlertCircle, ShieldAlert, Info, Play } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type HeatTreatment = 'F' | 'T5' | 'T6';
type Geometry = 'flat' | 'ribbed';

export function FlatnessRiskWidget() {
  const [length, setLength] = useState(250);
  const [thickness, setThickness] = useState(2.5);
  const [treatment, setTreatment] = useState<HeatTreatment>('F');
  const [geometry, setGeometry] = useState<Geometry>('flat');
  const [isAnimating, setIsAnimating] = useState(false);

  const handleSimulate = () => {
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 2500);
  };

  const ratio = length / thickness;

  // Base warpage risk based on L/T ratio
  let riskScore = (ratio / 100) * 5; 

  // Geometry modifiers
  if (geometry === 'ribbed') {
    riskScore *= 0.4; // Ribs increase structural rigidity, reducing warpage
  }

  // Heat treatment modifiers (T6 quenching causes massive thermal shock)
  if (treatment === 'T6') {
    riskScore *= 3.0;
  } else if (treatment === 'T5') {
    riskScore *= 1.2;
  }
  
  // Estimated out-of-flatness (mm) - simplified empirical model for visual scale
  let expectedFlatness = (length / 1000) * (riskScore);

  const getStatus = () => {
    if (expectedFlatness > 1.5) return 'danger';
    if (expectedFlatness > 0.5) return 'warning';
    return 'optimal';
  };

  const status = getStatus();

  const getMessage = () => {
    if (treatment === 'T6' && geometry === 'flat') return 'Danger: T6 involves water quenching from high temps. A flat, thin plate will severely distort ("potato chip"). Ribbing or straightening operations are mandatory.';
    if (expectedFlatness > 1.5) return 'High risk of severe distortion. The L/T ratio is too high for this configuration. Increase thickness or add structural ribs.';
    if (geometry === 'flat' && expectedFlatness > 0.5) return 'Moderate warpage expected during cooling and ejection. Consider adding a perimeter rib to stiffen the part.';
    if (treatment === 'T5') return 'T5 (artificial aging only) provides a strength bump without the severe thermal shock of T6 quenching. Good dimensional stability.';
    return 'Low warpage risk. The part is stiff enough to maintain flatness during ejection and cooling.';
  };

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[#2196F3]/10 rounded text-[#2196F3]">
          <Maximize className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Flatness & Warpage</h3>
          <p className="text-xs text-[#8E9299]">Analyze distortion risks based on length-to-thickness ratio and thermal processes.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
             <div>
               <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Heat Treatment</label>
               <div className="flex flex-col gap-2">
                 <button onClick={() => setTreatment('F')} className={`px-2 py-2 text-[10px] uppercase font-bold tracking-widest rounded border transition-colors flex justify-between items-center ${treatment === 'F' ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'}`}>
                   <span>As Cast (F)</span>
                   {treatment === 'F' && <CheckCircle2 className="w-3 h-3" />}
                 </button>
                 <button onClick={() => setTreatment('T5')} className={`px-2 py-2 text-[10px] uppercase font-bold tracking-widest rounded border transition-colors flex justify-between items-center ${treatment === 'T5' ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'}`}>
                   <span>Aged (T5)</span>
                   {treatment === 'T5' && <CheckCircle2 className="w-3 h-3" />}
                 </button>
                 <button onClick={() => setTreatment('T6')} className={`px-2 py-2 text-[10px] uppercase font-bold tracking-widest rounded border transition-colors flex justify-between items-center ${treatment === 'T6' ? 'bg-[#FF4444] text-white border-[#FF4444]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'}`}>
                   <span>Quenched (T6)</span>
                   {treatment === 'T6' && <ShieldAlert className="w-3 h-3" />}
                 </button>
               </div>
             </div>

             <div>
               <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Geometry</label>
               <div className="flex bg-[#1A1D23] border border-[#2D3139] rounded overflow-hidden">
                  <button onClick={() => setGeometry('flat')} className={`flex-1 py-2 text-[9px] uppercase font-bold tracking-widest transition-colors ${geometry === 'flat' ? 'bg-[#2196F3] text-white' : 'text-gray-400 hover:bg-[#2D3139]'}`}>Flat Plate</button>
                  <button onClick={() => setGeometry('ribbed')} className={`flex-1 py-2 text-[9px] uppercase font-bold tracking-widest transition-colors ${geometry === 'ribbed' ? 'bg-[#2196F3] text-white' : 'text-gray-400 hover:bg-[#2D3139]'}`}>Ribbed Plate</button>
               </div>
             </div>
          </div>

          <div className="space-y-6 pt-2 border-t border-[#2D3139]">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2 mt-4">
                <span>Unsupported Length (L)</span>
                <span className="font-mono text-white text-xs">{length} mm</span>
              </label>
              <input type="range" min="50" max="500" step="10" value={length} onChange={(e) => setLength(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#2196F3]" />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono opacity-60"><span>50 mm</span><span>500 mm</span></div>
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Wall Thickness (T)</span>
                <span className="font-mono text-white text-xs">{thickness.toFixed(1)} mm</span>
              </label>
              <input type="range" min="1" max="10" step="0.5" value={thickness} onChange={(e) => setThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#2196F3]" />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono opacity-60"><span>1.0 mm</span><span>10.0 mm</span></div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mt-6">
            <div className="bg-[#1A1D23] border border-[#2D3139] p-4 rounded flex flex-col justify-center text-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">L/T Ratio</div>
              <div className={`font-mono text-2xl font-bold ${ratio > 50 ? 'text-[#FF4444]' : 'text-white'}`}>{ratio.toFixed(1)}</div>
            </div>
            <div className={`border p-4 rounded flex flex-col justify-center text-center relative overflow-hidden transition-colors ${status === 'optimal' ? 'bg-[#44FF44]/10 border-[#44FF44]/30' : status === 'warning' ? 'bg-[#F2C94C]/10 border-[#F2C94C]/30' : 'bg-[#FF4444]/10 border-[#FF4444]/30'}`}>
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1 relative z-10">Est. Flatness Dev.</div>
              <div className={`font-mono text-2xl font-bold relative z-10 ${status === 'optimal' ? 'text-[#44FF44]' : status === 'warning' ? 'text-[#F2C94C]' : 'text-[#FF4444]'}`}>
                {expectedFlatness.toFixed(2)} <span className="text-sm font-normal text-gray-500">mm</span>
              </div>
            </div>
          </div>

          <div className={`mt-4 p-4 border rounded flex items-start gap-3 ${status === 'danger' ? 'bg-[#FF4444]/10 border-[#FF4444]/30' : status === 'warning' ? 'bg-[#F2C94C]/10 border-[#F2C94C]/30' : 'bg-[#44FF44]/10 border-[#44FF44]/30'}`}>
            {status === 'danger' ? (
              <ShieldAlert className="w-5 h-5 text-[#FF4444] shrink-0 mt-0.5" />
            ) : status === 'warning' ? (
              <AlertCircle className="w-5 h-5 text-[#F2C94C] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#44FF44] shrink-0 mt-0.5" />
            )}
            <p className="text-xs text-[#E0E0E0]">{getMessage()}</p>
          </div>

          <button 
            onClick={handleSimulate}
            disabled={isAnimating}
            className="w-full mt-6 py-3 bg-[#2D3139] text-[#E0E0E0] hover:bg-[#3D4149] rounded disabled:opacity-50 text-[10px] font-bold uppercase tracking-widest transition-colors flex justify-center items-center gap-2"
          >
            <Play className="w-4 h-4" /> Simulate Distortion
          </button>
        </div>
        
        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[400px]">
           <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
             <span>Distortion Visualization</span>
             <span className="text-[#2196F3]">Exaggerated Scale</span>
           </div>
           
           <div className="w-full flex-1 relative flex items-center justify-center mt-8 perspective-1000">
             
             {/* Flatness Tolerance Zone lines */}
             <div className="absolute w-full h-[60px] top-1/2 -mt-[30px] border-t border-b border-dashed border-[#2196F3] opacity-30">
                <span className="absolute -top-4 left-4 text-[8px] text-[#2196F3] font-mono">Tolerance Plane</span>
             </div>

             <svg width="240" height="180" viewBox="-120 -90 240 180" className="overflow-visible">
               
               <defs>
                 <linearGradient id="distortMetal" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="0%" stopColor={treatment === 'T6' ? '#A0AEC0' : '#8E9299'} />
                   <stop offset="100%" stopColor={treatment === 'T6' ? '#4A5568' : '#2D3139'} />
                 </linearGradient>
                 <filter id="glow">
                   <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                   <feMerge>
                     <feMergeNode in="coloredBlur"/>
                     <feMergeNode in="SourceGraphic"/>
                   </feMerge>
                 </filter>
               </defs>

               <motion.g transition={{ type: 'spring', stiffness: 100, damping: 10 }}>
                 
                 {geometry === 'ribbed' && (
                   <motion.path 
                     d={`M -100 ${-20 - Math.min(expectedFlatness*5, 40)} Q 0 0 100 ${-20 - Math.min(expectedFlatness*5, 40)} L 100 ${20 - Math.min(expectedFlatness*5, 40)} Q 0 40 -100 ${20 - Math.min(expectedFlatness*5, 40)} Z`}
                     fill="url(#distortMetal)" 
                     stroke="#2196F3" 
                     strokeWidth="1"
                     opacity="0.2"
                     animate={isAnimating ? { d: `M -100 ${-20 - Math.min(expectedFlatness*5, 40)} Q 0 ${Math.min(expectedFlatness*8, 20)} 100 ${-20 - Math.min(expectedFlatness*5, 40)} L 100 ${20 - Math.min(expectedFlatness*5, 40)} Q 0 ${40 + Math.min(expectedFlatness*8, 20)} -100 ${20 - Math.min(expectedFlatness*5, 40)} Z` } : {}}
                     transition={{ duration: 2.5, ease: "easeInOut" }}
                   />
                 )}
                 
                 {/* The main plate - bows downwards or upwards based on distortion */}
                 {/* Top edge curve */}
                 <motion.path 
                   d={`M -100 0 Q 0 ${expectedFlatness * 15} 100 0 L 100 ${thickness * 2} Q 0 ${expectedFlatness * 15 + thickness * 2} -100 ${thickness * 2} Z`}
                   fill="url(#distortMetal)" 
                   stroke={status === 'danger' ? '#FF4444' : '#E0E0E0'} 
                   strokeWidth="1.5"
                   filter={status === 'danger' ? 'url(#glow)' : ''}
                   animate={isAnimating ? { 
                     d: [`M -100 0 Q 0 0 100 0 L 100 ${thickness * 2.5} Q 0 ${thickness * 2.5} -100 ${thickness * 2.5} Z`, `M -100 0 Q 0 ${expectedFlatness * 25} 100 0 L 100 ${thickness * 2.5} Q 0 ${expectedFlatness * 25 + thickness * 2.5} -100 ${thickness * 2.5} Z`, `M -100 0 Q 0 ${expectedFlatness * 15} 100 0 L 100 ${thickness * 2.5} Q 0 ${expectedFlatness * 15 + thickness * 2.5} -100 ${thickness * 2.5} Z`],
                     stroke: status === 'danger' ? '#FF4444' : '#E0E0E0'
                   } : { d: `M -100 0 Q 0 ${expectedFlatness * 20} 100 0 L 100 ${thickness * 2.5} Q 0 ${expectedFlatness * 20 + thickness * 2.5} -100 ${thickness * 2.5} Z` }}
                   transition={{ duration: 2.5, ease: "easeInOut" }}
                 />

                 {/* Ribs representation (simplified front view) */}
                 {geometry === 'ribbed' && (
                   <motion.g animate={isAnimating ? { y: [0, expectedFlatness * 12.5, expectedFlatness * 10] } : { y: expectedFlatness * 10 }} transition={{ duration: 2.5, ease: "easeInOut" }}>
                     <rect x="-80" y={thickness*2.5} width="12" height="25" fill="#4A5568" stroke="#E0E0E0" strokeWidth="1" />
                     <rect x="68" y={thickness*2.5} width="12" height="25" fill="#4A5568" stroke="#E0E0E0" strokeWidth="1" />
                     <rect x="-6" y={thickness*2.5} width="12" height="25" fill="#4A5568" stroke="#E0E0E0" strokeWidth="1" />
                   </motion.g>
                 )}

               </motion.g>
               
               {/* Measurement Indicator for max deviation */}
               {expectedFlatness > 0.5 && (
                 <motion.g 
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1, y: expectedFlatness * 10 + 5 }} 
                   transition={{ delay: 0.2 }}
                 >
                   <line x1="0" y1="0" x2="0" y2="-60" stroke="#FF4444" strokeWidth="1.5" strokeDasharray="4 4" />
                   <text x="5" y="-50" fill="#FF4444" fontSize="11" fontWeight="bold">Δ {expectedFlatness.toFixed(1)}mm</text>
                 </motion.g>
               )}
             </svg>
           </div>
           
           <div className="absolute bottom-0 w-full p-4 bg-[#1A1D23] border-t border-[#2D3139] z-40">
             <div className="flex items-start gap-2">
               <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#8E9299]" />
               <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                 Distortion (warpage) is driven by non-uniform cooling and ejection stresses. High length-to-thickness ratios require structural ribbing to maintain flatness.
               </p>
             </div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Flatness Risk" howToUse="Adjust part dimensions, nominal wall thickness, and presence of ribs. Run the distortion simulation." interpretation="Large, flat, and thin parts tend to warp during cooling and ejection. Ribs increase structural stiffness and help maintain flatness, but they must be designed properly to avoid sink marks." />
    </div>
  );
}
