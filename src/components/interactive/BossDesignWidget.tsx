import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type MaterialType = 'aluminum' | 'magnesium' | 'zinc';

export function BossDesignWidget() {
  const [outerDiameter, setOuterDiameter] = useState(8.0);
  const [holeDiameter, setHoleDiameter] = useState(4.0);
  const [baseWallThickness, setBaseWallThickness] = useState(2.5);
  const [draftAngle, setDraftAngle] = useState(1.5);
  const [height, setHeight] = useState(15.0);
  const [rootRadius, setRootRadius] = useState(1.0);
  const [material, setMaterial] = useState<MaterialType>('aluminum');

  const materialProps = {
    aluminum: { name: 'Aluminum', density: 2.76 },
    magnesium: { name: 'Magnesium', density: 1.81 },
    zinc: { name: 'Zinc', density: 6.60 }
  };

  const bossWallThickness = (outerDiameter - holeDiameter) / 2;
  const ratio = bossWallThickness / baseWallThickness;
  const rootRatio = rootRadius / baseWallThickness;
  
  // Weight Calculation
  // We approximate the boss volume:
  // Base cylinder area = pi/4 * (OD^2 - ID^2)
  // Draft adds a conical outer surface, decreasing OD from bottom to top. 
  // Let's use average OD for simplicity.
  const draftRad = draftAngle * Math.PI / 180;
  const draftLoss = height * Math.tan(draftRad);
  const topOD = Math.max(holeDiameter + 2, outerDiameter - 2 * draftLoss);
  
  const avgOD = (outerDiameter + topOD) / 2;
  const bossArea = (Math.PI / 4) * (Math.pow(avgOD, 2) - Math.pow(holeDiameter, 2));
  const filletArea = 2 * Math.PI * (outerDiameter/2 + rootRadius) * ((1 - Math.PI/4) * Math.pow(rootRadius, 2)); // Torus fillet approx
  
  const bossVolumeMm3 = bossArea * height + filletArea;
  const addedWeight = (bossVolumeMm3 / 1000) * materialProps[material].density;

  const getStatus = () => {
    if (holeDiameter >= outerDiameter) return 'danger';
    if (ratio > 1.2) return 'danger';
    if (ratio > 0.8) return 'warning';
    if (ratio < 0.5) return 'warning';
    if (height / outerDiameter > 3) return 'warning';
    if (rootRatio > 0.5) return 'warning';
    if (rootRadius < 0.3) return 'danger';
    return 'optimal';
  };

  const status = getStatus();

  const getMessage = () => {
    if (holeDiameter >= outerDiameter) return 'Invalid dimensions. Hole must be smaller than outer diameter.';
    if (ratio > 1.2) return 'Boss wall is much thicker than the base wall. High risk of heavy shrinkage porosity and sink marks on the cosmetic side.';
    if (ratio > 0.8) return 'Boss wall is slightly thick. Consider reducing OD or increasing hole size to maintain uniform wall thickness.';
    if (ratio < 0.5) return 'Boss wall is too thin. May cause short shots, weld line failure, or break during ejection/assembly.';
    if (height / outerDiameter > 3) return 'Boss is too tall relative to its diameter. High risk of deflection. Consider adding supporting ribs/gussets.';
    if (rootRatio > 0.5) return 'Root radius is too large. May cause localized heavy mass, leading to sink marks and porosity.';
    if (rootRadius < 0.3) return 'Root radius is too small. High risk of stress concentration and cracking during ejection.';
    return 'Optimal boss proportions. Minimizes thermal mass, prevents sink marks, and reduces stress concentration.';
  };

  // SVG parameters
  const scale = 4.5;
  const svgW = 300;
  const svgH = 300;
  const cx = svgW / 2;
  const cy = svgH / 2;
  
  const baseH = baseWallThickness * scale;
  const bottomY = cy + (height * scale) / 2 + 10;
  const topOfBase = bottomY - baseH;
  
  const bossH = height * scale;
  const topOfBoss = topOfBase - bossH;
  
  const baseOD = outerDiameter * scale;
  const baseID = holeDiameter * scale;
  
  const visTopOD = Math.max(baseID + 2, baseOD - 2 * (bossH * Math.tan(draftRad)));
  
  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Advanced Boss Design</h3>
      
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
                  <span className="font-mono text-[#F27D26] text-xs">{baseWallThickness.toFixed(1)} mm</span>
                </label>
                <input type="range" min="1.0" max="5.0" step="0.1" value={baseWallThickness} onChange={(e) => setBaseWallThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>

              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Outer Dia (OD)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{outerDiameter.toFixed(1)} mm</span>
                </label>
                <input type="range" min="4.0" max="25.0" step="0.1" value={outerDiameter} onChange={(e) => setOuterDiameter(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Hole Dia (ID)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{holeDiameter.toFixed(1)} mm</span>
                </label>
                <input type="range" min="2.0" max="15.0" step="0.1" value={holeDiameter} onChange={(e) => setHoleDiameter(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>

              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Height (H)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{height.toFixed(1)} mm</span>
                </label>
                <input type="range" min="5" max="40" step="1" value={height} onChange={(e) => setHeight(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Draft</span>
                  <span className="font-mono text-[#F27D26] text-xs">{draftAngle.toFixed(1)}°</span>
                </label>
                <input type="range" min="0" max="5" step="0.5" value={draftAngle} onChange={(e) => setDraftAngle(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Root R</span>
                  <span className="font-mono text-[#F27D26] text-xs">{rootRadius.toFixed(1)} mm</span>
                </label>
                <input type="range" min="0.1" max="5.0" step="0.1" value={rootRadius} onChange={(e) => setRootRadius(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Boss Wall (Tb)</div>
              <div className={`font-mono text-lg ${bossWallThickness <= 0 ? 'text-[#FF4444]' : 'text-[#E0E0E0]'}`}>
                {bossWallThickness.toFixed(2)} mm
              </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Ratio (Tb/W)</div>
              <div className={`font-mono text-lg ${ratio > 0.8 || ratio <= 0 ? 'text-[#FF4444]' : 'text-[#44FF44]'}`}>
                {ratio.toFixed(2)}
              </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Added Wt.</div>
              <div className="font-mono text-lg text-[#F27D26]" title="Weight of a single boss">
                +{addedWeight.toFixed(1)} g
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
          <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Cross-Section View</div>
          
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
              
              {bossWallThickness > 0 ? (
                <>
                  <path
                    d={`
                      M 20 ${bottomY}
                      L ${svgW - 20} ${bottomY}
                      L ${svgW - 20} ${topOfBase}
                      L ${cx + baseOD/2 + rootRadius * scale} ${topOfBase}
                      Q ${cx + baseOD/2} ${topOfBase} ${cx + baseOD/2} ${topOfBase - rootRadius * scale}
                      L ${cx + visTopOD/2} ${topOfBoss}
                      L ${cx + baseID/2} ${topOfBoss}
                      L ${cx + baseID/2} ${topOfBase}
                      L ${cx - baseID/2} ${topOfBase}
                      L ${cx - baseID/2} ${topOfBoss}
                      L ${cx - visTopOD/2} ${topOfBoss}
                      L ${cx - baseOD/2} ${topOfBase - rootRadius * scale}
                      Q ${cx - baseOD/2} ${topOfBase} ${cx - baseOD/2 - rootRadius * scale} ${topOfBase}
                      L 20 ${topOfBase}
                      Z
                    `}
                    fill="url(#hatch)"
                    stroke="#8E9299"
                    strokeWidth="2"
                  />
                  
                  {/* Cored Hole visualization */}
                  <rect x={cx - baseID/2} y={topOfBoss} width={baseID} height={bossH} fill="#0F1115" stroke="#F27D26" strokeWidth="2" strokeDasharray="4,4" />

                  {/* Dimensions */}
                  {/* OD */}
                  <line x1={cx - baseOD/2} y1={bottomY + 15} x2={cx + baseOD/2} y2={bottomY + 15} stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                  <text x={cx} y={bottomY + 25} fill="#F27D26" fontSize="10" textAnchor="middle" fontFamily="monospace">OD</text>

                  {/* ID */}
                  <line x1={cx - baseID/2} y1={topOfBoss - 15} x2={cx + baseID/2} y2={topOfBoss - 15} stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                  <text x={cx} y={topOfBoss - 20} fill="#F27D26" fontSize="10" textAnchor="middle" fontFamily="monospace">ID</text>

                  {/* Height */}
                  <line x1={cx + Math.max(visTopOD, baseOD)/2 + Math.max(rootRadius*scale, 20)} y1={topOfBoss} x2={cx + Math.max(visTopOD, baseOD)/2 + Math.max(rootRadius*scale, 20)} y2={topOfBase} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                  <text x={cx + Math.max(visTopOD, baseOD)/2 + Math.max(rootRadius*scale, 20) + 5} y={(topOfBoss + topOfBase)/2} fill="#44FF44" fontSize="10" alignmentBaseline="middle" fontFamily="monospace">H</text>

                  {/* Hotspots */}
                  {ratio > 1.0 && (
                    <motion.g animate={{ opacity: [0.6, 1, 0.6] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                      <circle cx={cx - baseOD/2 + bossWallThickness*scale/2} cy={topOfBase + baseH/2} r={ratio * 10} fill="#FF4444" opacity="0.6" filter="blur(4px)" />
                      <circle cx={cx + baseOD/2 - bossWallThickness*scale/2} cy={topOfBase + baseH/2} r={ratio * 10} fill="#FF4444" opacity="0.6" filter="blur(4px)" />
                      {/* Sink mark on back */}
                      <path d={`M ${cx - 20} ${bottomY} Q ${cx} ${bottomY - 10} ${cx + 20} ${bottomY}`} fill="none" stroke="#FF4444" strokeWidth="3" opacity="0.8" filter="blur(2px)" />
                    </motion.g>
                  )}

                  {rootRatio > 0.5 && (
                    <motion.g animate={{ opacity: [0.4, 0.8, 0.4] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }}>
                      <circle cx={cx - baseOD/2} cy={topOfBase} r={rootRadius * scale + 5} fill="#FF4444" opacity="0.4" filter="blur(4px)" />
                      <circle cx={cx + baseOD/2} cy={topOfBase} r={rootRadius * scale + 5} fill="#FF4444" opacity="0.4" filter="blur(4px)" />
                      {/* Root sink mark on back */}
                      <path d={`M ${cx - baseOD/2 - 10} ${bottomY} Q ${cx - baseOD/2} ${bottomY - 8} ${cx - baseOD/2 + 10} ${bottomY}`} fill="none" stroke="#F27D26" strokeWidth="3" opacity="0.8" filter="blur(2px)" />
                      <path d={`M ${cx + baseOD/2 - 10} ${bottomY} Q ${cx + baseOD/2} ${bottomY - 8} ${cx + baseOD/2 + 10} ${bottomY}`} fill="none" stroke="#F27D26" strokeWidth="3" opacity="0.8" filter="blur(2px)" />
                    </motion.g>
                  )}

                  {rootRadius < 0.3 && (
                    <motion.g animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1 }}>
                      <path d={`M ${cx - baseOD/2 - 8} ${topOfBase - 4} L ${cx - baseOD/2 + 4} ${topOfBase + 8}`} stroke="#FF4444" strokeWidth="2" />
                      <path d={`M ${cx + baseOD/2 - 4} ${topOfBase + 8} L ${cx + baseOD/2 + 8} ${topOfBase - 4}`} stroke="#FF4444" strokeWidth="2" />
                    </motion.g>
                  )}
                </>
              ) : (
                <text x={cx} y={cy} fill="#FF4444" fontSize="12" textAnchor="middle">Invalid Geometry</text>
              )}
            </svg>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Boss Design" howToUse="Adjust the boss diameter, height, and wall thickness using the controls. Toggle between standard and optimized designs to see the difference." interpretation="A proper boss design prevents sink marks and porosity. The outer diameter should typically be 2 to 2.5 times the hole diameter. Tall bosses require draft angles to ensure proper ejection." />
    </div>
  );
}
