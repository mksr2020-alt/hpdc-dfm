import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, ArrowDown } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type MaterialType = 'aluminum' | 'magnesium' | 'zinc';

export function RibDesignWidget() {
  const [baseThickness, setBaseThickness] = useState(3.0);
  const [ribThickness, setRibThickness] = useState(1.5);
  const [ribHeight, setRibHeight] = useState(12.0);
  const [draftAngle, setDraftAngle] = useState(1.5);
  const [rootRadius, setRootRadius] = useState(0.5);
  const [ribSpacing, setRibSpacing] = useState(25.0); // Spacing between ribs
  const [material, setMaterial] = useState<MaterialType>('aluminum');
  const [simulateLoad, setSimulateLoad] = useState(false);

  const materialProps = {
    aluminum: { name: 'Aluminum', density: 2.76, modulus: 71 }, // GPa
    magnesium: { name: 'Magnesium', density: 1.81, modulus: 45 },
    zinc: { name: 'Zinc', density: 6.60, modulus: 96 }
  };

  const thicknessRatio = ribThickness / baseThickness;
  const heightRatio = ribHeight / baseThickness;
  
  // Calculate tip thickness
  const draftRad = draftAngle * Math.PI / 180;
  const tipLossPerSide = ribHeight * Math.tan(draftRad);
  const tipThickness = ribThickness - 2 * tipLossPerSide;
  
  // Weight calculations per 10cm length
  const extrusionLength = 100; // mm
  const trapezoidArea = 0.5 * (ribThickness + tipThickness) * ribHeight;
  const filletArea = 2 * (1 - Math.PI / 4) * Math.pow(rootRadius, 2);
  const totalRibArea = trapezoidArea + filletArea;
  
  const addedVolumeCm3 = (totalRibArea * extrusionLength) / 1000;
  const addedWeight = addedVolumeCm3 * materialProps[material].density;

  // Moment of Inertia (Ixx) calculation for T-section
  // Base plate area (effective width = rib spacing)
  const a1 = ribSpacing * baseThickness;
  const y1 = baseThickness / 2;
  
  // Rib area (approximated as rectangle using avg thickness for simplicity in Ixx)
  const avgRibThick = (ribThickness + Math.max(0, tipThickness)) / 2;
  const a2 = avgRibThick * ribHeight;
  const y2 = baseThickness + (ribHeight / 2);
  
  const totalArea = a1 + a2;
  const yCentroid = (a1 * y1 + a2 * y2) / totalArea;
  
  // Ixx calculation
  const ixx1 = (ribSpacing * Math.pow(baseThickness, 3)) / 12 + a1 * Math.pow(yCentroid - y1, 2);
  const ixx2 = (avgRibThick * Math.pow(ribHeight, 3)) / 12 + a2 * Math.pow(y2 - yCentroid, 2);
  const ixxTotal = ixx1 + ixx2;
  
  const ixxBaseOnly = (ribSpacing * Math.pow(baseThickness, 3)) / 12;
  
  const stiffnessRatio = ixxTotal / ixxBaseOnly;
  const weightRatio = totalArea / a1; // (A_base + A_rib) / A_base

  const getStatus = () => {
    if (thicknessRatio > 0.7) return 'danger';
    if (tipThickness < 0.7) return 'danger';
    if (heightRatio > 5) return 'warning';
    if (rootRadius < 0.25 || rootRadius > 1.0) return 'warning';
    if (draftAngle < 1.0) return 'warning';
    if (ribSpacing < ribHeight) return 'warning'; // Ribs too close
    return 'optimal';
  };

  const status = getStatus();

  const getMessage = () => {
    if (thicknessRatio > 0.7) return 'Rib base is too thick relative to base wall. High risk of sink marks and shrinkage porosity on the cosmetic side.';
    if (tipThickness < 0.7) return 'Rib tip is too thin. High risk of short shots, improper filling, or breakage during ejection.';
    if (heightRatio > 5) return 'Rib is too tall. May cause filling issues, trap gas, or require excessive draft reducing tip thickness.';
    if (rootRadius < 0.25) return 'Root radius too small. High stress concentration and poor metal flow into the rib.';
    if (rootRadius > 1.0) return 'Root radius too large. Increases thermal mass at the junction, risking sink marks and voids.';
    if (draftAngle < 1.0) return 'Draft angle is marginal. Risk of sticking, galling, or ejector pin punch-through.';
    if (ribSpacing < ribHeight) return 'Ribs are spaced too closely. Tool steel between ribs may overheat or break (thin steel condition).';
    return 'Optimal rib proportions. Minimizes sink marks while providing maximum structural stiffness.';
  };

  // SVG Drawing variables
  const scale = 5;
  const svgW = 350;
  const svgH = 350;
  
  const baseW = 200;
  const baseH = baseThickness * scale;
  
  const ribW_base = ribThickness * scale;
  const ribH = ribHeight * scale;
  const ribW_tip = tipThickness * scale;
  const radius = rootRadius * scale;
  
  // Center positions
  const cx = svgW / 2;
  const cy = svgH / 2;
  const bottomY = cy + (baseH + ribH) / 2;
  const topOfBase = bottomY - baseH;
  const topOfRib = topOfBase - ribH;

  // Deflection simulation value
  const deflectionAmount = simulateLoad ? Math.max(2, 20 / stiffnessRatio) : 0;

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Advanced Rib Design</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="space-y-6">
            <div className="flex gap-2">
              {(['aluminum', 'magnesium', 'zinc'] as MaterialType[]).map((mat) => (
                <button
                  key={mat}
                  onClick={() => setMaterial(mat)}
                  className={`flex-1 py-1.5 text-[10px] uppercase tracking-widest font-bold border transition-colors ${
                    material === mat 
                      ? 'bg-[#F27D26] text-white border-[#F27D26]' 
                      : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'
                  }`}
                >
                  {mat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Base Wall (W)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{baseThickness.toFixed(1)} mm</span>
                </label>
                <input type="range" min="1.0" max="6.0" step="0.1" value={baseThickness} onChange={(e) => setBaseThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>

              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Rib Base (T)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{ribThickness.toFixed(1)} mm</span>
                </label>
                <input type="range" min="0.5" max="5.0" step="0.1" value={ribThickness} onChange={(e) => setRibThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Rib Height (H)</span>
                <span className="font-mono text-[#F27D26] text-xs">{ribHeight.toFixed(1)} mm</span>
              </label>
              <input type="range" min="2" max="30" step="0.5" value={ribHeight} onChange={(e) => setRibHeight(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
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
                <input type="range" min="0.1" max="2.0" step="0.05" value={rootRadius} onChange={(e) => setRootRadius(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#2D3139]">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Rib Spacing (S)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{ribSpacing.toFixed(1)} mm</span>
                </label>
                <input type="range" min="5" max="100" step="1" value={ribSpacing} onChange={(e) => setRibSpacing(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
              <div className="flex flex-col justify-end gap-2">
                <button 
                  onClick={() => setSimulateLoad(!simulateLoad)}
                  className={`w-full py-2 flex items-center justify-center gap-2 rounded text-[10px] font-bold uppercase tracking-widest transition-colors ${simulateLoad ? 'bg-[#F27D26] text-white' : 'bg-[#2D3139] text-[#E0E0E0] hover:bg-[#3D4149]'}`}
                >
                  <ArrowDown className="w-4 h-4" /> {simulateLoad ? 'Stop Simulation' : 'Simulate Load'}
                </button>
                <a 
                  href={`#section-modulus?profile=t_profile&b=${ribSpacing}&h=${ribHeight + baseThickness}&t=${ribThickness}&mat=${encodeURIComponent(material === 'aluminum' ? 'Aluminium (A380)' : material === 'magnesium' ? 'Magnesium (AZ91D)' : 'Zinc (Zamak 3)')}&m=10&source=rib`} 
                  className="w-full py-2 flex items-center justify-center gap-2 bg-[#2196F3]/10 hover:bg-[#2196F3]/20 border border-[#2196F3]/30 text-[#2196F3] rounded text-[10px] font-bold uppercase tracking-widest transition-colors"
                >
                  View Detailed Analysis
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
            <div className="bg-[#16191E] border border-[#2D3139] p-2 text-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Ratio (T/W)</div>
              <div className={`font-mono text-sm font-bold ${thicknessRatio > 0.7 ? 'text-[#FF4444]' : 'text-[#44FF44]'}`}>
                {thicknessRatio.toFixed(2)}
              </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-2 text-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Tip Thick.</div>
              <div className={`font-mono text-sm font-bold ${tipThickness < 0.7 ? 'text-[#FF4444]' : 'text-[#E0E0E0]'}`}>
                {Math.max(0, tipThickness).toFixed(2)} mm
              </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-2 text-center">
               <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1" title="Relative bending stiffness gain (Ixx)">Stiffness</div>
               <div className="font-mono text-sm font-bold text-[#44FF44]">
                 {stiffnessRatio.toFixed(1)}x
               </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-2 text-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1" title="Relative weight gain">Added Wt</div>
              <div className="font-mono text-sm font-bold text-[#F27D26]">
                 +{(weightRatio * 100 - 100).toFixed(0)}%
              </div>
            </div>
          </div>

          <div className={`mt-6 p-4 border rounded flex items-start gap-3 ${status === 'danger' ? 'bg-[#FF4444]/10 border-[#FF4444]/30' : status === 'warning' ? 'bg-[#F2C94C]/10 border-[#F2C94C]/30' : 'bg-[#44FF44]/10 border-[#44FF44]/30'}`}>
             {status === 'danger' ? (
              <AlertCircle className="w-5 h-5 text-[#FF4444] shrink-0 mt-0.5" />
            ) : status === 'warning' ? (
              <AlertCircle className="w-5 h-5 text-[#F2C94C] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#44FF44] shrink-0 mt-0.5" />
            )}
            <p className="text-xs text-[#E0E0E0]">{getMessage()}</p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border-l border-[#2D3139] pl-8 relative">
          <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
             <span>Cross-Section Profile</span>
             <AnimatePresence>
                {simulateLoad && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[#F27D26]">Bending Simulation Active</motion.span>}
             </AnimatePresence>
          </div>
          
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
              
              {/* Path drawing the cross section */}
              {tipThickness > 0 ? (
                <motion.g 
                  animate={{ y: deflectionAmount }}
                  transition={{ type: "spring", stiffness: 100, damping: 10 }}
                >
                  <path
                    d={`
                      M ${cx - baseW/2} ${bottomY}
                      L ${cx + baseW/2} ${bottomY}
                      L ${cx + baseW/2} ${topOfBase}
                      L ${cx + ribW_base/2 + radius} ${topOfBase}
                      A ${radius} ${radius} 0 0 1 ${cx + ribW_base/2} ${topOfBase - radius}
                      L ${cx + ribW_tip/2} ${topOfRib}
                      L ${cx - ribW_tip/2} ${topOfRib}
                      L ${cx - ribW_base/2} ${topOfBase - radius}
                      A ${radius} ${radius} 0 0 1 ${cx - ribW_base/2 - radius} ${topOfBase}
                      L ${cx - baseW/2} ${topOfBase}
                      Z
                    `}
                    fill="url(#hatch)"
                    stroke="#8E9299"
                    strokeWidth="2"
                  />
                  
                  {/* Dimensions overlays */}
                  {/* Tip Dimension */}
                  <path d={`M ${cx - ribW_tip/2} ${topOfRib - 10} L ${cx + ribW_tip/2} ${topOfRib - 10}`} stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                  <text x={cx} y={topOfRib - 15} fill="#F27D26" fontSize="10" textAnchor="middle" fontFamily="monospace">Tip</text>
                  
                  {/* Base Dimension */}
                  <path d={`M ${cx - ribW_base/2} ${topOfBase + baseH/2} L ${cx + ribW_base/2} ${topOfBase + baseH/2}`} stroke="#F27D26" strokeWidth="1" />
                  <text x={cx} y={topOfBase + baseH/2 + 3} fill="#F27D26" fontSize="10" textAnchor="middle" fontFamily="monospace">T</text>
                  
                  {/* Height Dimension */}
                  <path d={`M ${cx + Math.max(ribW_base/2, ribW_tip/2) + 20 + radius} ${topOfRib} L ${cx + Math.max(ribW_base/2, ribW_tip/2) + 20 + radius} ${topOfBase}`} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                  <text x={cx + Math.max(ribW_base/2, ribW_tip/2) + 25 + radius} y={(topOfRib + topOfBase)/2} fill="#44FF44" fontSize="10" alignmentBaseline="middle" fontFamily="monospace">H</text>

                  {/* Hotspot Simulation */}
                  {thicknessRatio > 0.7 && (
                    <motion.g animate={{ opacity: [0.6, 1, 0.6] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                      <circle cx={cx} cy={topOfBase + baseH/4} r={thicknessRatio * 15} fill="#FF4444" opacity="0.6" filter="blur(6px)" />
                      {/* Sink mark on back */}
                      <path d={`M ${cx - 20} ${bottomY} Q ${cx} ${bottomY - 8} ${cx + 20} ${bottomY}`} fill="none" stroke="#FF4444" strokeWidth="3" opacity="0.8" filter="blur(2px)" />
                    </motion.g>
                  )}
                  
                  {rootRadius > 1.0 && (
                     <motion.g animate={{ opacity: [0.4, 0.8, 0.4] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }}>
                      <circle cx={cx - ribW_base/2} cy={topOfBase} r={rootRadius * scale + 5} fill="#FF4444" opacity="0.4" filter="blur(6px)" />
                      <circle cx={cx + ribW_base/2} cy={topOfBase} r={rootRadius * scale + 5} fill="#FF4444" opacity="0.4" filter="blur(6px)" />
                     </motion.g>
                  )}

                  {rootRadius < 0.25 && (
                    <motion.g animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1 }}>
                      <path d={`M ${cx - ribW_base/2 - 8} ${topOfBase - 4} L ${cx - ribW_base/2 + 4} ${topOfBase + 8}`} stroke="#FF4444" strokeWidth="2" />
                      <path d={`M ${cx + ribW_base/2 - 4} ${topOfBase + 8} L ${cx + ribW_base/2 + 8} ${topOfBase - 4}`} stroke="#FF4444" strokeWidth="2" />
                    </motion.g>
                  )}
                </motion.g>
              ) : (
                <text x={cx} y={cy} fill="#FF4444" fontSize="12" textAnchor="middle">Invalid Geometry (Tip ≤ 0)</text>
              )}
            </svg>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Rib Design" howToUse="Adjust rib thickness, height, and draft. Compare it to the nominal wall thickness." interpretation="Ribs should be 50-70% of the nominal wall thickness. If they are too thick, they cause sink marks on the opposite surface. If they are too thin, they may not fill completely." />
    </div>
  );
}

