import React, { useState } from 'react';
import { motion } from 'motion/react';
import { WidgetExplanation } from './WidgetExplanation';

export function ReliefCoringWidget() {
  const [baseThickness, setBaseThickness] = useState(8.0);
  const [coreWidth, setCoreWidth] = useState(10.0);
  const [coreDepth, setCoreDepth] = useState(5.0);
  const [draftAngle, setDraftAngle] = useState(1.5);
  const [filletRadius, setFilletRadius] = useState(1.0);
  
  const remainingWallBottom = baseThickness - coreDepth;
  
  // Calculate tip width of the core (bottom width) due to draft
  const draftRad = (draftAngle * Math.PI) / 180;
  const draftLossPerSide = coreDepth * Math.tan(draftRad);
  const coreBottomWidth = coreWidth - 2 * draftLossPerSide;

  const massReduction = (coreWidth * coreDepth) / (coreWidth * baseThickness); // simplified

  const getStatus = () => {
    if (remainingWallBottom < 1.5) return 'danger';
    if (coreBottomWidth < 1.0) return 'danger';
    if (remainingWallBottom < 2.0) return 'warning';
    if (draftAngle < 1.0) return 'warning';
    if (filletRadius < 0.5) return 'warning';
    if (coreDepth === 0) return 'warning';
    return 'optimal';
  };

  const status = getStatus();

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Relief Coring Optimization</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Section Thickness (T)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{baseThickness.toFixed(1)} mm</span>
                </label>
                <input type="range" min="4.0" max="20.0" step="0.5" value={baseThickness} onChange={(e) => setBaseThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>

              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Core Width (w)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{coreWidth.toFixed(1)} mm</span>
                </label>
                <input type="range" min="4.0" max="20.0" step="0.5" value={coreWidth} onChange={(e) => setCoreWidth(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Core Depth (d)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{coreDepth.toFixed(1)} mm</span>
                </label>
                <input type="range" min="0" max={baseThickness - 1} step="0.5" value={coreDepth} onChange={(e) => setCoreDepth(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>

              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Draft Angle (°)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{draftAngle.toFixed(1)}°</span>
                </label>
                <input type="range" min="0" max="5.0" step="0.5" value={draftAngle} onChange={(e) => setDraftAngle(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Fillet Radius (R)</span>
                <span className="font-mono text-[#F27D26] text-xs">{filletRadius.toFixed(1)} mm</span>
              </label>
              <input type="range" min="0" max="3.0" step="0.1" value={filletRadius} onChange={(e) => setFilletRadius(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>
          </div>

          <div className="flex gap-4 mt-6">
             <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Remaining Wall (t)</div>
              <div className={`font-mono text-xl ${status === 'danger' && remainingWallBottom < 1.5 ? 'text-[#FF4444]' : status === 'warning' && remainingWallBottom < 2.0 ? 'text-[#F27D26]' : 'text-[#44FF44]'}`}>
                {remainingWallBottom.toFixed(1)} mm
              </div>
            </div>
             <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Core Bottom Width</div>
              <div className={`font-mono text-xl ${coreBottomWidth < 1.0 ? 'text-[#FF4444]' : 'text-[#E0E0E0]'}`}>
                {Math.max(0, coreBottomWidth).toFixed(1)} mm
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-[#16191E] border border-[#2D3139]">
            <p className="text-sm text-[#8E9299]">
              {coreDepth === 0 ? 'Thick sections without relief coring will suffer from severe sink marks, porosity, and extended cooling times.' :
               remainingWallBottom < 1.5 ? 'Remaining wall is too thin! High risk of short shots or breakout during ejection.' :
               coreBottomWidth < 1.0 ? 'Core tip is too thin due to depth and draft angle. High risk of tool breakage.' :
               draftAngle < 1.0 ? 'Draft angle is too small. Core will be difficult to extract and may gall.' :
               filletRadius < 0.5 ? 'Sharp corners at the bottom of the core create severe stress concentrations.' :
               'Optimal relief coring geometry. Successfully reduces thermal mass while maintaining structural integrity.'}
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
                {/* Thick Section Base - Make it wide enough to show context */}
                <rect x={-(coreWidth*5 + 40)} y={-baseThickness*5} width={coreWidth*10 + 80} height={baseThickness*10} fill="url(#hatch)" stroke="#8E9299" strokeWidth="2" />
                
                {/* Core out polygon (with draft and fillets) */}
                {coreDepth > 0 && coreBottomWidth > 0 ? (
                  <path 
                    d={`
                      M ${-coreWidth*5} ${-baseThickness*5 - 2}
                      L ${-coreBottomWidth*5} ${-baseThickness*5 + coreDepth*10 - filletRadius*5}
                      Q ${-coreBottomWidth*5} ${-baseThickness*5 + coreDepth*10} ${-coreBottomWidth*5 + filletRadius*5} ${-baseThickness*5 + coreDepth*10}
                      L ${coreBottomWidth*5 - filletRadius*5} ${-baseThickness*5 + coreDepth*10}
                      Q ${coreBottomWidth*5} ${-baseThickness*5 + coreDepth*10} ${coreBottomWidth*5} ${-baseThickness*5 + coreDepth*10 - filletRadius*5}
                      L ${coreWidth*5} ${-baseThickness*5 - 2}
                      Z
                    `}
                    fill="#0F1115" stroke="#F27D26" strokeWidth="2" 
                  />
                ) : coreDepth > 0 && coreBottomWidth <= 0 ? (
                   <text x="0" y="0" fill="#FF4444" fontSize="12" textAnchor="middle">Core Tip ≤ 0</text>
                ) : null}

                {/* Hotspot if not cored */}
                {coreDepth === 0 && (
                   <motion.circle 
                    cx="0" cy="0" r={baseThickness * 3} 
                    fill="#FF4444" opacity="0.5" filter="blur(6px)"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  />
                )}
                
                {/* Stress concentration visualization if fillet is too small */}
                {coreDepth > 0 && filletRadius < 0.5 && coreBottomWidth > 0 && (
                  <>
                    <motion.circle cx={-coreBottomWidth*5} cy={-baseThickness*5 + coreDepth*10} r="8" fill="#FF4444" opacity="0.6" filter="blur(2px)" animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} />
                    <motion.circle cx={coreBottomWidth*5} cy={-baseThickness*5 + coreDepth*10} r="8" fill="#FF4444" opacity="0.6" filter="blur(2px)" animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} />
                  </>
                )}
                
                {/* Warning if too thin at bottom */}
                {remainingWallBottom < 1.5 && coreDepth > 0 && coreBottomWidth > 0 && (
                   <motion.line 
                    x1={-coreBottomWidth*5} y1={-baseThickness*5 + coreDepth*10 + remainingWallBottom*5} x2={coreBottomWidth*5} y2={-baseThickness*5 + coreDepth*10 + remainingWallBottom*5}
                    stroke="#FF4444" strokeWidth="3"
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                  />
                )}
              </g>
             </svg>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Relief Coring" howToUse="Toggle relief coring on thick sections and observe the mass reduction and cooling time improvement." interpretation="Relief coring removes unnecessary mass from thick areas, creating uniform wall thickness. This prevents shrinkage porosity and speeds up cooling." />
    </div>
  );
}
