import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

export function FillTimeWidget() {
  const [thickness, setThickness] = useState(2.0); // mm
  const [volume, setVolume] = useState(200); // cm3
  const [gateArea, setGateArea] = useState(5.0); // cm2
  const [shotSpeed, setShotSpeed] = useState(4.0); // m/s

  // Actual Fill Time (s) = Volume / (Gate Area * Shot Speed * 100)
  const actualFillTimeMs = (volume / (gateArea * (shotSpeed * 100))) * 1000;

  // Empirical recommended maximum fill time based on wall thickness (NADCA guidelines approx)
  // Max Fill Time (ms) ≈ K * T^2 where T is thickness in mm, but practically it's more linear for thin walls
  // Let's use a standard approximation: Max Time (ms) = 15 * thickness + 10
  const maxRecommendedFillTime = (15 * thickness) + 5; 
  
  // Percent of recommended time
  const fillTimeRatio = actualFillTimeMs / maxRecommendedFillTime;

  const getStatus = () => {
    if (fillTimeRatio > 1.2) return 'danger';
    if (fillTimeRatio > 1.0) return 'warning';
    if (actualFillTimeMs < 10) return 'warning'; // Too fast, air entrapment
    return 'optimal';
  };

  const status = getStatus();

  const getStatusColor = () => {
    if (status === 'danger') return 'text-[#FF4444]';
    if (status === 'warning') return 'text-[#F27D26]';
    return 'text-[#44FF44]';
  };

  const getMessage = () => {
    if (actualFillTimeMs < 10) return 'Warning: Extremely fast fill time (<10ms). Very high risk of air entrapment, dieseling, and gate erosion. Consider larger gate or slower shot.';
    if (fillTimeRatio > 1.2) return `Danger: Fill time (${actualFillTimeMs.toFixed(1)}ms) significantly exceeds the maximum recommended (${maxRecommendedFillTime.toFixed(1)}ms) for a ${thickness}mm wall. High risk of cold shuts and non-fill.`;
    if (fillTimeRatio > 1.0) return 'Warning: Fill time is slightly longer than recommended. May require higher die temperatures to prevent premature freezing.';
    return 'Optimal fill time. Ensures complete cavity filling before metal solidifies.';
  };

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Cavity Fill Time Analysis</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Avg Wall Thickness</span>
                <span className="font-mono text-[#F27D26] text-xs">{thickness.toFixed(1)} mm</span>
              </label>
              <input type="range" min="0.5" max="6.0" step="0.1" value={thickness} onChange={(e) => setThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Part Volume</span>
                <span className="font-mono text-[#F27D26] text-xs">{volume} cm³</span>
              </label>
              <input type="range" min="50" max="1000" step="10" value={volume} onChange={(e) => setVolume(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Gate Area</span>
                  <span className="font-mono text-[#F27D26] text-xs">{gateArea.toFixed(1)} cm²</span>
                </label>
                <input type="range" min="0.5" max="20" step="0.5" value={gateArea} onChange={(e) => setGateArea(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Plunger Speed</span>
                  <span className="font-mono text-[#F27D26] text-xs">{shotSpeed.toFixed(1)} m/s</span>
                </label>
                <input type="range" min="0.5" max="8.0" step="0.1" value={shotSpeed} onChange={(e) => setShotSpeed(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-[#16191E] border border-[#2D3139] p-4 text-center relative overflow-hidden">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Actual Fill Time</div>
              <div className={`font-mono text-3xl ${getStatusColor()}`}>{actualFillTimeMs.toFixed(1)} <span className="text-sm text-[#8E9299]">ms</span></div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-4 text-center">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Max Recommended</div>
              <div className="font-mono text-3xl text-[#E0E0E0]">{maxRecommendedFillTime.toFixed(1)} <span className="text-sm text-[#8E9299]">ms</span></div>
            </div>
          </div>

          <div className="mt-4 p-4 bg-[#16191E] border border-[#2D3139]">
            <div className={`flex items-start gap-3 ${getStatusColor()}`}>
              {status === 'optimal' ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
              <p className="text-sm font-medium leading-relaxed text-[#8E9299]">{getMessage()}</p>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col border-l border-[#2D3139] pl-8">
           <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Thermodynamic Fill Window</div>
           
           <div className="relative w-full h-64 border border-[#2D3139] bg-[#0F1115] flex flex-col items-center justify-center p-4">
             {/* Target Zone Background */}
             <div className="absolute left-10 right-4 top-4 bottom-10 border-l border-b border-[#2D3139]" />
             
             {/* Threshold Line for Max Fill Time */}
             <div className="absolute left-10 right-4 border-t border-dashed border-[#F27D26] opacity-50" style={{ bottom: `${(maxRecommendedFillTime / 100) * 80 + 10}%` }}>
               <span className="absolute -top-4 right-2 text-[8px] text-[#F27D26] font-mono">Max Fill Time</span>
             </div>

             {/* Bar Chart Visualization */}
             <div className="absolute left-20 bottom-10 w-24 border border-[#2D3139] bg-[#16191E] flex flex-col justify-end" style={{ height: '80%' }}>
               <motion.div 
                 className={`${status === 'danger' ? 'bg-[#FF4444]' : status === 'warning' ? 'bg-[#F27D26]' : 'bg-[#44FF44]'}`}
                 animate={{ height: `${Math.min((actualFillTimeMs / 100) * 100, 100)}%` }}
                 transition={{ type: 'spring', stiffness: 50, damping: 10 }}
                 style={{ width: '100%', opacity: 0.8 }}
               />
             </div>

             <div className="absolute left-20 bottom-4 w-24 text-center text-[9px] text-gray-500 font-mono">ACTUAL (ms)</div>
             <div className="absolute left-4 bottom-4 text-[9px] text-gray-500 font-mono">0ms</div>
             <div className="absolute left-2 top-4 text-[9px] text-gray-500 font-mono">100ms</div>
             
             {/* Dynamic Filling Animation overlaying bar */}
             <div className="absolute left-48 bottom-10 w-24 border-2 border-[#2D3139] rounded-sm overflow-hidden" style={{ height: '80%' }}>
               <motion.div 
                 className="w-full bg-gradient-to-t from-[#F27D26] to-[#FF4444] origin-bottom"
                 animate={{ scaleY: [0, 1] }}
                 transition={{ repeat: Infinity, duration: actualFillTimeMs / 1000 * 5, ease: 'linear' }}
                 style={{ height: '100%' }}
               />
               {/* Freezing visual if too slow */}
               {status === 'danger' && (
                 <motion.div 
                   className="absolute top-0 w-full bg-[#3D4149] opacity-80"
                   animate={{ height: ['0%', '100%'] }}
                   transition={{ repeat: Infinity, duration: maxRecommendedFillTime / 1000 * 5, ease: 'linear' }}
                 />
               )}
             </div>
             <div className="absolute left-48 bottom-4 w-24 text-center text-[9px] text-gray-500 font-mono">CAVITY</div>

             {status === 'danger' && (
               <div className="absolute top-8 right-8 flex items-center gap-2 bg-[#0F1115] p-2 border border-[#FF4444]">
                 <AlertCircle className="w-4 h-4 text-[#FF4444]" />
                 <span className="text-[9px] font-bold text-[#FF4444] uppercase">Solidification Risk</span>
               </div>
             )}
           </div>

           <div className="mt-4 p-3 bg-[#16191E] border border-[#2D3139] flex gap-3 text-sm text-[#8E9299]">
             <Info className="w-4 h-4 text-[#F27D26] shrink-0 mt-0.5" />
             <p>Thin walled parts require extremely fast fill times to ensure the cavity is packed before the molten metal freezes. Increasing wall thickness relaxes this constraint.</p>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Fill Time" howToUse="Input part volume and gate area. Adjust the plunger speed to see the resulting fill time." interpretation="Die casting requires extremely fast fill times (typically 10-100 ms) before the metal freezes. If the fill time is too long, the part will suffer from cold shuts and misruns." />
    </div>
  );
}
