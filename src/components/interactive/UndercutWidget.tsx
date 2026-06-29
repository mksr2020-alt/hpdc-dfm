import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, Settings2, ShieldAlert, Play } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type ActuationType = 'angle_pin' | 'hydraulic' | 'cam';

export function UndercutWidget() {
  const [undercutDepth, setUndercutDepth] = useState(15);
  const [sliderDraft, setSliderDraft] = useState(1.5);
  const [actuation, setActuation] = useState<ActuationType>('angle_pin');
  const [anglePin, setAnglePin] = useState(15);
  const [heelAngle, setHeelAngle] = useState(17);

  const [isAnimating, setIsAnimating] = useState(false);
  const handleSimulate = () => {
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 3000);
  };

  // Calculations
  const maxAnglePinTravel = 40; // Typical max travel for angle pins
  const reqTravel = undercutDepth + 5; // Minimum clearance
  const isPin = actuation === 'angle_pin';
  const reqOpeningStroke = isPin ? reqTravel / Math.tan(anglePin * Math.PI / 180) : 0;

  let toolCost = 1.0;
  if (actuation === 'angle_pin') toolCost += 0.15;
  if (actuation === 'cam') toolCost += 0.20;
  if (actuation === 'hydraulic') toolCost += 0.35;
  
  if (undercutDepth > 30) toolCost += 0.1;

  const getStatus = () => {
    if (isPin) {
      if (anglePin > 25) return 'danger';
      if (heelAngle <= anglePin) return 'danger';
    }
    if (actuation === 'angle_pin' && reqTravel > maxAnglePinTravel) return 'danger';
    if (sliderDraft < 1.0) return 'danger';
    
    if (isPin && anglePin > 20) return 'warning';
    if (isPin && heelAngle > anglePin + 4) return 'warning';
    if (sliderDraft < 2.0) return 'warning';
    return 'optimal';
  };

  const status = getStatus();

  const getMessage = () => {
    if (isPin) {
      if (anglePin > 25) return `Angle pin angle (${anglePin}°) is too steep. The pin will bend or break under load. Maximum is 25°.`;
      if (heelAngle <= anglePin) return `Heel block angle (${heelAngle}°) MUST be 2-3° greater than the angle pin (${anglePin}°) to preload the slider.`;
      if (heelAngle > anglePin + 4) return `Heel block angle is unnecessarily steep, which may cause galling on closure.`;
      if (anglePin > 20) return `Angle pin angle (${anglePin}°) is high. Monitor for bending and ensure adequate pin diameter.`;
    }
    if (actuation === 'angle_pin' && reqTravel > maxAnglePinTravel) return `Undercut too deep (${undercutDepth}mm). Required travel (${reqTravel}mm) exceeds practical limit for angle pins (~${maxAnglePinTravel}mm). Switch to hydraulic cylinders.`;
    if (sliderDraft < 1.0) return `Slider draft (${sliderDraft}°) is too low. High risk of galling and seizing. Minimum 1.5° required, 2°+ preferred.`;
    if (sliderDraft < 2.0) return `Slider draft is marginal. Increase to 2°+ if surface finish requirements permit to reduce wear.`;
    if (actuation === 'hydraulic') return 'Hydraulic core pull selected. Provides unlimited stroke and high pulling force, but significantly increases tool cost and maintenance.';
    return 'Optimal side-action design. Safe travel limits and proper kinematics established.';
  };

  const svgW = 400;
  const svgH = 350;
  const cx = svgW / 2;
  const cy = svgH / 2;

  // Visualization variables
  const scale = 2;
  const visDepth = undercutDepth * scale;
  
  // Calculate pin visualization points based on angle
  const pinRad = anglePin * Math.PI / 180;
  const pinBaseX = svgW / 2 + 30;
  const pinBaseY = 50;
  const pinLength = 200; // Visual length
  const pinTipX = pinBaseX - pinLength * Math.sin(pinRad);
  const pinTipY = pinBaseY + pinLength * Math.cos(pinRad);
  
  // Calculate heel block based on heelAngle
  const heelRad = heelAngle * Math.PI / 180;
  const heelBaseX = svgW - 50;
  const heelBaseY = 120;
  const heelHeight = 80;
  const heelTipX = heelBaseX - heelHeight * Math.tan(heelRad);

  const maxVisTravel = reqTravel * scale + 10;
  const maxVisStroke = isPin ? maxVisTravel / Math.tan(pinRad) : 60;

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[#F27D26]/10 rounded text-[#F27D26]">
          <Settings2 className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Undercut & Side-Action</h3>
          <p className="text-xs text-[#8E9299]">Analyze slider kinematics, pin angles, and tool cost impacts.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="flex gap-2 mb-6">
            <button onClick={() => setActuation('angle_pin')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${actuation === 'angle_pin' ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Angle Pin</button>
            <button onClick={() => setActuation('cam')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${actuation === 'cam' ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Cam/Dog</button>
            <button onClick={() => setActuation('hydraulic')} className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-widest border transition-colors ${actuation === 'hydraulic' ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Hydraulic</button>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Undercut (mm)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{undercutDepth}</span>
                </label>
                <input type="range" min="5" max="60" step="1" value={undercutDepth} onChange={(e) => setUndercutDepth(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Slider Draft (°)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{sliderDraft.toFixed(1)}°</span>
                </label>
                <input type="range" min="0" max="5" step="0.5" value={sliderDraft} onChange={(e) => setSliderDraft(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>

            {isPin && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Angle Pin (°)</span>
                    <span className="font-mono text-[#F27D26] text-xs">{anglePin}°</span>
                  </label>
                  <input type="range" min="5" max="35" step="1" value={anglePin} onChange={(e) => setAnglePin(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                </div>
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Heel Angle (°)</span>
                    <span className="font-mono text-[#F27D26] text-xs">{heelAngle}°</span>
                  </label>
                  <input type="range" min="5" max="40" step="1" value={heelAngle} onChange={(e) => setHeelAngle(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-4 mt-6">
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1 rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Travel / Stroke</div>
              <div className={`font-mono text-xl ${actuation === 'angle_pin' && reqTravel > maxAnglePinTravel ? 'text-[#FF4444]' : 'text-[#E0E0E0]'}`}>
                {reqTravel} <span className="text-xs text-gray-500">/ {isPin ? reqOpeningStroke.toFixed(0) : '∞'} mm</span>
              </div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1 rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Tool Cost Est.</div>
              <div className="font-mono text-xl text-[#F27D26]">+{(toolCost*100 - 100).toFixed(0)}%</div>
            </div>
          </div>

          <div className={`mt-6 p-4 border rounded flex items-start gap-3 ${status === 'danger' ? 'bg-[#FF4444]/10 border-[#FF4444]/30' : status === 'warning' ? 'bg-[#F27D26]/10 border-[#F27D26]/30' : 'bg-[#44FF44]/10 border-[#44FF44]/30'}`}>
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
             <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="xMidYMid meet">
               <defs>
                 <pattern id="hatchSlider" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                   <line x1="0" y1="0" x2="0" y2="8" stroke="#3D4149" strokeWidth="2" />
                 </pattern>
                 <pattern id="hatchMold" width="8" height="8" patternTransform="rotate(-45 0 0)" patternUnits="userSpaceOnUse">
                   <line x1="0" y1="0" x2="0" y2="8" stroke="#2D3139" strokeWidth="2" />
                 </pattern>
               </defs>

               <g>
                 {/* Fixed Half (Cavity) - Bottom */}
                 <path d={`M 50 250 L ${svgW - 50} 250 L ${svgW - 50} 200 L 50 200 Z`} fill="url(#hatchMold)" stroke="#4A5568" strokeWidth="1"/>

                 {/* Moving Half (Ejector) - Top */}
                 <motion.g animate={isAnimating ? { y: [-maxVisStroke, -maxVisStroke, 0] } : { y: 0 }} transition={{ duration: 3, ease: 'easeInOut' }}>
                   <path d={`M 50 50 L ${svgW - 50} 50 L ${svgW - 50} 120 L 50 120 Z`} fill="url(#hatchMold)" stroke="#4A5568" strokeWidth="1"/>
                   
                   {/* Angle Pin */}
                   {isPin && (
                     <g>
                       <path d={`M ${pinBaseX} ${pinBaseY} L ${pinBaseX + 25} ${pinBaseY} L ${pinTipX + 25} ${pinTipY} L ${pinTipX} ${pinTipY} Z`} fill="#8E9299" stroke="#E0E0E0" strokeWidth="1" />
                       <text x={pinBaseX - 30} y={pinBaseY + 30} fill="#E0E0E0" fontSize="10">{anglePin}°</text>
                     </g>
                   )}
                   
                   {/* Heel Block */}
                   {isPin && (
                     <g>
                       <path d={`M ${heelBaseX} ${heelBaseY} L ${heelBaseX - 30} ${heelBaseY} L ${heelTipX - 30} ${heelBaseY + heelHeight} L ${heelBaseX} ${heelBaseY + heelHeight} Z`} fill="#2D3139" stroke="#E0E0E0" strokeWidth="2" />
                       <text x={heelBaseX - 60} y={heelBaseY + 40} fill="#F27D26" fontSize="10">{heelAngle}°</text>
                     </g>
                   )}
                 </motion.g>

                 {/* The Part */}
                 <path d={`M 150 120 L 200 120 L 200 140 L ${200 + visDepth} 140 L ${200 + visDepth} 180 L 200 180 L 200 200 L 150 200 Z`} fill="#F27D26" stroke="#E0E0E0" strokeWidth="2" />

                 {/* Slider Block */}
                 <motion.g animate={isAnimating ? { x: [maxVisTravel, maxVisTravel, 0] } : { x: 0 }} transition={{ duration: 3, ease: 'easeInOut' }}>
                    {/* Main slider body */}
                    <path d={`M 200 140 L ${200 + visDepth} 140 L ${200 + visDepth} 180 L 200 180 L 200 200 L ${svgW - 100} 200 L ${svgW - 100} 120 L 200 120 Z`} fill="url(#hatchSlider)" stroke="#A0AEC0" strokeWidth="2" />
                    
                    {/* Angle Pin Hole */}
                    {isPin && (
                      <motion.path 
                        animate={isAnimating ? { 
                          d: [
                            `M ${pinTipX - 10 + maxVisTravel*Math.sin(pinRad)} ${160} L ${pinTipX + 35 + maxVisTravel*Math.sin(pinRad)} ${160} L ${pinTipX + 35 - 40*Math.tan(pinRad) + maxVisTravel*Math.sin(pinRad)} ${200} L ${pinTipX - 10 - 40*Math.tan(pinRad) + maxVisTravel*Math.sin(pinRad)} ${200} Z`,
                            `M ${pinTipX - 10 + maxVisTravel*Math.sin(pinRad)} ${160} L ${pinTipX + 35 + maxVisTravel*Math.sin(pinRad)} ${160} L ${pinTipX + 35 - 40*Math.tan(pinRad) + maxVisTravel*Math.sin(pinRad)} ${200} L ${pinTipX - 10 - 40*Math.tan(pinRad) + maxVisTravel*Math.sin(pinRad)} ${200} Z`,
                            `M ${pinTipX - 10} ${160} L ${pinTipX + 35} ${160} L ${pinTipX + 35 - 40*Math.tan(pinRad)} ${200} L ${pinTipX - 10 - 40*Math.tan(pinRad)} ${200} Z`
                          ]
                        } : { 
                          d: `M ${pinTipX - 10} ${160} L ${pinTipX + 35} ${160} L ${pinTipX + 35 - 40*Math.tan(pinRad)} ${200} L ${pinTipX - 10 - 40*Math.tan(pinRad)} ${200} Z` 
                        }}
                        transition={{ duration: 3, ease: 'easeInOut' }}
                        fill="#0F1115" stroke="#4A5568" 
                      />
                    )}

                    {/* Heel interaction face */}
                    {isPin && (
                      <path d={`M ${svgW - 100} 200 L ${svgW - 100} 120 L ${svgW - 100 + 80*Math.tan(heelRad)} 200 Z`} fill="url(#hatchSlider)" stroke="#F27D26" strokeWidth="2" />
                    )}

                    {/* Hydraulic cylinder symbol */}
                    {actuation === 'hydraulic' && (
                      <g>
                        <rect x={svgW - 100} y={145} width={40} height={30} fill="#16191E" stroke="#E0E0E0" strokeWidth="1" />
                        <line x1={svgW - 100} y1={160} x2={svgW - 10} y2={160} stroke="#E0E0E0" strokeWidth="2" />
                        <text x={svgW - 80} y={155} fill="#44FF44" fontSize="8" textAnchor="middle">HYD</text>
                      </g>
                    )}
                 </motion.g>

                 {/* Travel limit marker */}
                 {isPin && (
                   <g>
                     <line x1={200 + maxAnglePinTravel * scale} y1={130} x2={200 + maxAnglePinTravel * scale} y2={210} stroke="#FF4444" strokeWidth="1" strokeDasharray="4,4" />
                     <text x={200 + maxAnglePinTravel * scale + 5} y={215} fill="#FF4444" fontSize="10">Max Pin Travel</text>
                   </g>
                 )}
               </g>
             </svg>
          </div>
          
        </div>
      </div>
    
      <WidgetExplanation title="Undercut" howToUse="Adjust slider stroke, pin angle, and observe the kinematics simulation." interpretation="Undercuts require moving side-actions (sliders) which add significant tooling cost, maintenance, and flash risk. Avoid undercuts whenever possible by redesigning features parallel to the draw." />
    </div>
  );
}



