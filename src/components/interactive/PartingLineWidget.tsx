import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, Settings2, ShieldAlert, Play } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type GeometryType = 'flat' | 'stepped' | 'complex';
type LocationType = 'edge' | 'surface';

export function PartingLineWidget() {
  const [geometry, setGeometry] = useState<GeometryType>('flat');
  const [location, setLocation] = useState<LocationType>('edge');
  const [undercuts, setUndercuts] = useState(0);
  const [tightTolerance, setTightTolerance] = useState(false);
  const [stepDraft, setStepDraft] = useState(7);
  const [radiiAtPL, setRadiiAtPL] = useState(false);
  const [mismatch, setMismatch] = useState(0.25);
  const [interlocks, setInterlocks] = useState(false);

  // --- Calculations ---
  let costMultiplier = 1.0;
  if (geometry === 'stepped') costMultiplier += 0.25;
  if (geometry === 'complex') costMultiplier += 0.60;
  if (location === 'surface') costMultiplier += 0.15;
  costMultiplier += undercuts * 0.20;
  if (tightTolerance) costMultiplier += 0.25;
  if (radiiAtPL) costMultiplier += 0.15; // Requires complex 3D milling or EDM
  if (interlocks) costMultiplier += 0.20;

  const needsInterlocks = geometry === 'stepped' || geometry === 'complex';

  let flashRisk = 'Low';
  if (geometry === 'complex' || (geometry === 'stepped' && tightTolerance) || radiiAtPL || (mismatch > 0.3 && !interlocks) || (needsInterlocks && !interlocks)) flashRisk = 'High';
  else if (geometry === 'stepped' || undercuts > 0 || tightTolerance || mismatch > 0.15) flashRisk = 'Medium';

  const getStatus = () => {
    if (needsInterlocks && !interlocks) return 'danger';
    if (geometry === 'complex' || undercuts > 2 || radiiAtPL || (mismatch > 0.4 && !interlocks) || (geometry === 'stepped' && stepDraft < 3)) return 'danger';
    if (geometry === 'stepped' || location === 'surface' || undercuts > 0 || tightTolerance || mismatch > 0.2) return 'warning';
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
    if (needsInterlocks && !interlocks) return 'Danger: Asymmetric parting line generates massive lateral forces during injection. Without die interlocks (taper locks), the die halves will shift, causing severe flash and mismatch.';
    if (geometry === 'stepped' && stepDraft < 3) return `Danger: Stepped parting line has insufficient draft (${stepDraft}°). Severe risk of die galling and flashing. Need at least 5°.`;
    if (radiiAtPL) return 'Danger: Radii crossing the parting line creates a "feather edge" on the die. The steel will fatigue, break, and cause massive flash.';
    if (mismatch > 0.4 && !interlocks) return `Danger: High die mismatch (${mismatch}mm) will cause significant steps across the parting line. Check alignment locks.`;
    if (geometry === 'complex') return 'Complex parting lines dramatically increase CNC machining time, tooling cost, and risk of flashing due to mismatch.';
    if (location === 'surface') return `Parting line on a cosmetic flat surface. Trimming flash and die mismatch (${mismatch}mm) will leave a visible witness mark and ruin the finish.`;
    if (undercuts > 0) return `Requires ${undercuts} side-action slider(s). Increases tool complexity, maintenance, and cycle time.`;
    if (geometry === 'stepped') return 'Stepped parting line requires careful die matching. Interlocks effectively constrain the lateral forces.';
    if (tightTolerance) return 'Tight tolerances across the parting line require precision die alignment and robust clamping.';
    if (mismatch > 0.2) return 'Moderate die mismatch expected. Ensure downstream machining or assembly can tolerate this step.';
    return 'Optimal parting line design. Flat, on an edge, with proper die mismatch tolerance. Minimizes tooling cost and defects.';
  };

  // --- SVG Visualization ---
  const svgW = 400;
  const svgH = 250;
  const cx = svgW / 2;
  const cy = svgH / 2;
  
  const partW = 160;
  const partLeft = cx - partW / 2;
  const partRight = cx + partW / 2;

  // Generate Parting Line Y coordinates
  const getPly = (x: number) => {
    if (geometry === 'flat') return cy + 20;
    if (geometry === 'stepped') {
      const draftRad = stepDraft * Math.PI / 180;
      const stepHeight = 50;
      // Calculate horizontal length of the step transition based on draft angle
      // Even at 0 draft, we use a tiny length (0.1) so SVG doesn't break
      const draftLength = Math.max(0.1, stepHeight * Math.tan(draftRad));
      const stepStartX = cx - draftLength / 2;
      const stepEndX = cx + draftLength / 2;
      
      if (x <= stepStartX) return cy + 40;
      if (x >= stepEndX) return cy - 10;
      // Interpolate the step
      const t = (x - stepStartX) / draftLength;
      return cy + 40 - t * stepHeight;
    }
    // Complex (curved)
    return cy + 15 + Math.sin((x - cx) / 30) * 25;
  };

  const getPartTopY = (x: number) => {
    if (geometry === 'stepped') return x < cx ? cy - 40 : cy - 90;
    return cy - 60;
  };

  const getPartBotY = (x: number) => {
    if (geometry === 'stepped') return x < cx ? cy + 60 : cy + 10;
    return cy + 40;
  };

  // Build SVG Paths
  const plPath = `M 0 ${getPly(0)} ` + Array.from({length: 40}, (_, i) => {
    const x = i * 10;
    return `L ${x} ${getPly(x)}`;
  }).join(' ') + ` L ${svgW} ${getPly(svgW)}`;

  // The part geometry depends on location
  const generatePartPath = () => {
    const pts: [number, number][] = [];
    // Top surface
    for (let x = partLeft; x <= partRight; x += 5) pts.push([x, getPartTopY(x)]);
    // Right surface
    if (location === 'edge') {
      pts.push([partRight, getPly(partRight)]);
      pts.push([partRight, getPartBotY(partRight)]);
    } else {
      pts.push([partRight, getPartBotY(partRight)]);
    }
    // Bottom surface
    for (let x = partRight; x >= partLeft; x -= 5) pts.push([x, getPartBotY(x)]);
    // Left surface
    pts.push([partLeft, getPartBotY(partLeft)]);
    if (location === 'edge') {
      pts.push([partLeft, getPly(partLeft)]);
    }
    
    // If surface, the PL just crosses the middle of the walls.
    // We can just draw the part outline, the PL will cut through it.
    
    return `M ${pts[0][0]} ${pts[0][1]} ` + pts.map(p => `L ${p[0]} ${p[1]}`).join(' ') + ' Z';
  };

  // Visual Mismatch magnitude (constrained if interlocks exist)
  const animMismatch = interlocks ? mismatch * 2 : mismatch * 20;

  const [isAnimating, setIsAnimating] = useState(false);
  const handleSimulate = () => {
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 3000);
  };

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[#F27D26]/10 rounded text-[#F27D26]">
          <Settings2 className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Parting Line Analyzer</h3>
          <p className="text-xs text-[#8E9299]">Analyze parting line complexity, die mismatch, and flash risks.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>PL Geometry</span>
              </label>
              <div className="flex flex-col gap-2">
                {(['flat', 'stepped', 'complex'] as GeometryType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setGeometry(type)}
                    className={`py-1.5 text-[10px] uppercase tracking-widest font-bold border transition-colors ${
                      geometry === type 
                        ? 'bg-[#F27D26] text-white border-[#F27D26]' 
                        : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>PL Location</span>
              </label>
              <div className="flex flex-col gap-2">
                {(['edge', 'surface'] as LocationType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setLocation(type)}
                    className={`py-1.5 text-[10px] uppercase tracking-widest font-bold border transition-colors ${
                      location === type 
                        ? 'bg-[#F27D26] text-white border-[#F27D26]' 
                        : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'
                    }`}
                  >
                    {type === 'edge' ? 'On Corner/Edge' : 'On Flat Surface'}
                  </button>
                ))}
              </div>
              
              <div className="mt-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={tightTolerance}
                    onChange={(e) => setTightTolerance(e.target.checked)}
                    className="w-4 h-4 accent-[#F27D26] bg-[#2D3139] border-[#2D3139]"
                  />
                  <span className="text-[10px] uppercase font-bold text-gray-500">Tight Tolerance Across PL</span>
                </label>
              </div>
              <div className="mt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={interlocks}
                    onChange={(e) => setInterlocks(e.target.checked)}
                    className="w-4 h-4 accent-[#F27D26] bg-[#2D3139] border-[#2D3139]"
                  />
                  <span className="text-[10px] uppercase font-bold text-gray-500">Die Interlocks</span>
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
              <span>Side Undercuts (Sliders)</span>
              <span className="font-mono text-[#F27D26] text-xs">{undercuts}</span>
            </label>
            <input
              type="range" min="0" max="4" step="1" value={undercuts}
              onChange={(e) => setUndercuts(parseInt(e.target.value))}
              className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
            />
            <div className="flex justify-between text-[10px] text-gray-500 mt-2 font-mono">
              <span>0</span><span>4</span>
            </div>
          </div>

          {(geometry === 'stepped' || geometry === 'complex') && (
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>PL Step Draft Angle</span>
                <span className="font-mono text-[#F27D26] text-xs">{stepDraft}°</span>
              </label>
              <input
                type="range" min="0" max="15" step="1" value={stepDraft}
                onChange={(e) => setStepDraft(parseInt(e.target.value))}
                className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
              />
              <div className="flex justify-between text-[10px] text-gray-500 mt-2 font-mono">
                <span>0°</span><span>15°</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Die Mismatch Tol.</span>
                <span className="font-mono text-[#F27D26] text-xs">±{mismatch.toFixed(2)} mm</span>
              </label>
              <input
                type="range" min="0.05" max="0.50" step="0.05" value={mismatch}
                onChange={(e) => setMismatch(parseFloat(e.target.value))}
                className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
              />
            </div>
            <div className="flex items-center">
              <label className="flex items-center gap-2 cursor-pointer mt-2">
                <input 
                  type="checkbox" 
                  checked={radiiAtPL}
                  onChange={(e) => setRadiiAtPL(e.target.checked)}
                  className="w-4 h-4 accent-[#F27D26] bg-[#2D3139] border-[#2D3139]"
                />
                <span className="text-[10px] uppercase font-bold text-gray-500 leading-tight">Fillets/Radii<br/>Crossing PL</span>
              </label>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Tooling Cost Est.</div>
              <div className={`font-mono text-lg ${costMultiplier > 1.5 ? 'text-[#FF4444]' : costMultiplier > 1.2 ? 'text-[#F27D26]' : 'text-[#44FF44]'}`}>
                {(costMultiplier * 100).toFixed(0)}%
              </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Flash Risk</div>
              <div className={`font-mono text-lg ${flashRisk === 'High' ? 'text-[#FF4444]' : flashRisk === 'Medium' ? 'text-[#F27D26]' : 'text-[#44FF44]'}`}>
                {flashRisk}
              </div>
            </div>
          </div>

          <div className={`mt-4 p-4 border rounded flex items-start gap-3 ${status === 'danger' ? 'bg-[#FF4444]/10 border-[#FF4444]/30' : status === 'warning' ? 'bg-[#F27D26]/10 border-[#F27D26]/30' : 'bg-[#44FF44]/10 border-[#44FF44]/30'}`}>
            {status === 'danger' ? (
              <ShieldAlert className="w-5 h-5 text-[#FF4444] shrink-0 mt-0.5" />
            ) : status === 'warning' ? (
              <AlertCircle className="w-5 h-5 text-[#F27D26] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#44FF44] shrink-0 mt-0.5" />
            )}
            <p className="text-xs text-[#E0E0E0]">{getMessage()}</p>
          </div>

          <button 
            onClick={handleSimulate}
            disabled={isAnimating}
            className="w-full mt-6 py-3 bg-[#2D3139] text-[#E0E0E0] hover:bg-[#3D4149] rounded disabled:opacity-50 text-[10px] font-bold uppercase tracking-widest transition-colors flex justify-center items-center gap-2"
          >
            <Play className="w-4 h-4" /> Simulate Ejection
          </button>
        </div>

        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[400px]">
          
          <div className="relative w-full flex-1 flex items-center justify-center">
            <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`}>
              <defs>
                <pattern id="hatchTop" patternUnits="userSpaceOnUse" width="8" height="8">
                  <path d="M-2,2 l4,-4 M0,8 l8,-8 M6,10 l4,-4" stroke="#2D3139" strokeWidth="1" />
                </pattern>
                <pattern id="hatchBot" patternUnits="userSpaceOnUse" width="8" height="8">
                  <path d="M-2,6 l4,4 M0,0 l8,8 M6,-2 l4,4" stroke="#2D3139" strokeWidth="1" />
                </pattern>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>

              {/* Top Die (Fixed - with mismatch animation) */}
              <motion.g 
                animate={isAnimating ? { 
                  y: -50,
                  x: 0 
                } : { 
                  y: 0,
                  x: [animMismatch, -animMismatch, animMismatch] 
                }} 
                transition={{ duration: 3, ease: 'easeInOut' }}
              >
                <path d={`M 0 0 L ${svgW} 0 L ${svgW} ${getPly(svgW)} ${Array.from({length: Math.ceil(svgW/5)}, (_, i) => { const x = svgW - i*5; return `L ${x} ${getPly(x)}`; }).join(' ')} L 0 ${getPly(0)} Z`} fill="url(#hatchTop)" />
                
                {/* Interlocks (Top Die Protrusions) */}
                {interlocks && (
                  <g>
                    <path d={`M 20 ${getPly(20)} L 45 ${getPly(45)} L 40 ${getPly(45)+25} L 25 ${getPly(20)+25} Z`} fill="#4A5568" stroke="#E0E0E0" />
                    <path d={`M ${svgW-45} ${getPly(svgW-45)} L ${svgW-20} ${getPly(svgW-20)} L ${svgW-25} ${getPly(svgW-20)+25} L ${svgW-40} ${getPly(svgW-45)+25} Z`} fill="#4A5568" stroke="#E0E0E0" />
                  </g>
                )}
              </motion.g>

              {/* Bottom Die (Moving) */}
              <motion.g animate={isAnimating ? { y: 50 } : { y: 0 }} transition={{ duration: 3, ease: 'easeInOut' }}>
                <path d={`M 0 ${svgH} L ${svgW} ${svgH} L ${svgW} ${getPly(svgW)} ${Array.from({length: Math.ceil(svgW/5)}, (_, i) => { const x = svgW - i*5; return `L ${x} ${getPly(x)}`; }).join(' ')} L 0 ${getPly(0)} Z`} fill="url(#hatchBot)" />
                
                {/* Interlocks (Bottom Die Pockets) */}
                {interlocks && (
                  <g>
                    <path d={`M 15 ${getPly(15)} L 50 ${getPly(50)} L 50 ${getPly(50)+30} L 15 ${getPly(15)+30} Z`} fill="none" stroke="#F27D26" strokeDasharray="2,2" strokeWidth="2" />
                    <path d={`M ${svgW-50} ${getPly(svgW-50)} L ${svgW-15} ${getPly(svgW-15)} L ${svgW-15} ${getPly(svgW-15)+30} L ${svgW-50} ${getPly(svgW-50)+30} Z`} fill="none" stroke="#F27D26" strokeDasharray="2,2" strokeWidth="2" />
                  </g>
                )}
              </motion.g>

              {/* Massive Shift Warning Arrows */}
              {needsInterlocks && !interlocks && !isAnimating && (
                <motion.g animate={{ opacity: [0.3, 1, 0.3], x: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                   <path d={`M ${cx - 30} ${cy} L ${cx + 30} ${cy} M ${cx + 20} ${cy - 10} L ${cx + 30} ${cy} L ${cx + 20} ${cy + 10}`} fill="none" stroke="#FF4444" strokeWidth="4" />
                   <text x={cx} y={cy - 20} fill="#FF4444" fontSize="12" fontWeight="bold" textAnchor="middle">LATERAL SHIFT RISK</text>
                </motion.g>
              )}

              {/* The Part */}
              <motion.path 
                d={generatePartPath()} 
                fill="#F27D26" 
                stroke="#E0E0E0" 
                strokeWidth="2" 
                animate={isAnimating ? { y: 15 } : { y: 0 }} 
                transition={{ duration: 3, ease: 'easeInOut' }}
              />

              {/* Parting Line (Glow) */}
              <path d={plPath} fill="none" stroke="#44FF44" strokeWidth="2" strokeDasharray="5,5" filter="url(#glow)" />
              <text x={10} y={getPly(10) - 10} fill="#44FF44" fontSize="12" fontWeight="bold">P/L</text>

              {/* Radii Feather Edge Indicator */}
              {radiiAtPL && (
                <g>
                  <circle cx={partLeft} cy={getPly(partLeft)} r={8} fill="#FF4444" opacity="0.8" filter="blur(2px)"/>
                  <circle cx={partRight} cy={getPly(partRight)} r={8} fill="#FF4444" opacity="0.8" filter="blur(2px)"/>
                  <text x={partLeft - 20} y={getPly(partLeft) - 15} fill="#FF4444" fontSize="10" fontWeight="bold">FEATHER EDGE!</text>
                </g>
              )}

              {/* Witness Mark Indicator (if on surface) */}
              {location === 'surface' && (
                <g>
                  <circle cx={partRight} cy={getPly(partRight)} r={10} fill="none" stroke={mismatch > 0.2 && !interlocks ? "#FF4444" : "#F27D26"} strokeWidth="2" />
                  <circle cx={partLeft} cy={getPly(partLeft)} r={10} fill="none" stroke={mismatch > 0.2 && !interlocks ? "#FF4444" : "#F27D26"} strokeWidth="2" />
                  <text x={partRight + 15} y={getPly(partRight) + 4} fill={mismatch > 0.2 && !interlocks ? "#FF4444" : "#F27D26"} fontSize="10">Witness Mark {(mismatch > 0.2 && !interlocks) && '(Step!)'}</text>
                </g>
              )}

              {/* Undercuts (Sliders) */}
              {undercuts > 0 && (
                <motion.g
                  animate={{ x: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                >
                  <rect x={partLeft - 50} y={getPly(partLeft) - 10} width={50} height={20} fill="#3D4149" stroke="#E0E0E0" />
                  <path d={`M ${partLeft} ${getPly(partLeft)} L ${partLeft - 10} ${getPly(partLeft) - 5} L ${partLeft - 10} ${getPly(partLeft) + 5} Z`} fill="#F27D26" />
                  <text x={partLeft - 45} y={getPly(partLeft) - 15} fill="#E0E0E0" fontSize="10">Slider Core</text>
                </motion.g>
              )}
              {undercuts > 1 && (
                <motion.g
                  animate={{ x: [0, 10, 0] }}
                  transition={{ repeat: Infinity, duration: 3, delay: 0.5 }}
                >
                  <rect x={partRight} y={getPly(partRight) - 10} width={50} height={20} fill="#3D4149" stroke="#E0E0E0" />
                  <path d={`M ${partRight} ${getPly(partRight)} L ${partRight + 10} ${getPly(partRight) - 5} L ${partRight + 10} ${getPly(partRight) + 5} Z`} fill="#F27D26" />
                </motion.g>
              )}
            </svg>
          </div>
          
          <div className="flex justify-center w-full mt-2 text-[9px] text-gray-500 uppercase tracking-widest text-center">
            <span>Die Block Cross-Section</span>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Parting Line" howToUse="Select parting line geometry (flat, stepped, complex) and simulate die ejection to visualize mismatch risks." interpretation="Flat parting lines are cheapest to tool and easiest to maintain. Stepped or complex lines require costly machining, increase flash risk, and require interlocks to prevent die shift." />
    </div>
  );
}

