import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

export function HolesWidget() {
  const [holeDiameter, setHoleDiameter] = useState(4.0); // mm
  const [holeDepth, setHoleDepth] = useState(15.0); // mm
  const [draftAngle, setDraftAngle] = useState(1.0); // degrees
  const [bottomRadius, setBottomRadius] = useState(0.5); // mm
  const [material, setMaterial] = useState('aluminum');

  const maxLDRatios: Record<string, { minDiam: number, maxLD: number, name: string, density: number }> = {
    'aluminum': { minDiam: 3.0, maxLD: 4.0, name: 'Aluminum', density: 2.76 },
    'magnesium': { minDiam: 2.5, maxLD: 4.5, name: 'Magnesium', density: 1.81 },
    'zinc': { minDiam: 1.5, maxLD: 6.0, name: 'Zinc', density: 6.60 }
  };

  const currentMat = maxLDRatios[material];
  const ldRatio = holeDepth / holeDiameter;

  const draftRad = draftAngle * Math.PI / 180;
  const bottomDiameter = holeDiameter - 2 * holeDepth * Math.tan(draftRad);
  const actualBottomDiameter = Math.max(0, bottomDiameter);
  
  const topRadius = holeDiameter / 2;
  const botRadius = actualBottomDiameter / 2;
  
  // Volume of conical frustum
  let holeVolumeMm3 = (Math.PI / 3) * holeDepth * (Math.pow(topRadius, 2) + topRadius * botRadius + Math.pow(botRadius, 2));
  
  // Adjust for bottom radius (it removes material from the part, so adds volume to the hole)
  // Actually, a bottom radius on the hole means the mold pin has a rounded tip.
  // A square tip would remove more material. A rounded tip removes LESS material from the part.
  // Wait, if the hole has a bottom radius, the mold pin is rounded.
  // A sharp pin removes a cylinder. A rounded pin leaves some material in the corners.
  // Volume of the corner fillets left behind by the rounded pin:
  const maxAllowedRadius = botRadius;
  const effectiveRadius = Math.min(bottomRadius, maxAllowedRadius);
  
  // The rounded tip is a torus of revolution + a cylinder in the middle, or just subtract the ring of material missing from a sharp corner.
  // Missing material from sharp corner = (1 - PI/4) * R^2 * 2 * PI * (botRadius - R) 
  // + some volume for the center if it's fully spherical, but let's approximate.
  // A simpler way: ring volume = Area * path length (Pappus centroid theorem)
  // Area of corner = R^2 - PI/4 * R^2 = R^2 * (1 - PI/4)
  // Centroid of corner is approx at (botRadius - R + 0.223*R). Let's just use circumference at (botRadius - R/2).
  const cornerArea = Math.pow(effectiveRadius, 2) * (1 - Math.PI / 4);
  const cornerCircumference = 2 * Math.PI * Math.max(0, botRadius - effectiveRadius / 2);
  const roundedTipMissingVolume = cornerArea * cornerCircumference;
  
  holeVolumeMm3 -= roundedTipMissingVolume;
  
  const weightRemoved = (Math.max(0, holeVolumeMm3) / 1000) * currentMat.density;

  const getStatus = () => {
    if (holeDiameter < currentMat.minDiam) return 'danger';
    if (bottomDiameter <= 0) return 'danger';
    if (ldRatio > currentMat.maxLD) return 'danger';
    if (bottomDiameter < 1.0) return 'warning';
    if (ldRatio > currentMat.maxLD * 0.8) return 'warning';
    if (bottomRadius < 0.2) return 'warning';
    return 'optimal';
  };

  const status = getStatus();

  const getStatusColor = () => {
    switch(status) {
      case 'optimal': return 'text-[#44FF44]';
      case 'warning': return 'text-[#F27D26]';
      case 'danger': return 'text-[#FF4444]';
    }
  };

  const getMessage = () => {
    if (holeDiameter < currentMat.minDiam) return `Diameter is too small to cast in ${currentMat.name}. Pins will break. Drill post-casting.`;
    if (bottomDiameter <= 0) return 'Hole draft intersects. Bottom diameter reaches 0 or negative. Geometry impossible to cast.';
    if (bottomDiameter < 1.0) return 'Hole bottom is very narrow (< 1mm). Core pin tip may wash out or break rapidly.';
    if (ldRatio > currentMat.maxLD) return `L/D ratio (${ldRatio.toFixed(1)}) exceeds limit (${currentMat.maxLD}) for ${currentMat.name}. Core pin bending risk is severe.`;
    if (ldRatio > currentMat.maxLD * 0.8) return `L/D ratio is marginal. Core pin may wash out over time. Use step core if possible.`;
    if (bottomRadius < 0.2) return 'Bottom radius is too sharp. Can cause stress cracking in the cast part and wear on the core pin.';
    return `Optimal hole design. Core pin should have sufficient strength to resist injection pressure.`;
  };

  const scale = 4;
  const svgW = 250;
  const svgH = 300;
  const cx = svgW / 2;
  const topY = 40;
  
  const visD = holeDiameter * scale;
  const visL = holeDepth * scale;
  const visBot = Math.max(0.01, bottomDiameter * scale);
  const visR = Math.min(bottomRadius * scale, visBot / 2);
  
  const bottomY = topY + visL;

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Hole & Core Feasibility</h3>
      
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

          <div className="space-y-4">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Top Diameter (D)</span>
                <span className="font-mono text-[#F27D26] text-xs">{holeDiameter.toFixed(1)} mm</span>
              </label>
              <input type="range" min="1" max="20" step="0.5" value={holeDiameter} onChange={(e) => setHoleDiameter(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Hole Depth (L)</span>
                <span className="font-mono text-[#F27D26] text-xs">{holeDepth.toFixed(1)} mm</span>
              </label>
              <input type="range" min="2" max="60" step="1" value={holeDepth} onChange={(e) => setHoleDepth(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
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
                  <span>Bottom Radius (R)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{bottomRadius.toFixed(2)} mm</span>
                </label>
                <input type="range" min="0" max="3" step="0.1" value={bottomRadius} onChange={(e) => setBottomRadius(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>
          </div>

          <div className="flex gap-4 mb-6 mt-6">
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">L/D Ratio</div>
              <div className={`font-mono text-lg ${getStatusColor()}`}>{ldRatio.toFixed(2)}</div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Bot Dia.</div>
              <div className={`font-mono text-lg ${bottomDiameter < 1.0 ? 'text-[#FF4444]' : 'text-[#E0E0E0]'}`}>{bottomDiameter.toFixed(1)} mm</div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Saved Wt.</div>
              <div className="font-mono text-lg text-[#44FF44]" title="Mass removed by this hole">
                -{weightRemoved.toFixed(1)} g
              </div>
            </div>
          </div>

          <div className="p-4 bg-[#16191E] border border-[#2D3139]">
            <div className={`flex items-start gap-3 ${getStatusColor()}`}>
              {status === 'optimal' ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
              <div>
                <p className="font-bold text-[10px] uppercase tracking-widest">{status}</p>
                <p className="text-[#8E9299] text-sm mt-1 leading-relaxed">{getMessage()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border-l border-[#2D3139] pl-8">
          <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Hole Profile (Cross Section)</div>
          
          <div className="relative w-full h-full min-h-[300px] bg-[#0F1115] border border-[#2D3139] flex items-center justify-center overflow-hidden">
            <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="part-clip">
                  <path
                    d={`
                      M 0 0 L ${svgW} 0 L ${svgW} ${svgH} L 0 ${svgH} Z
                      M ${cx - visD/2} ${topY}
                      L ${cx - visBot/2} ${bottomY - visR}
                      Q ${cx - visBot/2} ${bottomY} ${cx - visBot/2 + visR} ${bottomY}
                      L ${cx + visBot/2 - visR} ${bottomY}
                      Q ${cx + visBot/2} ${bottomY} ${cx + visBot/2} ${bottomY - visR}
                      L ${cx + visD/2} ${topY}
                      Z
                    `}
                    clipRule="evenodd"
                  />
                </clipPath>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1A1D23" strokeWidth="1"/>
                </pattern>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#8E9299" />
                </marker>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <g>
                {/* Solid Part Material */}
                {bottomDiameter > 0 ? (
                  <>
                    <path
                      d={`
                        M 0 0 L ${svgW} 0 L ${svgW} ${svgH} L 0 ${svgH} Z
                        M ${cx - visD/2} ${topY}
                        L ${cx - visBot/2} ${bottomY - visR}
                        Q ${cx - visBot/2} ${bottomY} ${cx - visBot/2 + visR} ${bottomY}
                        L ${cx + visBot/2 - visR} ${bottomY}
                        Q ${cx + visBot/2} ${bottomY} ${cx + visBot/2} ${bottomY - visR}
                        L ${cx + visD/2} ${topY}
                        Z
                      `}
                      fill="#252A33"
                      fillRule="evenodd"
                      stroke="#8E9299"
                      strokeWidth="1"
                    />
                    
                    {/* Metal Flow Animation */}
                    <motion.rect
                      x={0} y={0} width={svgW} height={svgH}
                      fill="#F27D26"
                      opacity={0.3}
                      clipPath="url(#part-clip)"
                      style={{ originY: "100%" }}
                      animate={{ scaleY: [0, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "easeIn" }}
                    />
                    
                    {/* Core Pin (Simulation during filling) */}
                    <motion.path
                      d={`
                        M ${cx - visD/2} ${topY}
                        L ${cx - visBot/2} ${bottomY - visR}
                        Q ${cx - visBot/2} ${bottomY} ${cx - visBot/2 + visR} ${bottomY}
                        L ${cx + visBot/2 - visR} ${bottomY}
                        Q ${cx + visBot/2} ${bottomY} ${cx + visBot/2} ${bottomY - visR}
                        L ${cx + visD/2} ${topY}
                        Z
                      `}
                      fill="none"
                      stroke="#E0E0E0"
                      strokeWidth="2"
                      opacity={0.8}
                      style={{ originX: `${cx}px`, originY: `${topY}px` }}
                      animate={status === 'danger' ? { rotate: [0, 2, -2, 0] } : status === 'warning' ? { rotate: [0, 0.5, -0.5, 0] } : { rotate: 0 }}
                      transition={{ repeat: Infinity, duration: 0.1 }}
                    />
                  </>
                ) : (
                  <text x={cx} y={svgH/2} fill="#FF4444" fontSize="12" textAnchor="middle">Invalid Draft (Bottom ≤ 0)</text>
                )}

                {/* Dimensions */}
                {bottomDiameter > 0 && (
                  <>
                    {/* D */}
                    <line x1={cx - visD/2} y1={topY - 15} x2={cx + visD/2} y2={topY - 15} stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                    <text x={cx} y={topY - 20} fill="#F27D26" fontSize="10" textAnchor="middle">D</text>

                    {/* Bottom */}
                    <line x1={cx - visBot/2 + visR} y1={bottomY + 15} x2={cx + visBot/2 - visR} y2={bottomY + 15} stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                    <text x={cx} y={bottomY + 25} fill="#F27D26" fontSize="10" textAnchor="middle">Bot</text>

                    {/* L */}
                    <line x1={cx - Math.max(visD, visBot)/2 - 20} y1={topY} x2={cx - Math.max(visD, visBot)/2 - 20} y2={bottomY} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                    <text x={cx - Math.max(visD, visBot)/2 - 25} y={(topY + bottomY)/2} fill="#44FF44" fontSize="10" textAnchor="end" alignmentBaseline="middle">L</text>
                  </>
                )}

                {/* Washout/Stress Risk */}
                {bottomRadius < 0.2 && bottomDiameter > 0 && (
                  <g>
                    <circle cx={cx - visBot/2} cy={bottomY} r="8" fill="#FF4444" opacity="0.6" filter="blur(3px)" />
                    <circle cx={cx + visBot/2} cy={bottomY} r="8" fill="#FF4444" opacity="0.6" filter="blur(3px)" />
                  </g>
                )}
                
                {ldRatio > currentMat.maxLD && bottomDiameter > 0 && (
                  <text x={cx} y={(topY + bottomY)/2} fill="#FF4444" fontSize="10" fontStyle="italic" textAnchor="middle" opacity="0.8">
                    High Pin Deflection Risk
                  </text>
                )}
              </g>
            </svg>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Holes" howToUse="Adjust hole diameter, depth, and whether it is a through or blind hole." interpretation="Casting small or deep holes requires thin core pins that can bend or break. For deep holes (L/D > 4), it is often cheaper to cast a shallow dimple and drill the hole later." />
    </div>
  );
}
