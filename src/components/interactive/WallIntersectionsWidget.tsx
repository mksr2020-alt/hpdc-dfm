import React, { useState } from 'react';
import { motion } from 'motion/react';
import { WidgetExplanation } from './WidgetExplanation';

export function WallIntersectionsWidget() {
  const [wallThickness, setWallThickness] = useState(3.0);
  const [intersectType, setIntersectType] = useState<'T' | 'Y' | 'X'>('T');
  const [filletRadius, setFilletRadius] = useState(1.0);

  // Math for inscribed circle (hot spot)
  let inscribedDiameter = 0;
  if (intersectType === 'T') {
    inscribedDiameter = wallThickness + filletRadius * 0.5; // Approximation for visualization
  } else if (intersectType === 'Y') {
    inscribedDiameter = wallThickness * 1.5 + filletRadius * 0.5; // Y junctions are generally worse than T
  } else if (intersectType === 'X') {
    inscribedDiameter = wallThickness * 1.414 + filletRadius * 0.5; // X junctions create massive hot spots
  }

  const massIncrease = Math.pow(inscribedDiameter / wallThickness, 2);

  const getStatus = () => {
    if (intersectType === 'X') return 'danger';
    if (intersectType === 'Y' && massIncrease > 2.0) return 'danger';
    if (massIncrease > 2.0) return 'warning';
    return 'optimal';
  };

  const status = getStatus();

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Wall Intersections</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Junction Type</label>
                <div className="flex bg-[#0F1115] border border-[#2D3139] rounded overflow-hidden">
                  <button onClick={() => setIntersectType('T')} className={`flex-1 py-2 text-[10px] font-bold uppercase transition-colors ${intersectType === 'T' ? 'bg-[#F27D26] text-black' : 'text-gray-400 hover:bg-[#2D3139]'}`}>T-Jct</button>
                  <button onClick={() => setIntersectType('Y')} className={`flex-1 py-2 text-[10px] font-bold uppercase transition-colors ${intersectType === 'Y' ? 'bg-[#F27D26] text-black' : 'text-gray-400 hover:bg-[#2D3139]'}`}>Y-Jct</button>
                  <button onClick={() => setIntersectType('X')} className={`flex-1 py-2 text-[10px] font-bold uppercase transition-colors ${intersectType === 'X' ? 'bg-[#F27D26] text-black' : 'text-gray-400 hover:bg-[#2D3139]'}`}>X-Jct</button>
                </div>
              </div>
              
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Wall (T)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{wallThickness.toFixed(1)} mm</span>
                </label>
                <input type="range" min="1.0" max="5.0" step="0.1" value={wallThickness} onChange={(e) => setWallThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Fillet Radius (R)</span>
                <span className="font-mono text-[#F27D26] text-xs">{filletRadius.toFixed(1)} mm</span>
              </label>
              <input type="range" min="0.1" max="3.0" step="0.1" value={filletRadius} onChange={(e) => setFilletRadius(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>
          </div>

          <div className="flex gap-4 mt-6">
             <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Local Mass Increase</div>
              <div className={`font-mono text-xl ${status === 'danger' ? 'text-[#FF4444]' : status === 'warning' ? 'text-[#F27D26]' : 'text-[#44FF44]'}`}>
                {((massIncrease - 1) * 100).toFixed(0)}%
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-[#16191E] border border-[#2D3139]">
            <p className="text-sm text-[#8E9299]">
              {intersectType === 'X' ? 'X-junctions create massive thermal hot spots leading to severe porosity and sink marks. Always offset X-junctions into staggered T-junctions.' : 
               intersectType === 'Y' ? 'Y-junctions can cause localized heavy sections. Keep the intersecting angle as close to 90° as possible.' : 
               'T-junctions are the preferred method for intersecting walls. Maintain appropriate fillets to prevent stress concentration without adding too much mass.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border-l border-[#2D3139] pl-8">
          <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Section View</div>
          
          <div className="relative w-full h-full min-h-[300px] bg-[#0F1115] border border-[#2D3139] flex items-center justify-center overflow-hidden">
             <svg width="100%" height="100%" viewBox="0 0 350 250" preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1A1D23" strokeWidth="1"/>
                </pattern>
                <pattern id="hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#3D4149" strokeWidth="1.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <g transform="translate(175, 125)">
                {/* Visual rendering of junctions */}
                {intersectType === 'T' && (
                  <g>
                    <rect x="-100" y={-wallThickness*5} width="200" height={wallThickness*10} fill="#252A33" stroke="#8E9299" strokeWidth="2" />
                    <rect x={-wallThickness*5} y={wallThickness*5} width={wallThickness*10} height="100" fill="#252A33" stroke="#8E9299" strokeWidth="2" />
                    {/* Clean intersection */}
                    <rect x={-wallThickness*5 + 2} y={-wallThickness*5 + 2} width={wallThickness*10 - 4} height={wallThickness*10 - 2} fill="#252A33" />
                  </g>
                )}
                {intersectType === 'X' && (
                  <g>
                    <rect x="-100" y={-wallThickness*5} width="200" height={wallThickness*10} fill="#252A33" stroke="#8E9299" strokeWidth="2" />
                    <rect x={-wallThickness*5} y="-100" width={wallThickness*10} height="200" fill="#252A33" stroke="#8E9299" strokeWidth="2" />
                    <rect x={-wallThickness*5 + 2} y={-wallThickness*5 + 2} width={wallThickness*10 - 4} height={wallThickness*10 - 4} fill="#252A33" />
                  </g>
                )}
                {intersectType === 'Y' && (
                  <g>
                    <rect x="-100" y={-wallThickness*5} width="200" height={wallThickness*10} fill="#252A33" stroke="#8E9299" strokeWidth="2" />
                    <g transform="rotate(45)">
                      <rect x={-wallThickness*5} y={wallThickness*5} width={wallThickness*10} height="100" fill="#252A33" stroke="#8E9299" strokeWidth="2" />
                    </g>
                    <rect x={-wallThickness*6} y={-wallThickness*6} width={wallThickness*12} height={wallThickness*12} fill="#252A33" />
                  </g>
                )}

                {/* Hotspot rendering */}
                <circle cx="0" cy="0" r={inscribedDiameter * 5} fill="none" stroke="#FF4444" strokeWidth="1" strokeDasharray="4,4" />
                <motion.circle 
                  cx="0" cy="0" r={inscribedDiameter * 4} 
                  fill="#FF4444" opacity="0.4" filter="blur(4px)"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                />
              </g>
             </svg>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Wall Intersections" howToUse="Examine T-junctions and X-junctions. Adjust fillets to mitigate mass accumulation." interpretation="Intersections naturally create a thicker mass of metal, causing hotspots. Staggering ribs (converting X-junctions to offset T-junctions) and coring out the center reduces this risk." />
    </div>
  );
}
