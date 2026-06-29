import React, { useState } from 'react';
import { motion } from 'motion/react';
import { WidgetExplanation } from './WidgetExplanation';

export function EjectorPinWidget() {
  const [pinDiameter, setPinDiameter] = useState(4.0); // mm
  const [partWeight, setPartWeight] = useState(250); // grams
  const [draftAngle, setDraftAngle] = useState(1.0); // degrees
  const [depth, setDepth] = useState(20); // mm

  // Ejection force is proportional to part depth and inversely to draft
  // Area of pin = pi * r^2
  const pinArea = Math.PI * Math.pow(pinDiameter / 2, 2);
  const ejectionForce = (partWeight * 0.1) * (depth / 10) * (2 / Math.max(0.5, draftAngle)); // Simplified mock calculation
  const contactStress = ejectionForce / pinArea; // N/mm^2 (MPa) roughly
  
  // Rules of thumb
  // Pin diameter should generally be >= 3mm for aluminum/zinc, ideally >4mm
  // Contact stress shouldn't exceed local yield strength of cast material (e.g., ~150 MPa at ejection temp)
  const maxStress = 100;

  const getStatus = () => {
    if (pinDiameter < 2.5) return 'danger';
    if (contactStress > maxStress) return 'danger';
    if (contactStress > maxStress * 0.7) return 'warning';
    if (pinDiameter < 4.0) return 'warning';
    return 'optimal';
  };

  const status = getStatus();

  const getStatusColor = () => {
    if (status === 'danger') return 'text-[#FF4444]';
    if (status === 'warning') return 'text-[#F27D26]';
    return 'text-[#44FF44]';
  };

  const getMessage = () => {
    if (pinDiameter < 2.5) return 'Ejector pin is too thin. Pin will bend or break under ejection force.';
    if (contactStress > maxStress) return 'High contact stress. Ejector pin will punch into the part (pin push), causing deformation.';
    if (contactStress > maxStress * 0.7) return 'Marginal stress. Consider using larger pins or more pins to distribute the force.';
    if (pinDiameter < 4.0) return 'Pin diameter is marginal. Use stepped pins if space is limited.';
    return 'Optimal ejector pin design. Stress is distributed safely without punching into the cast part.';
  };

  const svgW = 350;
  const svgH = 250;
  const cx = svgW / 2;
  const cy = svgH / 2 + 20;

  const scale = 8;
  const visD = pinDiameter * scale;
  const visDepth = 80;

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Ejector Pin Design</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Pin Diameter (mm)</span>
                <span className="font-mono text-[#F27D26] text-xs">{pinDiameter.toFixed(1)} mm</span>
              </label>
              <input type="range" min="1.0" max="12.0" step="0.5" value={pinDiameter} onChange={(e) => setPinDiameter(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Part Weight (g)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{partWeight.toFixed(0)}</span>
                </label>
                <input type="range" min="50" max="1000" step="50" value={partWeight} onChange={(e) => setPartWeight(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Draft Angle (°)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{draftAngle.toFixed(1)}</span>
                </label>
                <input type="range" min="0" max="5" step="0.5" value={draftAngle} onChange={(e) => setDraftAngle(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>
            
             <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Draw Depth (mm)</span>
                <span className="font-mono text-[#F27D26] text-xs">{depth.toFixed(0)} mm</span>
              </label>
              <input type="range" min="5" max="100" step="5" value={depth} onChange={(e) => setDepth(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>
          </div>

          <div className="flex gap-4 mt-6">
             <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Contact Stress</div>
              <div className={`font-mono text-xl ${contactStress > maxStress ? 'text-[#FF4444]' : 'text-[#44FF44]'}`}>{contactStress.toFixed(1)} MPa</div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-[#16191E] border border-[#2D3139]">
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-2 h-2 rounded-full ${status === 'danger' ? 'bg-[#FF4444]' : status === 'warning' ? 'bg-[#F27D26]' : 'bg-[#44FF44]'}`}></div>
              <h4 className={`text-xs font-bold uppercase tracking-widest ${getStatusColor()}`}>
                {status === 'danger' ? 'High Risk' : status === 'warning' ? 'Marginal' : 'Optimal'}
              </h4>
            </div>
            <p className="text-sm text-[#8E9299]">{getMessage()}</p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border-l border-[#2D3139] pl-8">
          <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Ejection Force Simulation</div>
          
          <div className="relative w-full h-full min-h-[300px] bg-[#0F1115] border border-[#2D3139] flex items-center justify-center overflow-hidden">
            <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1A1D23" strokeWidth="1"/>
                </pattern>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#FF4444" />
                </marker>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <g>
                {/* Part */}
                <motion.path
                  d={`
                    M ${cx - 60} ${cy - 40}
                    L ${cx + 60} ${cy - 40}
                    L ${cx + 60} ${cy}
                    L ${cx - 60} ${cy}
                    Z
                  `}
                  fill="#252A33"
                  stroke="#8E9299"
                  strokeWidth="2"
                  animate={
                    status === 'danger' && contactStress > maxStress
                      ? { y: [-2, -8, -2] }
                      : { y: [-2, -25, -2] }
                  }
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                />

                {/* Ejector Pin */}
                <motion.rect
                  x={cx - visD/2} y={cy} width={visD} height={visDepth}
                  fill="#8E9299" stroke="#E0E0E0" strokeWidth="1"
                  animate={{ y: [0, -20, 0] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                />

                {/* Punch-in / Deformation animation */}
                {contactStress > maxStress && (
                  <motion.path
                    d={`M ${cx - visD/2 - 10} ${cy - 5} Q ${cx} ${cy - 15} ${cx + visD/2 + 10} ${cy - 5}`}
                    fill="none" stroke="#FF4444" strokeWidth="2"
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut", delay: 0.5 }}
                  />
                )}
                
                {/* Breakage risk */}
                {pinDiameter < 2.5 && (
                  <motion.path
                    d={`M ${cx - visD/2 - 5} ${cy + visDepth/2} L ${cx + visD/2 + 5} ${cy + visDepth/2 + 5}`}
                    stroke="#FF4444" strokeWidth="2"
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut", delay: 0.8 }}
                  />
                )}

                {/* Force Vector */}
                <motion.line 
                  x1={cx} y1={cy + visDepth + 30} 
                  x2={cx} y2={cy + visDepth} 
                  stroke="#FF4444" strokeWidth="2" markerEnd="url(#arrow)"
                  animate={{ y1: [cy + visDepth + 10, cy + visDepth + 30, cy + visDepth + 10] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                />
                
                <text x={cx + visD/2 + 15} y={cy + visDepth/2} fill="#E0E0E0" fontSize="10">Pin</text>
                <text x={cx + 70} y={cy - 20} fill="#8E9299" fontSize="10">Casting</text>
              </g>
            </svg>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Ejector Pin" howToUse="Place ejector pins on the part geometry. Observe the ejection force distribution and pin marks." interpretation="Ejector pins must be balanced to prevent part distortion during ejection. Pins leave witness marks, so they should be placed on non-cosmetic or non-functional surfaces." />
    </div>
  );
}
