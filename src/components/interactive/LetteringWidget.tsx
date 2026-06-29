import React, { useState } from 'react';
import { motion } from 'motion/react';
import { WidgetExplanation } from './WidgetExplanation';

export function LetteringWidget() {
  const [letterType, setLetterType] = useState<'raised' | 'depressed'>('raised');
  const [height, setHeight] = useState(0.5); // mm
  const [draft, setDraft] = useState(10); // degrees
  const [width, setWidth] = useState(2.0); // mm

  const getStatus = () => {
    if (letterType === 'depressed') return 'danger';
    if (height > 0.8) return 'warning';
    if (draft < 10) return 'warning';
    if (width < 1.0) return 'danger';
    return 'optimal';
  };

  const status = getStatus();

  const getStatusColor = () => {
    if (status === 'danger') return 'text-[#FF4444]';
    if (status === 'warning') return 'text-[#F27D26]';
    return 'text-[#44FF44]';
  };

  const getMessage = () => {
    if (letterType === 'depressed') return 'Depressed lettering on the casting requires raised lettering on the die, which is difficult to machine and prone to wear/washout.';
    if (width < 1.0) return 'Line width is too thin. Metal may not fill the features, leading to incomplete letters.';
    if (height > 0.8) return 'Height > 0.8mm may cause sticking in the die or drag marks upon ejection.';
    if (draft < 10) return 'Insufficient draft on lettering. Use 10-15° draft to prevent dragging during ejection.';
    return 'Optimal lettering design. Raised letters on casting (depressed in die) are economical and durable.';
  };

  const svgW = 350;
  const svgH = 200;
  const cx = svgW / 2;
  const cy = svgH / 2;
  
  // Visuals
  const scale = 30;
  const visH = height * scale;
  const visW = width * scale;
  const visDraft = visH * Math.tan((draft * Math.PI) / 180);

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Lettering & Logos</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setLetterType('raised')}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${
                letterType === 'raised' ? 'bg-[#F27D26] text-black' : 'bg-[#2D3139] text-gray-400 hover:bg-[#3D4149]'
              }`}
            >
              Raised (Preferred)
            </button>
            <button
              onClick={() => setLetterType('depressed')}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${
                letterType === 'depressed' ? 'bg-[#F27D26] text-black' : 'bg-[#2D3139] text-gray-400 hover:bg-[#3D4149]'
              }`}
            >
              Depressed
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Feature Height/Depth (h)</span>
                <span className="font-mono text-[#F27D26] text-xs">{height.toFixed(2)} mm</span>
              </label>
              <input type="range" min="0.1" max="1.5" step="0.1" value={height} onChange={(e) => setHeight(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Line Width (w)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{width.toFixed(1)} mm</span>
                </label>
                <input type="range" min="0.5" max="5.0" step="0.5" value={width} onChange={(e) => setWidth(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Draft Angle</span>
                  <span className="font-mono text-[#F27D26] text-xs">{draft.toFixed(0)}°</span>
                </label>
                <input type="range" min="0" max="25" step="1" value={draft} onChange={(e) => setDraft(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 bg-[#16191E] border border-[#2D3139]">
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
          <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Cross-Section Profile</div>
          
          <div className="relative w-full h-full min-h-[250px] bg-[#0F1115] border border-[#2D3139] flex items-center justify-center overflow-hidden">
            <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1A1D23" strokeWidth="1"/>
                </pattern>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#8E9299" />
                </marker>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <g>
                {letterType === 'raised' ? (
                  // Raised lettering (Part sticks out)
                  <path
                    d={`
                      M 0 ${cy}
                      L ${cx - visW/2 - visDraft} ${cy}
                      L ${cx - visW/2} ${cy - visH}
                      L ${cx + visW/2} ${cy - visH}
                      L ${cx + visW/2 + visDraft} ${cy}
                      L ${svgW} ${cy}
                      L ${svgW} ${svgH}
                      L 0 ${svgH}
                      Z
                    `}
                    fill="#252A33"
                    stroke="#8E9299"
                    strokeWidth="2"
                  />
                ) : (
                  // Depressed lettering (Part goes in)
                  <path
                    d={`
                      M 0 ${cy - visH}
                      L ${cx - visW/2 - visDraft} ${cy - visH}
                      L ${cx - visW/2} ${cy}
                      L ${cx + visW/2} ${cy}
                      L ${cx + visW/2 + visDraft} ${cy - visH}
                      L ${svgW} ${cy - visH}
                      L ${svgW} ${svgH}
                      L 0 ${svgH}
                      Z
                    `}
                    fill="#252A33"
                    stroke="#8E9299"
                    strokeWidth="2"
                  />
                )}

                {/* Dimensions */}
                <g opacity="0.8">
                  {letterType === 'raised' ? (
                    <>
                      {/* Height */}
                      <line x1={cx + visW/2 + visDraft + 20} y1={cy} x2={cx + visW/2 + visDraft + 20} y2={cy - visH} stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                      <text x={cx + visW/2 + visDraft + 30} y={cy - visH/2} fill="#F27D26" fontSize="10" alignmentBaseline="middle">h</text>
                      {/* Width */}
                      <line x1={cx - visW/2} y1={cy - visH - 10} x2={cx + visW/2} y2={cy - visH - 10} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                      <text x={cx} y={cy - visH - 15} fill="#44FF44" fontSize="10" textAnchor="middle">w</text>
                    </>
                  ) : (
                    <>
                      {/* Height */}
                      <line x1={cx + visW/2 + visDraft + 20} y1={cy} x2={cx + visW/2 + visDraft + 20} y2={cy - visH} stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                      <text x={cx + visW/2 + visDraft + 30} y={cy - visH/2} fill="#F27D26" fontSize="10" alignmentBaseline="middle">h</text>
                      {/* Width */}
                      <line x1={cx - visW/2} y1={cy + 15} x2={cx + visW/2} y2={cy + 15} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                      <text x={cx} y={cy + 25} fill="#44FF44" fontSize="10" textAnchor="middle">w</text>
                    </>
                  )}
                </g>

                {/* Ejection drag risk animation */}
                {draft < 10 && (
                  <motion.g
                    animate={{ y: [-5, 5, -5] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <path d={`M ${cx - visW/2 - visDraft/2} ${cy - visH/2} L ${cx - visW/2 - visDraft/2 - 10} ${cy - visH/2 - 10}`} stroke="#FF4444" strokeWidth="2" markerEnd="url(#arrow)" />
                    <text x={cx - visW/2 - visDraft/2 - 15} y={cy - visH/2 - 15} fill="#FF4444" fontSize="10" textAnchor="end">Drag Risk</text>
                  </motion.g>
                )}
              </g>
            </svg>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Lettering" howToUse="Toggle between raised and depressed lettering. Adjust text size and draft." interpretation="Raised lettering on the part requires engraving into the die (cheaper and easier). Depressed lettering on the part requires machining the background away, which is expensive." />
    </div>
  );
}
