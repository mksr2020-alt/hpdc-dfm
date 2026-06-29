import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Wind, Layers, Maximize2, Waves } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type VentType = 'standard' | 'chill' | 'vacuum';
type MaterialType = 'Aluminum' | 'Magnesium' | 'Zinc';

export function VentingWidget() {
  const [ventType, setVentType] = useState<VentType>('standard');
  const [material, setMaterial] = useState<MaterialType>('Aluminum');
  const [fillTime, setFillTime] = useState(30); // ms
  const [partVolume, setPartVolume] = useState(150); // cm^3
  const [additionalVolumePct, setAdditionalVolumePct] = useState(30); // % for runner and overflows
  
  // NADCA Guidelines
  const materialVentDepth = {
    'Zinc': 0.08,
    'Aluminum': 0.15,
    'Magnesium': 0.12,
  };

  const totalVolumeCm3 = partVolume * (1 + additionalVolumePct / 100);
  const totalVolumeMm3 = totalVolumeCm3 * 1000;
  const fillTimeS = fillTime / 1000;
  
  // Air velocities
  const standardAirVelocity = 150000; // mm/s (Standard passive)
  const chillAirVelocity = 300000; // mm/s (Chill block/Vacuum - closer to Mach 1)
  const ventVelocity = ventType === 'standard' ? standardAirVelocity : chillAirVelocity; 
  
  let requiredVentArea = totalVolumeMm3 / (fillTimeS * ventVelocity);
  if (ventType === 'vacuum') {
    requiredVentArea *= 0.4; // Vacuum extracts air before the shot, significantly reducing required passive area
  }
  
  let ventThickness = materialVentDepth[material];
  if (ventType === 'chill') ventThickness = 0.50; // Chill block zig-zag vents can be very deep
  
  const totalVentWidth = requiredVentArea / ventThickness;

  const estimatedPerimeter = 2 * Math.sqrt(partVolume * 100) + 100; // Rough estimation
  const ventRatio = totalVentWidth / estimatedPerimeter;

  const getStatusColor = () => {
    if (ventRatio > 0.8) return 'text-[#FF4444]'; 
    if (ventRatio > 0.4) return 'text-[#F27D26]'; 
    return 'text-[#44FF44]';
  };

  const getMessage = () => {
    if (ventRatio > 0.8 && ventType === 'standard') return 'CRITICAL: Required vent width exceeds realistic die perimeter space. Upgrade to Chill Blocks or Vacuum assist to prevent severe gas porosity and short shots.';
    if (ventRatio > 0.4 && ventType === 'standard') return 'WARNING: Venting requires a large portion of the parting line. Consider adding chill blocks if flashing becomes an issue.';
    if (ventType === 'chill') return 'Chill vents use a massive zig-zag profile that freezes metal instantly but allows air to escape through a deep (0.5mm+) channel. Excellent for high-volume parts.';
    if (ventType === 'vacuum') return 'Vacuum assist pulls air out before metal enters, drastically reducing required vent size and virtually eliminating gas porosity. Essential for structural parts.';
    return 'Standard passive venting relies on cavity pressure to push air out. Feasible for this volume and fill time.';
  };

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-6 flex items-center gap-2">
        <Wind className="w-4 h-4 text-[#F27D26]" /> Venting & Air Evacuation Analysis
      </h3>
      
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span className="flex items-center gap-1"><Layers className="w-3 h-3" /> Material (Max Vent Depth)</span>
                <span className="font-mono text-[#F27D26] text-xs">{material}</span>
              </label>
              <div className="flex bg-[#0F1115] border border-[#2D3139] p-1 rounded-sm gap-1">
                {['Aluminum', 'Magnesium', 'Zinc'].map(m => (
                  <button 
                    key={m} 
                    onClick={() => setMaterial(m as MaterialType)} 
                    className={`flex-1 text-[10px] py-1 uppercase tracking-widest font-bold transition-colors ${material === m ? 'bg-[#2D3139] text-[#F27D26]' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Evacuation Technology</span>
              </label>
              <div className="flex gap-2">
                <button onClick={() => setVentType('standard')} className={`flex-1 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${ventType === 'standard' ? 'bg-[#F27D26] text-white border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Standard</button>
                <button onClick={() => setVentType('chill')} className={`flex-1 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${ventType === 'chill' ? 'bg-[#3D4149] text-white border-[#8E9299]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Chill Block</button>
                <button onClick={() => setVentType('vacuum')} className={`flex-1 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${ventType === 'vacuum' ? 'bg-[#44FF44] text-black border-[#44FF44]' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}>Vacuum</button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span className="flex items-center gap-1"><Maximize2 className="w-3 h-3" /> Part Volume</span>
                <span className="font-mono text-[#F27D26] text-xs">{partVolume} cm³</span>
              </label>
              <input type="range" min="10" max="2500" step="10" value={partVolume} onChange={(e) => setPartVolume(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span className="flex items-center gap-1"><Waves className="w-3 h-3" /> Runner & Overflows</span>
                <span className="font-mono text-[#F27D26] text-xs">+{additionalVolumePct}%</span>
              </label>
              <input type="range" min="10" max="100" step="5" value={additionalVolumePct} onChange={(e) => setAdditionalVolumePct(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Fill Time (Available time to vent)</span>
                <span className="font-mono text-[#F27D26] text-xs">{fillTime} ms</span>
              </label>
              <input type="range" min="10" max="150" step="1" value={fillTime} onChange={(e) => setFillTime(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>
          </div>
        </div>

        <div className="xl:col-span-5 flex flex-col justify-between border-t xl:border-t-0 xl:border-l border-[#2D3139] pt-6 xl:pt-0 xl:pl-8">
          <div className="space-y-4">
            <div className="bg-[#0F1115] border border-[#2D3139] p-4 flex justify-between items-center rounded-sm">
              <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Total Air Volume</span>
              <span className="font-mono text-white">{totalVolumeCm3.toFixed(1)} cm³</span>
            </div>
            <div className="bg-[#0F1115] border border-[#2D3139] p-4 flex justify-between items-center rounded-sm">
              <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Required Vent Area</span>
              <span className="font-mono text-white">{requiredVentArea.toFixed(1)} mm²</span>
            </div>
            <div className="bg-[#0F1115] border border-[#2D3139] p-4 flex justify-between items-center rounded-sm">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Max Safe Vent Depth</span>
                <span className="text-[9px] text-gray-600 font-mono mt-1">Prevents flash for {material}</span>
              </div>
              <span className="font-mono text-[#2196F3]">{ventThickness.toFixed(2)} mm</span>
            </div>
          </div>

          <div className={`mt-6 p-4 border rounded-sm ${ventRatio > 0.8 ? 'bg-[#FF4444]/10 border-[#FF4444]/30' : ventRatio > 0.4 ? 'bg-[#F27D26]/10 border-[#F27D26]/30' : 'bg-[#44FF44]/10 border-[#44FF44]/30'}`}>
            <div className="flex justify-between items-end">
              <span className={`text-[11px] uppercase tracking-widest font-bold ${getStatusColor()}`}>Required Vent Width</span>
              <div className="text-right">
                <motion.span 
                  key={totalVentWidth}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-mono text-3xl text-white font-bold"
                >
                  {totalVentWidth.toFixed(0)} <span className="text-xl">mm</span>
                </motion.span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visualizer */}
      <div className="mt-8 border-t border-[#2D3139] pt-8">
        <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Air Evacuation Profile & Dynamics</div>
        
        <div className="relative w-full h-[280px] bg-[#0F1115] border border-[#2D3139] flex flex-col md:flex-row overflow-hidden">
            {/* Pressure Graph (Conceptual) */}
            <div className="flex-1 border-b md:border-b-0 md:border-r border-[#2D3139] relative p-4 hidden sm:flex flex-col">
              <div className="text-[9px] uppercase tracking-widest text-gray-500 absolute top-4 left-4">Cavity Pressure</div>
              <svg width="100%" height="100%" viewBox="0 0 200 100" preserveAspectRatio="none" className="mt-4">
                {/* Axis */}
                <line x1="20" y1="90" x2="190" y2="90" stroke="#2D3139" strokeWidth="1" />
                <line x1="20" y1="10" x2="20" y2="90" stroke="#2D3139" strokeWidth="1" />
                
                {/* Standard Pressure Curve */}
                <motion.path 
                  d="M 20 90 C 80 90 120 80 180 20" 
                  fill="none" 
                  stroke={ventType === 'standard' ? "#F27D26" : "#4D5159"} 
                  strokeWidth="2" 
                />
                
                {/* Vacuum Pressure Curve */}
                <motion.path 
                  d="M 20 40 C 60 20 120 10 180 10" 
                  fill="none" 
                  stroke={ventType === 'vacuum' ? "#44FF44" : "#4D5159"} 
                  strokeWidth="2" 
                  strokeDasharray={ventType === 'vacuum' ? "none" : "4 4"}
                />

                <text x="100" y="98" fill="#8E9299" fontSize="6" textAnchor="middle">Fill Time (ms)</text>
              </svg>
            </div>

            {/* Animation Area */}
            <div className="flex-1 relative flex items-center justify-center p-4 min-h-[200px]">
              <svg width="100%" height="100%" viewBox="0 0 350 250" preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid2" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#16191E" strokeWidth="1"/>
                </pattern>
                <linearGradient id="metalFlow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F27D26" />
                  <stop offset="100%" stopColor="#FFB74D" />
                </linearGradient>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid2)" />
              
              <g>
                {/* Die Cavity */}
                <rect x="50" y="80" width="150" height="90" fill="#1A1D23" stroke="#8E9299" strokeWidth="2" />
                <text x="60" y="100" fill="#8E9299" fontSize="10" fontFamily="monospace">CAVITY (H13 Steel)</text>

                {/* Gate Flow */}
                <motion.rect 
                  x="50" y="110" width="100" height="30" fill="url(#metalFlow)" 
                  animate={{ width: [10, 140, 10] }}
                  transition={{ repeat: Infinity, duration: fillTimeS * 5, ease: "linear" }}
                />

                {/* Vents based on type */}
                {ventType === 'standard' && (
                  <g>
                    <rect x="200" y="100" width="80" height="4" fill="#0F1115" stroke="#F27D26" strokeWidth="1" />
                    <rect x="200" y="140" width="80" height="4" fill="#0F1115" stroke="#F27D26" strokeWidth="1" />
                    
                    {/* Air out */}
                    <motion.g animate={{ x: [0, 50], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.8 }}>
                      <circle cx="210" cy="102" r="1.5" fill="#E0E0E0" />
                      <circle cx="230" cy="102" r="1.5" fill="#E0E0E0" />
                      <circle cx="210" cy="142" r="1.5" fill="#E0E0E0" />
                      <circle cx="230" cy="142" r="1.5" fill="#E0E0E0" />
                    </motion.g>
                    
                    <text x="210" y="95" fill="#8E9299" fontSize="8" fontFamily="monospace">PASSIVE VENT {ventThickness}mm</text>
                  </g>
                )}

                {ventType === 'chill' && (
                  <g>
                    {/* Chill Block Profile (Zig Zag) */}
                    <path d="M 200 90 L 220 90 L 230 110 L 240 90 L 260 90 L 260 160 L 240 160 L 230 140 L 220 160 L 200 160 Z" fill="#2D3139" stroke="#8E9299" strokeWidth="1" />
                    <text x="215" y="85" fill="#E0E0E0" fontSize="8" fontFamily="monospace">CHILL BLOCK (0.5mm)</text>
                    
                    {/* Large air flow */}
                    <motion.g animate={{ x: [0, 40], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.5 }}>
                       <path d="M 200 120 L 215 120 L 225 140 L 235 120 L 280 120" fill="none" stroke="#E0E0E0" strokeWidth="2" strokeDasharray="4 4" />
                       <path d="M 200 130 L 215 130 L 225 110 L 235 130 L 280 130" fill="none" stroke="#E0E0E0" strokeWidth="2" strokeDasharray="4 4" />
                    </motion.g>
                  </g>
                )}

                {ventType === 'vacuum' && (
                  <g>
                    {/* Vacuum Valve */}
                    <rect x="200" y="110" width="40" height="30" fill="#16191E" stroke="#44FF44" strokeWidth="1" />
                    <circle cx="220" cy="125" r="8" fill="#44FF44" opacity="0.2" />
                    <circle cx="220" cy="125" r="4" fill="#44FF44" />
                    <line x1="240" y1="125" x2="300" y2="125" stroke="#2D3139" strokeWidth="8" />
                    
                    <text x="210" y="105" fill="#44FF44" fontSize="8" fontFamily="monospace" fontWeight="bold">VACUUM PUMP</text>
                    
                    {/* High velocity air extraction (pulling from deep inside cavity) */}
                    <motion.g animate={{ x: [50, 100], opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 0.4 }}>
                       <line x1="120" y1="120" x2="180" y2="120" stroke="#44FF44" strokeWidth="2" strokeDasharray="5 5" />
                       <line x1="120" y1="130" x2="180" y2="130" stroke="#44FF44" strokeWidth="2" strokeDasharray="5 5" />
                    </motion.g>
                  </g>
                )}

              </g>
             </svg>
            </div>
        </div>

        <div className="mt-4 p-4 bg-[#16191E] border border-[#2D3139]">
          <div className={`flex items-start gap-3 ${ventRatio > 0.8 && ventType === 'standard' ? 'text-[#FF4444]' : ventRatio > 0.4 && ventType === 'standard' ? 'text-[#F27D26]' : 'text-[#8E9299]'}`}>
            {ventRatio > 0.4 && ventType === 'standard' ? <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> : <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#44FF44]" />}
            <p className="text-sm font-medium leading-relaxed">{getMessage()}</p>
          </div>
        </div>
      </div>
    
      <WidgetExplanation 
        title="Venting Area & NADCA Equations" 
        howToUse="Adjust part volume, fill time, and material. Select the venting technology to see how it impacts the required vent perimeter width." 
        interpretation="Vent Area = Total Volume / (Fill Time × Air Velocity). Standard vents are restricted to 0.08–0.15mm depth to prevent flashing. If the required width exceeds the die perimeter, you MUST use chill blocks (deeper vents) or vacuum assist to prevent severe gas porosity." 
      />
    </div>
  );
}

