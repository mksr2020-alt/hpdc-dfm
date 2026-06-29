import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scissors, CheckCircle2, ShieldAlert, AlertCircle, Info, Settings2, Play } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type LocationType = 'same_half' | 'across_parting';
type ToleranceClass = 'standard' | 'precision';
type MaterialType = 'aluminum' | 'magnesium' | 'zinc';

export function MachiningAllowanceWidget() {
  const [baseDimension, setBaseDimension] = useState(150); // mm
  const [allowance, setAllowance] = useState(1.0); // mm
  const [featureLocation, setFeatureLocation] = useState<LocationType>('same_half');
  const [tolClass, setTolClass] = useState<ToleranceClass>('standard');
  const [material, setMaterial] = useState<MaterialType>('aluminum');

  // Machinability indices (higher is harder)
  const machinability = {
    aluminum: 1.0,
    magnesium: 0.6, // Very easy to machine
    zinc: 0.8       // Easy to machine
  };

  // Rules based on NADCA for machining allowance
  const getRequiredAllowance = () => {
    let req = 0.5; // base 0.5mm
    if (baseDimension > 100) req = 0.8;
    if (baseDimension > 200) req = 1.2;
    if (baseDimension > 300) req = 1.5;

    if (featureLocation === 'across_parting') {
      req += 0.5; // Additional allowance needed due to die shift
    }
    
    if (tolClass === 'precision') {
      req += 0.3; // Extra stock needed to ensure cleanup of all sub-surface porosity
    }
    
    return req;
  };

  const required = getRequiredAllowance();
  const excess = allowance - required;
  
  // Cost calculation
  // Base machining cost + cost of removing volume (proportional to allowance and machinability)
  let baseMachiningCost = 100;
  if (tolClass === 'precision') baseMachiningCost *= 1.5;
  
  const removalFactor = (allowance / 0.5) * machinability[material];
  const relativeCost = (baseMachiningCost * (1 + 0.1 * removalFactor)) / 100;

  const getStatus = () => {
    if (allowance < required) return 'danger';
    if (allowance > required + 1.0) return 'warning';
    return 'optimal';
  };

  const status = getStatus();

  const getMessage = () => {
    if (allowance < required) return `Allowance is too low. Required: ${required.toFixed(1)}mm. High risk of cast surface defects (porosity, flow marks) remaining after machining.`;
    if (allowance > required + 1.0) return `Allowance is unnecessarily high. Wastes material, increases tool wear, and extends cycle time.`;
    if (tolClass === 'precision') return `Optimal machining allowance for precision tolerances. Ensures full cleanup of the cast skin and sub-surface porosity.`;
    return `Optimal machining allowance. Provides enough material to clean up tolerances and surface defects without waste.`;
  };

  const svgW = 350;
  const svgH = 280;
  const cx = svgW / 2;
  const cy = svgH / 2 + 20;

  const visBase = Math.min(250, baseDimension); // Cap visual size
  const visAllowance = allowance * 12;
  const visReq = required * 12;

  const [isAnimating, setIsAnimating] = useState(false);

  const handleSimulate = () => {
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 2500);
  };

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[#9B51E0]/10 rounded text-[#9B51E0]">
          <Scissors className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Machining Allowance</h3>
          <p className="text-xs text-[#8E9299]">Calculate extra material required for secondary operations.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Material</label>
              <div className="flex bg-[#1A1D23] border border-[#2D3139] rounded overflow-hidden">
                {(['aluminum', 'magnesium', 'zinc'] as MaterialType[]).map(mat => (
                  <button
                    key={mat}
                    onClick={() => setMaterial(mat)}
                    className={`flex-1 py-2 px-1 text-[9px] font-bold uppercase tracking-wider transition-colors ${
                      material === mat ? 'bg-[#9B51E0] text-white' : 'text-gray-400 hover:bg-[#2D3139]'
                    }`}
                  >
                    {mat.slice(0, 4)}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
               <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Tolerance Class</label>
               <div className="flex bg-[#1A1D23] border border-[#2D3139] rounded overflow-hidden">
                  <button 
                    onClick={() => setTolClass('standard')} 
                    className={`flex-1 py-2 text-[9px] font-bold uppercase tracking-wider transition-colors ${tolClass === 'standard' ? 'bg-[#9B51E0] text-white' : 'text-gray-400 hover:bg-[#2D3139]'}`}
                  >
                    Standard
                  </button>
                  <button 
                    onClick={() => setTolClass('precision')} 
                    className={`flex-1 py-2 text-[9px] font-bold uppercase tracking-wider transition-colors ${tolClass === 'precision' ? 'bg-[#9B51E0] text-white' : 'text-gray-400 hover:bg-[#2D3139]'}`}
                  >
                    Precision
                  </button>
                </div>
            </div>
          </div>
          
          <div className="mb-6">
            <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Feature Location</label>
            <div className="flex gap-2">
              <button
                onClick={() => setFeatureLocation('same_half')}
                className={`flex-1 py-2 px-1 text-[10px] font-bold uppercase tracking-wider rounded transition-colors border flex justify-center items-center gap-1 ${
                  featureLocation === 'same_half' ? 'bg-[#9B51E0] text-white border-[#9B51E0]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'
                }`}
              >
                Same Die Half
              </button>
              <button
                onClick={() => setFeatureLocation('across_parting')}
                className={`flex-1 py-2 px-1 text-[10px] font-bold uppercase tracking-wider rounded transition-colors border flex justify-center items-center gap-1 ${
                  featureLocation === 'across_parting' ? 'bg-[#9B51E0] text-white border-[#9B51E0]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'
                }`}
              >
                Across Parting Line
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="pt-2 border-t border-[#2D3139]">
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2 mt-4">
                <span>Part Base Dimension (L)</span>
                <span className="font-mono text-white text-xs">{baseDimension.toFixed(0)} mm</span>
              </label>
              <input type="range" min="50" max="500" step="10" value={baseDimension} onChange={(e) => setBaseDimension(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#9B51E0]" />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono opacity-60"><span>50 mm</span><span>500 mm</span></div>
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Specified Allowance</span>
                <span className={`font-mono text-xs ${status === 'danger' ? 'text-[#FF4444]' : status === 'warning' ? 'text-[#F2C94C]' : 'text-[#44FF44]'}`}>{allowance.toFixed(1)} mm</span>
              </label>
              <input type="range" min="0.2" max="3.0" step="0.1" value={allowance} onChange={(e) => setAllowance(parseFloat(e.target.value))} className={`w-full h-1 rounded-none appearance-none cursor-pointer bg-[#2D3139] ${status === 'danger' ? 'accent-[#FF4444]' : status === 'warning' ? 'accent-[#F2C94C]' : 'accent-[#44FF44]'}`} />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono opacity-60"><span>0.2 mm</span><span>3.0 mm</span></div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6">
             <div className="bg-[#1A1D23] border border-[#2D3139] p-4 rounded flex flex-col justify-center text-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Required Minimum</div>
              <div className={`font-mono text-2xl font-bold ${allowance < required ? 'text-[#FF4444]' : 'text-white'}`}>{required.toFixed(1)} <span className="text-sm font-normal text-gray-500">mm</span></div>
            </div>
            <div className="bg-[#1A1D23] border border-[#2D3139] p-4 rounded flex flex-col justify-center text-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Cost Factor Est.</div>
              <div className={`font-mono text-2xl font-bold ${relativeCost > 1.5 ? 'text-[#FF4444]' : relativeCost > 1.2 ? 'text-[#F2C94C]' : 'text-[#44FF44]'}`}>{(relativeCost * 100).toFixed(0)}<span className="text-sm font-normal text-gray-500">%</span></div>
            </div>
          </div>

          <div className={`mt-4 p-4 border rounded flex items-start gap-3 ${status === 'danger' ? 'bg-[#FF4444]/10 border-[#FF4444]/30' : status === 'warning' ? 'bg-[#F2C94C]/10 border-[#F2C94C]/30' : 'bg-[#44FF44]/10 border-[#44FF44]/30'}`}>
            {status === 'danger' ? (
              <ShieldAlert className="w-5 h-5 text-[#FF4444] shrink-0 mt-0.5" />
            ) : status === 'warning' ? (
              <AlertCircle className="w-5 h-5 text-[#F2C94C] shrink-0 mt-0.5" />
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
            <Play className="w-4 h-4" /> Simulate Machining
          </button>
        </div>

        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[400px]">
          <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
            <span>Machining Operation</span>
            <span className="text-[#9B51E0]">Face Milling</span>
          </div>
          
          <div className="w-full flex-1 relative flex items-center justify-center mt-8">
            <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#2D3139" strokeWidth="0.5" strokeDasharray="2 2" />
                </pattern>
                <pattern id="hatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#9B51E0" strokeWidth="1" opacity="0.4" />
                </pattern>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#8E9299" />
                </marker>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <g>
                {/* Final Machined Part */}
                <rect x={cx - visBase/2} y={cy} width={visBase} height={60} fill="#2196F3" fillOpacity="0.1" stroke="#2196F3" strokeWidth="2" />
                
                {/* Casting with allowance (Stock) */}
                <rect x={cx - visBase/2} y={cy - visAllowance} width={visBase} height={visAllowance} fill="url(#hatch)" stroke="#9B51E0" strokeWidth="1.5" strokeDasharray="4 4" />
                
                {/* Chips flying off */}
                <AnimatePresence>
                  {isAnimating && (
                    <motion.g
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 1, 0], y: [0, -20, -40], x: [0, 25, 50] }}
                      exit={{ opacity: 0 }}
                      transition={{ repeat: Infinity, duration: 0.4 }}
                    >
                      <path d={`M ${cx + 15} ${cy - visAllowance - 10} Q ${cx + 20} ${cy - visAllowance - 15} ${cx + 25} ${cy - visAllowance - 8}`} fill="none" stroke="#E0E0E0" strokeWidth="2" />
                      <path d={`M ${cx + 25} ${cy - visAllowance - 5} Q ${cx + 30} ${cy - visAllowance - 10} ${cx + 35} ${cy - visAllowance - 3}`} fill="none" stroke="#E0E0E0" strokeWidth="1.5" />
                    </motion.g>
                  )}
                </AnimatePresence>

                {/* Machining Tool Animation */}
                <motion.g
                  animate={isAnimating ? { x: [-visBase/2 - 40, visBase/2 + 40] } : { x: -visBase/2 - 40 }}
                  transition={{ duration: 2.5, ease: "linear" }}
                >
                  <path d={`M ${cx} ${cy - visAllowance - 20} L ${cx - 15} ${cy} L ${cx + 15} ${cy} Z`} fill="#F2C94C" />
                  <rect x={cx - 5} y={cy - visAllowance - 50} width={10} height={30} fill="#8E9299" />
                  
                  {/* Tool rotation lines */}
                  <motion.line x1={cx-10} y1={cy-10} x2={cx+10} y2={cy-10} stroke="#1A1D23" strokeWidth="1.5" animate={isAnimating ? { opacity: [0.2, 0.8, 0.2] } : { opacity: 0.5 }} transition={{ repeat: Infinity, duration: 0.1 }} />
                </motion.g>

                {/* Tolerance Zone (Required) */}
                <line x1={cx - visBase/2 - 20} y1={cy - visReq} x2={cx + visBase/2 + 20} y2={cy - visReq} stroke="#FF4444" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.8" />
                <text x={cx + visBase/2 + 25} y={cy - visReq + 3} fill="#FF4444" fontSize="10" opacity="0.9" fontWeight="bold">Min {required.toFixed(1)}</text>

                {/* Dimensions */}
                <line x1={cx - visBase/4} y1={cy} x2={cx - visBase/4} y2={cy - visAllowance} stroke="#9B51E0" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                <text x={cx - visBase/4 - 8} y={cy - visAllowance/2} fill="#9B51E0" fontSize="10" textAnchor="end" alignmentBaseline="middle">Allowance</text>
                
                {/* Surface finish symbols */}
                <path d={`M ${cx + visBase/4} ${cy} L ${cx + visBase/4 - 5} ${cy - 12} L ${cx + visBase/4 + 5} ${cy - 12} Z`} fill="none" stroke="#E0E0E0" strokeWidth="1.5" />
                <text x={cx + visBase/4} y={cy - 18} fill="#E0E0E0" fontSize="9" textAnchor="middle" fontWeight="bold">{tolClass === 'precision' ? 'Ra 0.8' : 'Ra 1.6'}</text>
              </g>
            </svg>
          </div>
          
          <div className="absolute bottom-0 w-full p-4 bg-[#1A1D23] border-t border-[#2D3139] z-40">
             <div className="flex items-start gap-2">
               <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#8E9299]" />
               <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                 Machining allowance must be sufficient to remove the 'cast skin' and underlying porosity layer. Undersized allowances result in black spots on the machined surface.
               </p>
             </div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Machining Allowance" howToUse="Set the feature location and tolerance requirement to calculate the required machining allowance. Run the machining simulation." interpretation="Features that cross the parting line or require high precision must be machined after casting. The casting must include extra material (0.5 - 1.5mm) to account for die shift and ensure tool cleanup." />
    </div>
  );
}

