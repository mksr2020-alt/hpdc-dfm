import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

export function CoreDesignWidget() {
  const [diameter, setDiameter] = useState(5.0);
  const [length, setLength] = useState(15.0);
  const [draftAngle, setDraftAngle] = useState(1.5);
  const [rootRadius, setRootRadius] = useState(0.5);
  const [material, setMaterial] = useState('aluminum');

  const maxLDRatios: Record<string, { minDiam: number, maxLD: number, name: string, density: number }> = {
    'aluminum': { minDiam: 3.0, maxLD: 4.0, name: 'Aluminum', density: 2.76 },
    'magnesium': { minDiam: 2.5, maxLD: 4.5, name: 'Magnesium', density: 1.81 },
    'zinc': { minDiam: 1.5, maxLD: 6.0, name: 'Zinc', density: 6.60 }
  };

  const currentMat = maxLDRatios[material];
  const ratio = length / diameter;
  
  const draftRad = draftAngle * Math.PI / 180;
  const tipDiameter = diameter - 2 * length * Math.tan(draftRad);
  const actualTipDiameter = Math.max(0, tipDiameter);

  const baseRadius = diameter / 2;
  const topRad = actualTipDiameter / 2;
  
  let coreVolumeMm3 = (Math.PI / 3) * length * (Math.pow(baseRadius, 2) + baseRadius * topRad + Math.pow(topRad, 2));
  
  // A core pin in the mold creates a hole in the part.
  // The core pin has a root radius where it meets the mold base.
  // This root radius creates a chamfer/fillet at the TOP of the hole in the part.
  // This removes MORE material from the part (it makes the hole opening wider at the top).
  const maxAllowedRadius = (20 - diameter) / 2; // Assuming some flange or just unbounded, but let's just approximate
  
  // Actually, the volume of material removed by the core is the core volume PLUS the volume of the root fillet.
  const filletArea = Math.pow(rootRadius, 2) * (1 - Math.PI / 4);
  const filletCircumference = 2 * Math.PI * (baseRadius + rootRadius / 2);
  const rootFilletVolume = filletArea * filletCircumference;
  
  coreVolumeMm3 += rootFilletVolume;
  
  const weightRemoved = (Math.max(0, coreVolumeMm3) / 1000) * currentMat.density;

  const getStatus = () => {
    if (diameter < currentMat.minDiam) return 'danger';
    if (tipDiameter <= 0) return 'danger';
    if (ratio > currentMat.maxLD) return 'danger';
    if (tipDiameter < 1.0) return 'warning';
    if (ratio > currentMat.maxLD * 0.8) return 'warning';
    if (rootRadius < 0.2) return 'warning';
    return 'optimal';
  };

  const status = getStatus();

  const getMessage = () => {
    if (diameter < currentMat.minDiam) return `Core diameter is too small to cast in ${currentMat.name}. Pins will break. Drill post-casting.`;
    if (tipDiameter <= 0) return 'Draft intersects. Tip diameter reaches 0 or negative. Geometry impossible.';
    if (tipDiameter < 1.0) return 'Core tip is dangerously thin (< 1mm). High risk of breakage and washout under injection pressure.';
    if (ratio > currentMat.maxLD) return `L/D ratio (${ratio.toFixed(1)}) exceeds limit (${currentMat.maxLD}) for ${currentMat.name}. Core pin will likely bend or break.`;
    if (ratio > currentMat.maxLD * 0.8) return `L/D ratio is marginal. Monitor injection speeds and pressures carefully to prevent deflection.`;
    if (rootRadius < 0.2) return 'Root radius is too small. High stress concentration at the base of the pin may lead to fatigue failure.';
    return `Optimal core pin design. Robust proportions with adequate draft and stress relief for ${currentMat.name}.`;
  };

  const scale = 3.5;
  const svgW = 300;
  const svgH = 300;
  
  const cx = svgW / 2;
  const cy = svgH / 2;
  
  const visD = diameter * scale;
  const visL = length * scale;
  const visTip = tipDiameter * scale;
  const visR = rootRadius * scale;
  
  const topY = cy - visL / 2 - 10;
  const bottomY = topY + visL;

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Interactive Core Pin Analyzer</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="flex gap-2 mb-6">
            {Object.keys(maxLDRatios).map((key) => (
              <button
                key={key}
                onClick={() => setMaterial(key)}
                className={`flex-1 py-2 text-[10px] uppercase tracking-widest font-bold border transition-colors ${
                  material === key 
                    ? 'bg-[#F27D26] text-white border-[#F27D26]' 
                    : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'
                }`}
              >
                {maxLDRatios[key].name}
              </button>
            ))}
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Core Diameter (D)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{diameter.toFixed(1)} mm</span>
                </label>
                <input type="range" min="2.0" max="20.0" step="0.5" value={diameter} onChange={(e) => setDiameter(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>

              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Core Length (L)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{length.toFixed(1)} mm</span>
                </label>
                <input type="range" min="5.0" max="60.0" step="1.0" value={length} onChange={(e) => setLength(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Draft Angle</span>
                  <span className="font-mono text-[#F27D26] text-xs">{draftAngle.toFixed(1)}°</span>
                </label>
                <input type="range" min="0" max="5" step="0.1" value={draftAngle} onChange={(e) => setDraftAngle(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
              
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Root Radius (R)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{rootRadius.toFixed(2)} mm</span>
                </label>
                <input type="range" min="0" max="3" step="0.1" value={rootRadius} onChange={(e) => setRootRadius(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">L/D Ratio</div>
              <div className={`font-mono text-xl ${ratio > currentMat.maxLD ? 'text-[#FF4444]' : 'text-[#44FF44]'}`}>
                {ratio.toFixed(1)}:1
              </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Tip Dia.</div>
              <div className={`font-mono text-xl ${tipDiameter < 1.0 ? 'text-[#FF4444]' : 'text-[#E0E0E0]'}`}>
                {Math.max(0, tipDiameter).toFixed(1)} mm
              </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Saved Wt.</div>
              <div className="font-mono text-lg text-[#44FF44]" title="Mass removed by this core">
                -{weightRemoved.toFixed(1)} g
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-[#16191E] border border-[#2D3139]">
            <p className="text-sm text-[#8E9299]">
              {getMessage()}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border-l border-[#2D3139] pl-8">
          <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Pin Profile & Deflection Risk</div>
          
          <div className="relative w-full h-full min-h-[300px] bg-[#0F1115] border border-[#2D3139] flex items-center justify-center overflow-hidden">
            <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1A1D23" strokeWidth="1"/>
                </pattern>
                <pattern id="hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#252A33" strokeWidth="2" />
                </pattern>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#8E9299" />
                </marker>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <g>
                {/* Die block base */}
                <path d={`M 0 0 L ${svgW} 0 L ${svgW} ${topY} L 0 ${topY} Z`} fill="url(#hatch)" stroke="#3D4149" strokeWidth="2" />
                
                {/* Core Pin */}
                {tipDiameter > 0 ? (
                  <motion.g
                    style={{ originX: `${cx}px`, originY: `${topY}px` }}
                    animate={{ 
                      rotate: ratio > currentMat.maxLD * 0.8 ? [0, 2, -2, 0] : 0,
                      x: ratio > currentMat.maxLD ? [0, 2, -2, 0] : 0
                    }}
                    transition={{ repeat: Infinity, duration: 0.1 }}
                  >
                    <path
                      d={`
                        M ${cx - visD/2 - visR} ${topY}
                        Q ${cx - visD/2} ${topY} ${cx - visD/2} ${topY + visR}
                        L ${cx - visTip/2} ${bottomY}
                        L ${cx + visTip/2} ${bottomY}
                        L ${cx + visD/2} ${topY + visR}
                        Q ${cx + visD/2} ${topY} ${cx + visD/2 + visR} ${topY}
                        Z
                      `}
                      fill="#0F1115"
                      stroke="#F27D26"
                      strokeWidth="2"
                    />
                  </motion.g>
                ) : (
                  <text x={cx} y={cy} fill="#FF4444" fontSize="12" textAnchor="middle">Invalid Draft (Tip ≤ 0)</text>
                )}

                {/* Dimensions */}
                {tipDiameter > 0 && (
                  <>
                    {/* D */}
                    <line x1={cx - visD/2} y1={topY + 15 + visR} x2={cx + visD/2} y2={topY + 15 + visR} stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                    <text x={cx} y={topY + 25 + visR} fill="#F27D26" fontSize="10" textAnchor="middle" fontFamily="monospace">D</text>

                    {/* Tip */}
                    <line x1={cx - visTip/2} y1={bottomY - 15} x2={cx + visTip/2} y2={bottomY - 15} stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                    <text x={cx} y={bottomY - 20} fill="#F27D26" fontSize="10" textAnchor="middle" fontFamily="monospace">Tip</text>

                    {/* L */}
                    <line x1={cx + Math.max(visD, visTip)/2 + 20} y1={topY} x2={cx + Math.max(visD, visTip)/2 + 20} y2={bottomY} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                    <text x={cx + Math.max(visD, visTip)/2 + 25} y={(topY + bottomY)/2} fill="#44FF44" fontSize="10" alignmentBaseline="middle" fontFamily="monospace">L</text>
                  </>
                )}

                {/* Risk Indicators */}
                {ratio > currentMat.maxLD * 0.8 && tipDiameter > 0 && (
                  <g>
                    {/* Bending force arrows */}
                    <motion.path 
                      d={`M ${cx - visD/2 - 40} ${(topY + bottomY)/2} L ${cx - visD/4} ${(topY + bottomY)/2}`} 
                      stroke="#FF4444" 
                      strokeWidth="2" 
                      markerEnd="url(#arrow)" 
                      opacity="0.7" 
                      animate={{ x: [0, 10, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8 }}
                    />
                    <text x={cx - visD/2 - 45} y={(topY + bottomY)/2 + 3} fill="#FF4444" fontSize="10" textAnchor="end">Flow Force</text>
                    
                    {/* Bending ghost */}
                    <path
                      d={`
                        M ${cx - visD/2} ${topY + visR}
                        Q ${cx + 10} ${(topY + bottomY)/2} ${cx - visTip/2 + 15} ${bottomY}
                        L ${cx + visTip/2 + 15} ${bottomY}
                        Q ${cx + visD/2 + 10} ${(topY + bottomY)/2} ${cx + visD/2} ${topY + visR}
                      `}
                      fill="none"
                      stroke="#FF4444"
                      strokeWidth="1"
                      strokeDasharray="4,4"
                      opacity="0.5"
                    />
                  </g>
                )}
                
                {rootRadius < 0.2 && tipDiameter > 0 && (
                   <motion.circle cx={cx - visD/2} cy={topY} r="10" fill="#FF4444" opacity="0.6" filter="blur(3px)" animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} />
                )}
              </g>
            </svg>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Core Design" howToUse="Adjust core length, diameter, and draft angle. Toggle core cooling." interpretation="Long, thin cores are susceptible to deflection from metal injection pressure and can overheat. The L/D (length-to-diameter) ratio should ideally be kept below 4:1 for unsupported blind cores." />
    </div>
  );
}

