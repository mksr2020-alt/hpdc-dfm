import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type MaterialType = 'aluminum' | 'magnesium' | 'zinc';

export function GussetDesignWidget() {
  const [baseThickness, setBaseThickness] = useState(3.0);
  const [gussetThickness, setGussetThickness] = useState(1.5);
  const [gussetHeight, setGussetHeight] = useState(15.0);
  const [gussetLength, setGussetLength] = useState(15.0);
  const [draftAngle, setDraftAngle] = useState(1.5);
  const [rootRadius, setRootRadius] = useState(0.5);
  const [gussetSpacing, setGussetSpacing] = useState(30.0);
  const [simulateLoad, setSimulateLoad] = useState(false);
  const [material, setMaterial] = useState<MaterialType>('aluminum');

  const materialProps = {
    aluminum: { name: 'Aluminum', density: 2.76, modulus: 71 },
    magnesium: { name: 'Magnesium', density: 1.81, modulus: 45 },
    zinc: { name: 'Zinc', density: 6.60, modulus: 96 }
  };

  const thicknessRatio = gussetThickness / baseThickness;
  
  // Tip thickness calculation
  const tipLossPerSide = gussetHeight * Math.tan(draftAngle * Math.PI / 180);
  const tipThickness = gussetThickness - 2 * tipLossPerSide;
  
  // Volume and Mass calculation (single gusset)
  const avgThickness = (gussetThickness + Math.max(0, tipThickness)) / 2;
  const gussetArea = 0.5 * gussetHeight * gussetLength;
  
  const filletVolumeMm3 = 2 * (gussetHeight + gussetLength) * (1 - Math.PI / 4) * Math.pow(rootRadius, 2);
  
  const gussetVolumeMm3 = (gussetArea * avgThickness) + filletVolumeMm3;
  const addedWeight = (gussetVolumeMm3 / 1000) * materialProps[material].density;

  // Stiffness ratio calculation at the base (where bending moment is highest)
  // Wall acts as the flange, gusset acts as the web.
  // We assume load is applied to the top of the vertical wall pushing it into the gusset.
  const a1 = gussetSpacing * baseThickness;
  const y1 = baseThickness / 2;
  
  const baseGussetLength = gussetLength; // Length protruding from the wall
  const a2 = gussetThickness * baseGussetLength;
  const y2 = baseThickness + (baseGussetLength / 2);
  
  const totalArea = a1 + a2;
  const yCentroid = (a1 * y1 + a2 * y2) / totalArea;
  
  const ixx1 = (gussetSpacing * Math.pow(baseThickness, 3)) / 12 + a1 * Math.pow(yCentroid - y1, 2);
  const ixx2 = (gussetThickness * Math.pow(baseGussetLength, 3)) / 12 + a2 * Math.pow(y2 - yCentroid, 2);
  const ixxTotal = ixx1 + ixx2;
  
  const ixxBaseOnly = (gussetSpacing * Math.pow(baseThickness, 3)) / 12;
  const stiffnessRatio = ixxTotal / ixxBaseOnly;
  
  const weightRatio = totalArea / a1; // Base cross-section relative weight increase

  const getStatus = () => {
    if (thicknessRatio > 0.8) return 'danger';
    if (tipThickness < 0.7) return 'danger';
    if (rootRadius < 0.25 || rootRadius > 2.0) return 'warning';
    if (thicknessRatio > 0.7) return 'warning';
    if (thicknessRatio < 0.4) return 'warning';
    if (draftAngle < 1.0) return 'warning';
    if (gussetSpacing < gussetThickness * 3) return 'warning'; // Too dense
    return 'optimal';
  };

  const status = getStatus();

  const getStatusColor = () => {
    switch(status) {
      case 'optimal': return 'text-[#44FF44]';
      case 'warning': return 'text-[#F2C94C]';
      case 'danger': return 'text-[#FF4444]';
    }
  };

  const getMessage = () => {
    if (thicknessRatio > 0.8) return 'Gusset is too thick. High risk of severe sink marks and porosity at the base junction.';
    if (tipThickness < 0.7) return 'Gusset tip is too thin. High risk of short shots or breakage during ejection.';
    if (rootRadius < 0.25) return 'Root radius is too small. High stress concentration and poor material flow.';
    if (rootRadius > 2.0) return 'Root radius is too large. Increased risk of sink marks at the root junction.';
    if (thicknessRatio > 0.7) return 'Gusset is slightly thick. Monitor for minor sink marks.';
    if (thicknessRatio < 0.4) return 'Gusset is too thin relative to the base. May cause premature freezing and filling issues.';
    if (draftAngle < 1.0) return 'Draft angle is marginal. Risk of sticking or galling during ejection.';
    if (gussetSpacing < gussetThickness * 3) return 'Gussets are spaced too closely. Causes hot spots in the die and uneven cooling.';
    return 'Optimal gusset proportions. Balances structural support with minimal risk of sink marks.';
  };

  const scale = 5;
  const svgW = 350;
  const svgH = 250;
  
  const visBase = baseThickness * scale;
  const visGussetH = gussetHeight * scale;
  const visGussetL = gussetLength * scale;
  
  const r = rootRadius * scale;
  const hypL = Math.sqrt(visGussetL * visGussetL + visGussetH * visGussetH);
  const ux = visGussetL / hypL;
  const uy = visGussetH / hypL;

  const P1 = { x: 50 + visBase, y: svgH - 50 - visGussetH };
  const P2 = { x: 50 + visBase + visGussetL, y: svgH - 50 };

  const P1_wall = { x: P1.x, y: P1.y - r };
  const P1_hyp = { x: P1.x + r * ux, y: P1.y + r * uy };

  const P2_hyp = { x: P2.x - r * ux, y: P2.y - r * uy };
  const P2_wall = { x: P2.x + r, y: P2.y };

  const vertTopY = Math.min(20, P1.y - r - 10);
  const horizRightX = Math.max(svgW - 20, P2.x + r + 10);
  
  // Deflection amount (simulated bending based on stiffness ratio)
  // Shear transformation on the vertical wall
  const skewAngle = simulateLoad ? Math.max(1, 15 / stiffnessRatio) : 0;

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Gusset Design</h3>
      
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
                  <span>Base Wall (T)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{baseThickness.toFixed(1)} mm</span>
                </label>
                <input type="range" min="1.0" max="6.0" step="0.1" value={baseThickness} onChange={(e) => setBaseThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Gusset Thick. (t)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{gussetThickness.toFixed(1)} mm</span>
                </label>
                <input type="range" min="0.5" max="5.0" step="0.1" value={gussetThickness} onChange={(e) => setGussetThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Height (h)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{gussetHeight.toFixed(1)} mm</span>
                </label>
                <input type="range" min="5.0" max="50.0" step="1.0" value={gussetHeight} onChange={(e) => setGussetHeight(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Length (l)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{gussetLength.toFixed(1)} mm</span>
                </label>
                <input type="range" min="5.0" max="50.0" step="1.0" value={gussetLength} onChange={(e) => setGussetLength(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Draft Angle (°)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{draftAngle.toFixed(1)}°</span>
                </label>
                <input type="range" min="0.0" max="5.0" step="0.5" value={draftAngle} onChange={(e) => setDraftAngle(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Root Rad. (R)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{rootRadius.toFixed(2)} mm</span>
                </label>
                <input type="range" min="0.1" max="3.0" step="0.1" value={rootRadius} onChange={(e) => setRootRadius(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#2D3139]">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Gusset Spacing</span>
                  <span className="font-mono text-[#F27D26] text-xs">{gussetSpacing.toFixed(1)} mm</span>
                </label>
                <input type="range" min="10.0" max="100.0" step="1.0" value={gussetSpacing} onChange={(e) => setGussetSpacing(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
              <div className="flex flex-col justify-end gap-2">
                <button 
                  onClick={() => setSimulateLoad(!simulateLoad)}
                  className={`w-full py-2 flex items-center justify-center gap-2 rounded text-[10px] font-bold uppercase tracking-widest transition-colors ${simulateLoad ? 'bg-[#F27D26] text-white' : 'bg-[#2D3139] text-[#E0E0E0] hover:bg-[#3D4149]'}`}
                >
                  <ArrowRight className="w-4 h-4" /> {simulateLoad ? 'Stop Simulation' : 'Simulate Load'}
                </button>
                <a 
                  href={`#section-modulus?profile=t_profile&b=${gussetSpacing}&h=${gussetLength + baseThickness}&t=${gussetThickness}&mat=${encodeURIComponent(material === 'aluminum' ? 'Aluminium (A380)' : material === 'magnesium' ? 'Magnesium (AZ91D)' : 'Zinc (Zamak 3)')}&m=15&source=gusset`} 
                  className="w-full py-2 flex items-center justify-center gap-2 bg-[#2196F3]/10 hover:bg-[#2196F3]/20 border border-[#2196F3]/30 text-[#2196F3] rounded text-[10px] font-bold uppercase tracking-widest transition-colors"
                >
                  View Detailed Analysis
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
             <div className="bg-[#16191E] border border-[#2D3139] p-2 text-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Ratio (t/T)</div>
              <div className={`font-mono text-sm font-bold ${thicknessRatio > 0.7 ? 'text-[#FF4444]' : 'text-[#44FF44]'}`}>
                {(thicknessRatio * 100).toFixed(0)}%
              </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-2 text-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Tip Thick.</div>
              <div className={`font-mono text-sm font-bold ${tipThickness < 0.7 ? 'text-[#FF4444]' : 'text-[#E0E0E0]'}`}>
                {Math.max(0, tipThickness).toFixed(2)} mm
              </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-2 text-center">
               <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1" title="Relative bending stiffness gain at base (Ixx)">Stiffness</div>
               <div className="font-mono text-sm font-bold text-[#44FF44]">
                 {stiffnessRatio.toFixed(1)}x
               </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-2 text-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1" title="Weight of a single gusset">Added Wt.</div>
              <div className="font-mono text-sm font-bold text-[#F27D26]">
                +{addedWeight.toFixed(1)} g
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-[#16191E] border border-[#2D3139]">
            <div className={`flex items-start gap-3 ${getStatusColor()}`}>
              {status === 'optimal' ? <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" /> : <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />}
              <div>
                <p className="font-bold text-[10px] uppercase tracking-widest">{status}</p>
                <p className="text-[#8E9299] text-sm mt-1 leading-relaxed">{getMessage()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border-l border-[#2D3139] pl-8 relative">
          <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
             <span>Side Profile</span>
             <AnimatePresence>
                {simulateLoad && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[#F27D26]">Lateral Load Simulation Active</motion.span>}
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
              
              <motion.g 
                animate={{ skewX: -skewAngle }}
                style={{ transformOrigin: `50px ${svgH - 50 + visBase}px` }}
                transition={{ type: "spring", stiffness: 100, damping: 10 }}
              >
                {/* Combined Part Profile */}
                {tipThickness > 0 ? (
                  <path 
                    d={`
                      M 50 ${vertTopY}
                      L ${50 + visBase} ${vertTopY}
                      L ${P1_wall.x} ${P1_wall.y}
                      Q ${P1.x} ${P1.y} ${P1_hyp.x} ${P1_hyp.y}
                      L ${P2_hyp.x} ${P2_hyp.y}
                      Q ${P2.x} ${P2.y} ${P2_wall.x} ${P2_wall.y}
                      L ${horizRightX} ${svgH - 50}
                      L ${horizRightX} ${svgH - 50 + visBase}
                      L 50 ${svgH - 50 + visBase}
                      Z
                    `} 
                    fill="url(#hatch)" stroke="#8E9299" strokeWidth="2" strokeLinejoin="round"
                  />
                ) : (
                  <text x={175} y={svgH/2} fill="#FF4444" fontSize="12" textAnchor="middle">Tip Thickness ≤ 0</text>
                )}

                {/* Hotspot animation for thick gusset */}
                {thicknessRatio > 0.8 && (
                  <motion.circle 
                    cx={50 + visBase + 5} cy={svgH - 50 - 5} r={15} 
                    fill="#FF4444" opacity="0.4" filter="blur(4px)"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  />
                )}
                {thicknessRatio > 0.8 && (
                   <path d={`M ${50 + visBase + 15} ${svgH - 50 + 15} Q ${50 + visBase} ${svgH - 50} ${50 + visBase + 15} ${svgH - 50 - 15}`} fill="none" stroke="#F27D26" strokeWidth="3" opacity="0.8" filter="blur(2px)" />
                )}

                {/* Root Radius Hotspots */}
                {rootRadius > 2.0 && (
                  <motion.g animate={{ opacity: [0.4, 0.8, 0.4] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }}>
                    <circle cx={P1.x} cy={P1.y} r={r + 5} fill="#F27D26" opacity="0.4" filter="blur(6px)" />
                    <circle cx={P2.x} cy={P2.y} r={r + 5} fill="#F27D26" opacity="0.4" filter="blur(6px)" />
                  </motion.g>
                )}
                {rootRadius < 0.25 && (
                  <motion.g animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1 }}>
                    <path d={`M ${P1.x - 8} ${P1.y - 4} L ${P1.x + 4} ${P1.y + 8}`} stroke="#FF4444" strokeWidth="2" />
                    <path d={`M ${P2.x - 8} ${P2.y - 4} L ${P2.x + 4} ${P2.y + 8}`} stroke="#FF4444" strokeWidth="2" />
                  </motion.g>
                )}

                {/* Dimensions */}
                {/* Height */}
                <line x1={40} y1={svgH - 50 - visGussetH} x2={40} y2={svgH - 50} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                <text x={30} y={svgH - 50 - visGussetH/2} fill="#44FF44" fontSize="10" textAnchor="end" alignmentBaseline="middle" fontFamily="monospace">h</text>
                
                {/* Length */}
                <line x1={50 + visBase} y1={svgH - 50 + visBase + 15} x2={50 + visBase + visGussetL} y2={svgH - 50 + visBase + 15} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                <text x={50 + visBase + visGussetL/2} y={svgH - 50 + visBase + 30} fill="#44FF44" fontSize="10" textAnchor="middle" fontFamily="monospace">l</text>
              </motion.g>
            </svg>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Gusset Design" howToUse="Adjust gusset height, thickness, and spacing along a wall or boss." interpretation="Gussets provide structural support to tall features without adding excessive mass. Their thickness should not exceed 75% of the adjoining wall to prevent sink marks." />
    </div>
  );
}
