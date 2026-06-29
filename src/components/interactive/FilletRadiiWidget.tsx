import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type MaterialType = 'aluminum' | 'magnesium' | 'zinc';

export function FilletRadiiWidget() {
  const [innerRadius, setInnerRadius] = useState(1.0);
  const [wallThickness, setWallThickness] = useState(2.0);
  const [material, setMaterial] = useState<MaterialType>('aluminum');

  const materialProps = {
    aluminum: { name: 'Aluminum', density: 2.76 },
    magnesium: { name: 'Magnesium', density: 1.81 },
    zinc: { name: 'Zinc', density: 6.60 }
  };

  // Outer radius should ideally be Inner Radius + Wall Thickness
  const idealOuterRadius = innerRadius + wallThickness;
  const [outerRadius, setOuterRadius] = useState(idealOuterRadius);

  const radiusRatio = innerRadius / wallThickness;
  const wallUniformity = Math.abs((outerRadius - innerRadius) - wallThickness) / wallThickness;
  
  // Calculate corner area (removing outer fillet empty space, adding inner fillet material)
  const sharpCornerArea = Math.pow(wallThickness, 2);
  const outerFilletLoss = (1 - Math.PI/4) * Math.pow(outerRadius, 2);
  const innerFilletGain = (1 - Math.PI/4) * Math.pow(innerRadius, 2);
  
  const cornerArea = sharpCornerArea - outerFilletLoss + innerFilletGain;
  const cornerVolumeMm3 = cornerArea * 100; // 100mm extrusion
  const cornerMass = (cornerVolumeMm3 / 1000) * materialProps[material].density;

  const getStatus = () => {
    if (innerRadius < 0.5) return 'danger';
    if (wallUniformity > 0.2) return 'warning';
    if (radiusRatio < 0.25) return 'warning';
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
    if (innerRadius < 0.5) {
      return 'Sharp corner! Extremely high stress concentration. Will cause premature die cracking (heat checking) and sluggish metal flow.';
    }
    if (wallUniformity > 0.2) {
      return 'Non-uniform wall thickness at the corner. The outer radius should ideally be equal to inner radius plus wall thickness (Ro = Ri + W).';
    }
    if (radiusRatio < 0.25) {
      return 'Inner radius is a bit small relative to wall thickness. Consider increasing to smooth metal flow.';
    }
    return 'Optimal corner design. Reduces stress concentrations and maintains uniform wall thickness minimizing shrinkage.';
  };

  // Vis calculations (scale factor)
  const scale = 12;
  const svgW = 300;
  const svgH = 300;
  
  const w = wallThickness * scale;
  const ri = innerRadius * scale;
  const ro = outerRadius * scale;
  
  // Offset to center the corner visually
  const Ox = 60;
  const Oy = 240;

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Corner Radius Optimizer</h3>
      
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

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Wall Thickness (W)</span>
                <span className="font-mono text-[#F27D26] text-xs">{wallThickness.toFixed(1)} mm</span>
              </label>
              <input
                type="range" min="1.0" max="6.0" step="0.1" value={wallThickness}
                onChange={(e) => {
                  const newW = parseFloat(e.target.value);
                  setWallThickness(newW);
                  setOuterRadius(innerRadius + newW);
                }}
                className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Inner Radius (Ri)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{innerRadius.toFixed(1)} mm</span>
                </label>
                <input
                  type="range" min="0.0" max="5.0" step="0.1" value={innerRadius}
                  onChange={(e) => {
                    const newRi = parseFloat(e.target.value);
                    setInnerRadius(newRi);
                    setOuterRadius(newRi + wallThickness);
                  }}
                  className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
                />
              </div>

              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Outer Radius (Ro)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{outerRadius.toFixed(1)} mm</span>
                </label>
                <input
                  type="range" min="0.0" max="12.0" step="0.1" value={outerRadius}
                  onChange={(e) => setOuterRadius(parseFloat(e.target.value))}
                  className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
                />
              </div>
            </div>
            
            <div className="flex justify-end text-[10px] text-[#44FF44] font-mono mt-2">
              <span>Target Ro = {(innerRadius + wallThickness).toFixed(1)} mm</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-[#16191E] border border-[#2D3139] p-3">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Ri/W Ratio</div>
              <div className={`font-mono text-lg ${radiusRatio < 0.25 ? 'text-[#FF4444]' : 'text-[#44FF44]'}`}>
                {radiusRatio.toFixed(2)}
              </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Deviation</div>
              <div className={`font-mono text-lg ${wallUniformity > 0.2 ? 'text-[#FF4444]' : 'text-[#44FF44]'}`}>
                {(wallUniformity * 100).toFixed(0)}%
              </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Corner Mass</div>
              <div className="font-mono text-lg text-[#F27D26]" title="Mass of this corner junction (10cm)">
                {cornerMass.toFixed(1)} g
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-[#16191E] border border-[#2D3139]">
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
          <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Corner Cross-Section</div>
          
          <div className="relative w-full h-full min-h-[300px] bg-[#0F1115] border border-[#2D3139] flex items-center justify-center overflow-hidden">
            <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1A1D23" strokeWidth="1"/>
                </pattern>
                <pattern id="hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#252A33" strokeWidth="2" />
                </pattern>
                <marker id="arrow-green" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#44FF44" />
                </marker>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <g>
                <path 
                  d={`
                    M ${Ox} 0 
                    L ${Ox} ${Oy - ro} 
                    A ${ro} ${ro} 0 0 0 ${Ox + ro} ${Oy} 
                    L ${svgW} ${Oy} 
                    L ${svgW} ${Oy - w}
                    L ${Ox + w + ri} ${Oy - w}
                    A ${ri} ${ri} 0 0 1 ${Ox + w} ${Oy - w - ri}
                    L ${Ox + w} 0
                    Z
                  `}
                  fill="url(#hatch)"
                  stroke="#8E9299"
                  strokeWidth="2"
                />

                {/* Inner radius center and line */}
                {ri > 0 && (
                  <g stroke="#F27D26" strokeWidth="1">
                    <line x1={Ox + w + ri} y1={Oy - w - ri} x2={Ox + w + ri - ri*0.707} y2={Oy - w - ri + ri*0.707} />
                    <circle cx={Ox + w + ri} cy={Oy - w - ri} r="2" fill="#F27D26" />
                  </g>
                )}

                {/* Outer radius center and line */}
                {ro > 0 && (
                  <g stroke="#F27D26" strokeWidth="1">
                    <line x1={Ox + ro} y1={Oy - ro} x2={Ox + ro - ro*0.707} y2={Oy - ro + ro*0.707} />
                    <circle cx={Ox + ro} cy={Oy - ro} r="2" fill="#F27D26" />
                  </g>
                )}

                {/* Stress concentration simulation */}
                {innerRadius < 0.5 && (
                  <motion.g animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ repeat: Infinity, duration: 1.2 }}>
                    <circle cx={Ox + w} cy={Oy - w} r="15" fill="#FF4444" opacity="0.8" filter="blur(4px)" />
                    <path d={`M ${Ox + w - 10} ${Oy - w - 10} L ${Ox + w + 10} ${Oy - w + 10}`} stroke="#FF4444" strokeWidth="2" />
                  </motion.g>
                )}

                {/* Shrinkage porosity simulation */}
                {wallUniformity > 0.2 && outerRadius < idealOuterRadius && (
                  <motion.circle cx={Ox + w/2 + ri/2} cy={Oy - w/2 - ri/2} r="20" fill="#FF4444" opacity="0.6" filter="blur(6px)" animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.4, 0.7, 0.4] }} transition={{ repeat: Infinity, duration: 1.5 }} />
                )}
              </g>

              {/* Text overlays */}
              {ro > 0 && <text x={Ox + ro - ro*0.707 - 10} y={Oy - ro + ro*0.707 + 10} fill="#F27D26" fontSize="10" fontFamily="monospace">Ro</text>}
              {ri > 0 && <text x={Ox + w + ri - ri*0.707 + 5} y={Oy - w - ri + ri*0.707 - 5} fill="#F27D26" fontSize="10" fontFamily="monospace">Ri</text>}

              <line x1={Ox + w} y1={Oy - w - Math.max(ri, 10) - 20} x2={Ox} y2={Oy - w - Math.max(ri, 10) - 20} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow-green)" markerEnd="url(#arrow-green)" />
              <text x={Ox + w/2} y={Oy - w - Math.max(ri, 10) - 25} fill="#44FF44" fontSize="10" textAnchor="middle" fontFamily="monospace">W</text>
            </svg>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Fillet Radii" howToUse="Adjust inner and outer fillet radii. Observe the stress concentration factor." interpretation="Sharp internal corners create severe stress concentrations, leading to tool wear (heat checking) and part failure. A minimum radius of 1-2mm is recommended everywhere." />
    </div>
  );
}
