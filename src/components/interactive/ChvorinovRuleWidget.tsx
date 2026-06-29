import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Timer, Info, Box } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type GeometryType = 'custom' | 'sphere' | 'cube' | 'cylinder' | 'plate';

export function ChvorinovRuleWidget() {
  const [geometry, setGeometry] = useState<GeometryType>('cube');
  
  // Custom inputs
  const [customVolume, setCustomVolume] = useState(100);
  const [customArea, setCustomArea] = useState(50);
  
  // Geometry inputs
  const [dim1, setDim1] = useState(10); // radius, side, or thickness
  const [dim2, setDim2] = useState(50); // length
  const [dim3, setDim3] = useState(50); // width

  // Chvorinov constants
  const [constantB, setConstantB] = useState(2.5); // s/cm^2
  const [constantN, setConstantN] = useState(2.0); // typically 2

  let volume = 0;
  let area = 0;

  if (geometry === 'custom') {
    volume = customVolume;
    area = customArea;
  } else if (geometry === 'cube') {
    volume = Math.pow(dim1, 3);
    area = 6 * Math.pow(dim1, 2);
  } else if (geometry === 'sphere') {
    volume = (4 / 3) * Math.PI * Math.pow(dim1, 3);
    area = 4 * Math.PI * Math.pow(dim1, 2);
  } else if (geometry === 'cylinder') {
    volume = Math.PI * Math.pow(dim1, 2) * dim2;
    area = 2 * Math.PI * dim1 * dim2 + 2 * Math.PI * Math.pow(dim1, 2);
  } else if (geometry === 'plate') {
    volume = dim1 * dim2 * dim3;
    area = 2 * (dim1 * dim2 + dim1 * dim3 + dim2 * dim3);
  }

  const modulus = area > 0 ? volume / area : 0;
  const time = constantB * Math.pow(modulus, constantN);

  const formatUnit = (val: number) => {
    if (val > 10000) return `${(val/1000).toFixed(1)}k`;
    return val.toFixed(1);
  };

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded bg-[#2D3139] flex items-center justify-center">
          <Timer className="w-4 h-4 text-[#F27D26]" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Chvorinov Rule Solidification</h3>
          <p className="text-xs text-[#8E9299]">Calculate theoretical solidification time: t = B(V/A)ⁿ</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="flex flex-wrap gap-2 mb-6">
            <button onClick={() => setGeometry('custom')} className={`flex-1 min-w-[60px] py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${geometry === 'custom' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Custom</button>
            <button onClick={() => setGeometry('cube')} className={`flex-1 min-w-[60px] py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${geometry === 'cube' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Cube</button>
            <button onClick={() => setGeometry('sphere')} className={`flex-1 min-w-[60px] py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${geometry === 'sphere' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Sphere</button>
            <button onClick={() => setGeometry('cylinder')} className={`flex-1 min-w-[60px] py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${geometry === 'cylinder' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Cyl</button>
            <button onClick={() => setGeometry('plate')} className={`flex-1 min-w-[60px] py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${geometry === 'plate' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Plate</button>
          </div>

          <div className="space-y-5">
            {geometry === 'custom' ? (
              <>
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Volume (V) cm³</span>
                    <span className="font-mono text-[#E0E0E0] text-xs">{customVolume}</span>
                  </label>
                  <input type="range" min="10" max="1000" step="10" value={customVolume} onChange={(e) => setCustomVolume(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#E0E0E0]" />
                </div>
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Surface Area (A) cm²</span>
                    <span className="font-mono text-[#E0E0E0] text-xs">{customArea}</span>
                  </label>
                  <input type="range" min="10" max="1000" step="10" value={customArea} onChange={(e) => setCustomArea(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#E0E0E0]" />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-[#E0E0E0] mb-2">
                    <span>{geometry === 'sphere' || geometry === 'cylinder' ? 'Radius (r)' : geometry === 'plate' ? 'Thickness (t)' : 'Side Length (a)'}</span>
                    <span className="font-mono text-white text-xs">{dim1} cm</span>
                  </label>
                  <input type="range" min="1" max="100" step="1" value={dim1} onChange={(e) => setDim1(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#E0E0E0]" />
                </div>
                {(geometry === 'cylinder' || geometry === 'plate') && (
                  <div>
                    <label className="flex justify-between text-[10px] uppercase font-bold text-[#E0E0E0] mb-2">
                      <span>Length (L)</span>
                      <span className="font-mono text-white text-xs">{dim2} cm</span>
                    </label>
                    <input type="range" min="5" max="200" step="5" value={dim2} onChange={(e) => setDim2(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#E0E0E0]" />
                  </div>
                )}
                {geometry === 'plate' && (
                  <div>
                    <label className="flex justify-between text-[10px] uppercase font-bold text-[#E0E0E0] mb-2">
                      <span>Width (w)</span>
                      <span className="font-mono text-white text-xs">{dim3} cm</span>
                    </label>
                    <input type="range" min="5" max="200" step="5" value={dim3} onChange={(e) => setDim3(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#E0E0E0]" />
                  </div>
                )}
              </>
            )}

            <div className="pt-4 border-t border-[#2D3139]">
              <label className="flex justify-between text-[10px] uppercase font-bold text-[#2196F3] mb-2">
                <span>Mold Constant (B) s/cm²</span>
                <span className="font-mono text-white text-xs">{constantB.toFixed(1)}</span>
              </label>
              <input type="range" min="1" max="15" step="0.5" value={constantB} onChange={(e) => setConstantB(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#2196F3]" />
              <div className="flex justify-between text-[9px] text-[#2196F3] mt-2 font-mono opacity-60"><span>High Conductivity</span><span>Low Conductivity (Sand)</span></div>
            </div>

            <div className="pt-2">
              <label className="flex justify-between text-[10px] uppercase font-bold text-[#F2C94C] mb-2">
                <span>Exponent (n)</span>
                <span className="font-mono text-white text-xs">{constantN.toFixed(1)}</span>
              </label>
              <input type="range" min="1.5" max="2.0" step="0.1" value={constantN} onChange={(e) => setConstantN(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F2C94C]" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-8">
             <div className="bg-[#1A1D23] border border-[#2D3139] p-3 rounded text-center">
               <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Vol (V)</div>
               <div className="font-mono text-lg text-[#E0E0E0]">{formatUnit(volume)}</div>
             </div>
             <div className="bg-[#1A1D23] border border-[#2D3139] p-3 rounded text-center">
               <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Area (A)</div>
               <div className="font-mono text-lg text-[#E0E0E0]">{formatUnit(area)}</div>
             </div>
             <div className="bg-[#1A1D23] border border-[#2D3139] p-3 rounded text-center">
               <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Mod (V/A)</div>
               <div className="font-mono text-lg text-[#2196F3]">{modulus.toFixed(2)}</div>
             </div>
          </div>
        </div>
        
        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[350px]">
           <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
             <span>Solidification State</span>
             <span className="text-[#44FF44]">Time: {time.toFixed(1)}s</span>
           </div>
           
           <div className="w-full flex-1 relative flex items-center justify-center mt-8">
              {/* Mold representation */}
              <div className="absolute inset-0 bg-gradient-radial from-[#1A1D23] to-[#0F1115] opacity-50 z-0"></div>

              {/* Geometry specific core representation */}
              <div className="relative z-10 flex items-center justify-center">
                <motion.div 
                  className={`border border-[#2D3139] bg-[#0F1115] ${geometry === 'sphere' ? 'rounded-full' : 'rounded-sm'}`} 
                  style={{ width: 160, height: geometry === 'plate' ? 60 : geometry === 'cylinder' ? 120 : 160 }} 
                />
                
                {/* Solidifying melt */}
                <motion.div 
                  className={`absolute bg-gradient-to-br from-[#FF4444] to-[#F27D26] ${geometry === 'sphere' ? 'rounded-full' : 'rounded-sm'}`} 
                  animate={{ 
                    scale: [1, 0.3], 
                    opacity: [1, 0],
                    filter: ["brightness(1) hue-rotate(0deg)", "brightness(0.5) hue-rotate(-30deg)"] // Goes darker/cooler
                  }} 
                  transition={{ duration: Math.max(2, time / 20), repeat: Infinity, ease: "easeIn" }} 
                  style={{ width: 160, height: geometry === 'plate' ? 60 : geometry === 'cylinder' ? 120 : 160 }} 
                />

                {/* Fully solid phase that appears as melt shrinks */}
                <motion.div 
                  className={`absolute border-2 border-[#2D3139] bg-transparent ${geometry === 'sphere' ? 'rounded-full' : 'rounded-sm'}`} 
                  style={{ width: 160, height: geometry === 'plate' ? 60 : geometry === 'cylinder' ? 120 : 160 }} 
                />
              </div>
              
             {/* Cooling lines indicating heat transfer out to the mold */}
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-12 bg-gradient-to-t from-[#2196F3]/40 to-transparent z-20"
                  style={{
                    rotate: i * 30,
                    transformOrigin: 'bottom center',
                    top: 'calc(50% - 140px)',
                    left: 'calc(50% - 2px)'
                  }}
                  animate={{
                    opacity: [0, 1, 0],
                    translateY: [0, -20]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.15
                  }}
                />
              ))}
              
              <div className="absolute top-12 right-4 text-right mix-blend-screen z-30">
                 <div className="text-[24px] font-mono text-[#44FF44] font-bold">{time.toFixed(1)} <span className="text-xs text-[#8E9299]">s</span></div>
              </div>
           </div>
           
           <div className="absolute bottom-0 w-full p-4 bg-[#1A1D23] border-t border-[#2D3139] z-40">
             <div className="flex items-start gap-2">
               <Info className="w-3 h-3 text-gray-400 mt-0.5 shrink-0" />
               <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                 t = B(V/A)ⁿ. The Modulus (V/A) is the ratio of volume to surface area. Shapes with lower modulus (like plates) solidify much faster than spheres or cubes.
               </p>
             </div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Chvorinov Rule" howToUse="Select the geometry (sphere, cylinder, plate) and adjust its dimensions. Compare the calculated modulus." interpretation="Chvorinov's Rule relates solidification time to the volume-to-surface-area ratio (modulus). Sections with a larger modulus cool slower and are prone to shrinkage porosity if not fed properly." />
    </div>
  );
}

