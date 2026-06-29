import React, { useState } from 'react';
import { motion } from 'motion/react';
import { WidgetExplanation } from './WidgetExplanation';

export function EdgeDistanceWidget() {
  const [holeDiameter, setHoleDiameter] = useState(6.0); // mm
  const [edgeDistance, setEdgeDistance] = useState(10.0); // mm (Center to edge)
  const [wallThickness, setWallThickness] = useState(3.0); // mm

  // Industry standard: Minimum edge distance (center to edge) should be >= 1.5 * D
  // Or distance from edge of hole to edge of part >= 1.0 * D
  const materialBetween = edgeDistance - (holeDiameter / 2);
  const recommendedMinMaterial = Math.max(wallThickness, holeDiameter * 0.8);

  const getStatus = () => {
    if (materialBetween < recommendedMinMaterial * 0.8) return 'danger';
    if (materialBetween < recommendedMinMaterial) return 'warning';
    return 'optimal';
  };

  const status = getStatus();

  const getStatusColor = () => {
    if (status === 'danger') return 'text-[#FF4444]';
    if (status === 'warning') return 'text-[#F27D26]';
    return 'text-[#44FF44]';
  };

  const getMessage = () => {
    if (materialBetween < recommendedMinMaterial * 0.8) return `High risk of breakout. Material between hole and edge (${materialBetween.toFixed(1)}mm) is critically thin.`;
    if (materialBetween < recommendedMinMaterial) return `Marginal edge distance. May cause distortion or breakout during machining/ejection.`;
    return `Optimal edge distance. Sufficient material to maintain structural integrity and allow machining.`;
  };

  const scale = 8;
  const svgW = 350;
  const svgH = 250;
  const cx = svgW / 2 + 50; // offset right
  const cy = svgH / 2;
  
  const visD = holeDiameter * scale;
  const visDist = edgeDistance * scale;
  const visEdgeX = cx - visDist; // Left edge

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Minimum Edge Distance</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Hole Diameter (D)</span>
                <span className="font-mono text-[#F27D26] text-xs">{holeDiameter.toFixed(1)} mm</span>
              </label>
              <input type="range" min="2.0" max="20.0" step="0.5" value={holeDiameter} onChange={(e) => setHoleDiameter(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Center to Edge Distance</span>
                <span className="font-mono text-[#F27D26] text-xs">{edgeDistance.toFixed(1)} mm</span>
              </label>
              <input type="range" min="3.0" max="30.0" step="0.5" value={edgeDistance} onChange={(e) => setEdgeDistance(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>
            
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Wall Thickness</span>
                <span className="font-mono text-[#F27D26] text-xs">{wallThickness.toFixed(1)} mm</span>
              </label>
              <input type="range" min="1.0" max="10.0" step="0.5" value={wallThickness} onChange={(e) => setWallThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>
          </div>

          <div className="flex gap-4 mt-6">
             <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Edge Material</div>
              <div className={`font-mono text-xl ${getStatusColor()}`}>{materialBetween.toFixed(1)} mm</div>
            </div>
             <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Required Min</div>
              <div className="font-mono text-xl text-[#E0E0E0]">{recommendedMinMaterial.toFixed(1)} mm</div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-[#16191E] border border-[#2D3139]">
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-2 h-2 rounded-full ${status === 'danger' ? 'bg-[#FF4444]' : status === 'warning' ? 'bg-[#F27D26]' : 'bg-[#44FF44]'}`}></div>
              <h4 className={`text-xs font-bold uppercase tracking-widest ${getStatusColor()}`}>
                {status === 'danger' ? 'Breakout Risk' : status === 'warning' ? 'Marginal' : 'Optimal'}
              </h4>
            </div>
            <p className="text-sm text-[#8E9299]">{getMessage()}</p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border-l border-[#2D3139] pl-8">
          <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Top View</div>
          
          <div className="relative w-full h-full min-h-[300px] bg-[#0F1115] border border-[#2D3139] flex items-center justify-center overflow-hidden">
            <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1A1D23" strokeWidth="1"/>
                </pattern>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#8E9299" />
                </marker>
                <clipPath id="edge-clip">
                   <rect x={visEdgeX} y={0} width={svgW - visEdgeX} height={svgH} />
                </clipPath>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <g clipPath="url(#edge-clip)">
                {/* Main Part Body */}
                <rect x={visEdgeX} y={0} width={svgW - visEdgeX} height={svgH} fill="#252A33" stroke="#8E9299" strokeWidth="2" />
                
                {/* Hole */}
                <circle cx={cx} cy={cy} r={visD/2} fill="#0F1115" stroke="#8E9299" strokeWidth="2" />
                
                {/* Crosshairs */}
                <line x1={cx - visD/2 - 10} y1={cy} x2={cx + visD/2 + 10} y2={cy} stroke="#3D4149" strokeWidth="1" strokeDasharray="4,4" />
                <line x1={cx} y1={cy - visD/2 - 10} x2={cx} y2={cy + visD/2 + 10} stroke="#3D4149" strokeWidth="1" strokeDasharray="4,4" />

                {/* Dimensions */}
                {/* Center to Edge */}
                <line x1={visEdgeX} y1={cy - visD/2 - 30} x2={cx} y2={cy - visD/2 - 30} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                <text x={(visEdgeX + cx)/2} y={cy - visD/2 - 35} fill="#44FF44" fontSize="10" textAnchor="middle">Center Dist</text>
                
                {/* Material Between */}
                <line x1={visEdgeX} y1={cy + 10} x2={cx - visD/2} y2={cy + 10} stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                <text x={(visEdgeX + cx - visD/2)/2} y={cy + 25} fill="#F27D26" fontSize="10" textAnchor="middle">Web</text>
                
                {/* Diameter */}
                <line x1={cx - visD/2} y1={cy - visD/2 - 10} x2={cx + visD/2} y2={cy - visD/2 - 10} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                <text x={cx} y={cy - visD/2 - 15} fill="#44FF44" fontSize="10" textAnchor="middle">D</text>

                {/* Breakout crack animation */}
                {status === 'danger' && (
                  <motion.path 
                    d={`M ${visEdgeX} ${cy} L ${visEdgeX + (cx - visEdgeX - visD/2)/2} ${cy - 5} L ${cx - visD/2} ${cy}`} 
                    fill="none" 
                    stroke="#FF4444" 
                    strokeWidth="2"
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                  />
                )}
                
                {/* Stress concentration visualization */}
                {status !== 'optimal' && (
                  <circle cx={cx - visD/2} cy={cy} r={10} fill="#FF4444" opacity="0.4" filter="blur(4px)" />
                )}
              </g>
            </svg>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Edge Distance" howToUse="Adjust the distance from a hole to the edge of the part. Modify the hole diameter." interpretation="Insufficient edge distance leads to breakout or cracking during machining or assembly. The distance should generally be at least 1.5 to 2 times the hole diameter." />
    </div>
  );
}
