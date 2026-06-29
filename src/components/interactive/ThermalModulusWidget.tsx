import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Layers, AlertCircle, Info, BoxSelect } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type GeometryType = 'cube' | 'sphere' | 'cylinder' | 'plate';
type ModeType = 'modulus' | 'feeder';

export function ThermalModulusWidget() {
  const [mode, setMode] = useState<ModeType>('modulus');
  const [geometry, setGeometry] = useState<GeometryType>('cube');
  const [dimension1, setDimension1] = useState(50); // size/radius/thickness
  const [dimension2, setDimension2] = useState(100); // length for cylinder/plate
  const [dimension3, setDimension3] = useState(100); // width for plate

  let volume = 0;
  let area = 0;

  if (geometry === 'cube') {
    volume = Math.pow(dimension1, 3);
    area = 6 * Math.pow(dimension1, 2);
  } else if (geometry === 'sphere') {
    volume = (4 / 3) * Math.PI * Math.pow(dimension1, 3);
    area = 4 * Math.PI * Math.pow(dimension1, 2);
  } else if (geometry === 'cylinder') {
    // dimension1 = radius, dimension2 = length
    volume = Math.PI * Math.pow(dimension1, 2) * dimension2;
    area = 2 * Math.PI * dimension1 * dimension2 + 2 * Math.PI * Math.pow(dimension1, 2);
  } else if (geometry === 'plate') {
    // dimension1 = thickness, dimension2 = length, dimension3 = width
    volume = dimension1 * dimension2 * dimension3;
    area = 2 * (dimension1 * dimension2 + dimension1 * dimension3 + dimension2 * dimension3);
  }

  const modulus = area > 0 ? volume / area : 0;
  
  // Feeder calculation
  const feederModulus = modulus * 1.2; // Feeder must solidify 20% slower
  // Assuming cylindrical feeder with H = D
  // V = pi * r^2 * (2r) = 2*pi*r^3
  // A = 2*pi*r*(2r) + 2*pi*r^2 = 6*pi*r^2 (assuming top/bottom cool)
  // M = V/A = r / 3 = D / 6 -> D = 6 * M
  const feederDiameter = feederModulus * 6;
  const feederHeight = feederDiameter;
  const feederVolume = Math.PI * Math.pow(feederDiameter / 2, 2) * feederHeight;
  const yield_percent = (volume / (volume + feederVolume)) * 100;

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded bg-[#2D3139] flex items-center justify-center">
          <Layers className="w-4 h-4 text-[#F27D26]" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Thermal Modulus & Feeding</h3>
          <p className="text-xs text-[#8E9299]">Evaluate hot spots and calculate optimal feeder (riser) dimensions.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="flex gap-2 mb-6">
            <button 
              onClick={() => setMode('modulus')} 
              className={`flex-1 py-2 text-[10px] uppercase font-bold tracking-widest border transition-colors ${mode === 'modulus' ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}
            >
              Casting Modulus
            </button>
            <button 
              onClick={() => setMode('feeder')} 
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-[10px] uppercase font-bold tracking-widest border transition-colors ${mode === 'feeder' ? 'bg-[#F2C94C] text-black border-[#F2C94C]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}
            >
              <BoxSelect className="w-3 h-3" />
              Feeder Design
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            <button onClick={() => setGeometry('cube')} className={`flex-1 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${geometry === 'cube' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Cube</button>
            <button onClick={() => setGeometry('sphere')} className={`flex-1 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${geometry === 'sphere' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Sphere</button>
            <button onClick={() => setGeometry('cylinder')} className={`flex-1 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${geometry === 'cylinder' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Cyl</button>
            <button onClick={() => setGeometry('plate')} className={`flex-1 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${geometry === 'plate' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Plate</button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>{geometry === 'sphere' || geometry === 'cylinder' ? 'Radius (r)' : geometry === 'plate' ? 'Thickness (t)' : 'Side Length (a)'}</span>
                <span className="font-mono text-[#F27D26] text-xs">{dimension1} mm</span>
              </label>
              <input type="range" min="5" max="200" step="5" value={dimension1} onChange={(e) => setDimension1(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
            </div>

            {(geometry === 'cylinder' || geometry === 'plate') && (
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Length (L)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{dimension2} mm</span>
                </label>
                <input type="range" min="10" max="500" step="10" value={dimension2} onChange={(e) => setDimension2(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            )}

            {geometry === 'plate' && (
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Width (w)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{dimension3} mm</span>
                </label>
                <input type="range" min="10" max="500" step="10" value={dimension3} onChange={(e) => setDimension3(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8">
            {mode === 'modulus' ? (
              <>
                <div className="bg-[#1A1D23] border border-[#2D3139] p-4 text-center rounded">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Volume (V)</div>
                  <div className="font-mono text-xl text-[#E0E0E0]">{(volume/1000).toFixed(1)}k <span className="text-[10px] text-gray-500">mm³</span></div>
                </div>
                <div className="bg-[#1A1D23] border border-[#2D3139] p-4 text-center rounded">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Area (A)</div>
                  <div className="font-mono text-xl text-[#E0E0E0]">{(area/1000).toFixed(1)}k <span className="text-[10px] text-gray-500">mm²</span></div>
                </div>
              </>
            ) : (
              <>
                <div className="bg-[#1A1D23] border border-[#2D3139] p-4 text-center rounded">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Feeder D & H</div>
                  <div className="font-mono text-xl text-[#F2C94C]">{feederDiameter.toFixed(1)} <span className="text-[10px] text-[#8E9299]">mm</span></div>
                </div>
                <div className="bg-[#1A1D23] border border-[#2D3139] p-4 text-center rounded relative overflow-hidden">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Volumetric Yield</div>
                  <div className={`font-mono text-xl ${yield_percent > 60 ? 'text-[#44FF44]' : 'text-[#FF4444]'}`}>{yield_percent.toFixed(1)} <span className="text-[10px] text-[#8E9299]">%</span></div>
                </div>
              </>
            )}
          </div>
        </div>
        
        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[350px]">
           <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
             <span>{mode === 'modulus' ? 'Modulus Visualizer' : 'Feeder Sizing'}</span>
             <span className={mode === 'modulus' ? "text-[#F27D26]" : "text-[#F2C94C]"}>
               {mode === 'modulus' ? `Modulus: ${modulus.toFixed(2)} mm` : `Feeder Modulus: ${feederModulus.toFixed(2)} mm`}
             </span>
           </div>
           
           <div className="w-full flex-1 relative flex items-center justify-center mt-12 mb-20">
             {mode === 'modulus' ? (
               <div className="relative flex items-center justify-center">
                 <motion.div 
                   className="absolute rounded-full border border-[#2D3139] bg-[#0F1115]" 
                   style={{ width: 150, height: 150 }} 
                 />
                 <motion.div 
                   className={`absolute rounded-full bg-gradient-to-br ${modulus > 10 ? 'from-[#FF4444] to-[#F27D26]' : 'from-[#F27D26] to-[#44FF44]'}`} 
                   animate={{ scale: [1, 0.95, 1], opacity: [0.8, 0.6, 0.8] }} 
                   transition={{ duration: Math.max(1, modulus / 3), repeat: Infinity, ease: 'easeInOut' }} 
                   style={{ width: Math.min(150, Math.max(30, modulus * 10)), height: Math.min(150, Math.max(30, modulus * 10)) }} 
                 />
                 <div className="absolute font-mono text-[24px] text-white mix-blend-difference font-bold">{modulus.toFixed(1)}</div>
               </div>
             ) : (
               <div className="relative flex flex-col items-center justify-center w-full h-full transform scale-75">
                 {/* Feeder */}
                 <motion.div
                   className="border-2 border-[#F2C94C] bg-[#F2C94C]/20 rounded-t-sm flex items-center justify-center relative z-20"
                   style={{ width: Math.min(140, feederDiameter * 2), height: Math.min(100, feederHeight * 2) }}
                   initial={{ opacity: 0, y: -20 }}
                   animate={{ opacity: 1, y: 0 }}
                 >
                   <span className="text-[10px] text-[#F2C94C] font-mono mix-blend-screen bg-[#16191E]/80 px-1 rounded">Feeder</span>
                 </motion.div>
                 
                 {/* Neck/Runner */}
                 <div className="w-8 h-4 bg-[#F2C94C]/40 border-x-2 border-[#F2C94C] z-10" />
                 
                 {/* Casting Representation */}
                 <div className="border border-[#2196F3] bg-[#2196F3]/10 flex items-center justify-center relative z-20"
                      style={{ 
                        width: Math.min(220, Math.max(100, geometry === 'plate' ? dimension2 : dimension1 * 3)), 
                        height: Math.min(100, Math.max(40, geometry === 'plate' ? dimension1 * 3 : dimension1 * 2)) 
                      }}
                 >
                   <span className="text-[10px] text-[#2196F3] font-mono mix-blend-screen bg-[#16191E]/80 px-1 rounded">Casting</span>
                 </div>
               </div>
             )}
           </div>
           
           <div className="absolute bottom-0 w-full p-4 bg-[#1A1D23] border-t border-[#2D3139] z-40">
             <div className="flex items-start gap-2">
               {mode === 'modulus' ? (
                 <>
                   {modulus > 10 ? <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#FF4444]" /> : <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#2196F3]" />}
                   <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                     {modulus > 10 
                       ? "High modulus (>10mm). This section will cool slowly and acts as a hot spot, high risk of shrinkage porosity. Ensure feeding." 
                       : "Optimal modulus. Section will solidify relatively quickly, reducing the risk of internal shrinkage defects."}
                   </p>
                 </>
               ) : (
                 <>
                   <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#F2C94C]" />
                   <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                     Feeder must solidify slower than the casting to supply liquid metal. 
                     By Chvorinov's rule, Feeder Modulus ≥ 1.2 × Casting Modulus.
                   </p>
                 </>
               )}
             </div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Thermal Modulus" howToUse="Adjust the geometry of a section to see how its thermal modulus changes." interpretation="Thermal modulus dictates the cooling sequence. Areas with high modulus (thick sections) stay liquid longer and require targeted cooling to prevent defects." />
    </div>
  );
}

