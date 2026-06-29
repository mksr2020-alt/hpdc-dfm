import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ThermometerSnowflake, Info, Activity, Box } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type MaterialType = 'Aluminium (A380)' | 'Magnesium (AZ91D)' | 'Zinc (Zamak 3)';
type GeometryType = 'plate' | 'cylinder' | 'sphere';

export function CoolingTimeWidget() {
  const [material, setMaterial] = useState<MaterialType>('Aluminium (A380)');
  const [geometry, setGeometry] = useState<GeometryType>('plate');
  const [thickness, setThickness] = useState(3.0); // mm, acts as diameter for cylinder/sphere
  const [dieTemp, setDieTemp] = useState(200); // C
  const [injTemp, setInjTemp] = useState(650); // C
  const [ejectTemp, setEjectTemp] = useState(350); // C

  // Thermal Properties
  const materials = {
    'Aluminium (A380)': { alpha: 41.9, defaultInj: 650, defaultEject: 350 }, // alpha in mm^2/s
    'Magnesium (AZ91D)': { alpha: 37.8, defaultInj: 620, defaultEject: 300 },
    'Zinc (Zamak 3)': { alpha: 40.9, defaultInj: 420, defaultEject: 200 }
  };

  const handleMaterialChange = (m: MaterialType) => {
    setMaterial(m);
    setInjTemp(materials[m].defaultInj);
    setEjectTemp(materials[m].defaultEject);
    if (m === 'Zinc (Zamak 3)') setDieTemp(150);
    else setDieTemp(200);
  };

  const currentMat = materials[material];
  
  // Advanced Cooling Time Formula (1D Heat Conduction)
  let coolingTime = 0;
  let isValid = true;
  let errorMsg = '';

  if (dieTemp >= ejectTemp) {
    isValid = false;
    errorMsg = 'Die temp must be lower than eject temp.';
  } else if (ejectTemp >= injTemp) {
    isValid = false;
    errorMsg = 'Eject temp must be lower than melt temp.';
  } else {
    // Dimension L is half-thickness or radius
    const L = thickness / 2;
    let zeta1 = 0;
    let C1 = 0;

    if (geometry === 'plate') {
      zeta1 = Math.PI / 2;
      C1 = 4 / Math.PI;
    } else if (geometry === 'cylinder') {
      zeta1 = 2.4048; // first root of Bessel J0
      C1 = 1.602;
    } else if (geometry === 'sphere') {
      zeta1 = Math.PI;
      C1 = 2.0;
    }

    const tempRatio = ((injTemp - dieTemp) / (ejectTemp - dieTemp)) * C1;
    if (tempRatio > 1) { // must be > 1 so ln is positive
      coolingTime = (Math.pow(L, 2) / (currentMat.alpha * Math.pow(zeta1, 2))) * Math.log(tempRatio);
    } else {
      isValid = false;
      errorMsg = 'Invalid temperature differentials.';
    }
  }

  // Prevent negative or absurdly small times
  if (coolingTime < 0) coolingTime = 0.1;

  // Visual simulation variables
  const animationDuration = Math.max(1, Math.min(10, coolingTime / 2)); // cap visual speed

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded bg-[#2D3139] flex items-center justify-center">
          <ThermometerSnowflake className="w-4 h-4 text-[#F27D26]" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Advanced Cooling Time</h3>
          <p className="text-xs text-[#8E9299]">Calculate center solidification time using 1D transient heat conduction.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="flex flex-wrap gap-2 mb-4">
            <button onClick={() => setGeometry('plate')} className={`flex-1 min-w-[60px] py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${geometry === 'plate' ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Plate</button>
            <button onClick={() => setGeometry('cylinder')} className={`flex-1 min-w-[60px] py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${geometry === 'cylinder' ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Cylinder</button>
            <button onClick={() => setGeometry('sphere')} className={`flex-1 min-w-[60px] py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${geometry === 'sphere' ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Sphere</button>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {(Object.keys(materials) as MaterialType[]).map(m => (
              <button
                key={m}
                onClick={() => handleMaterialChange(m)}
                className={`flex-1 min-w-[80px] py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${
                  material === m ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'
                }`}
              >
                {m.split(' ')[0]}
              </button>
            ))}
          </div>

          <div className="space-y-5">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>{geometry === 'plate' ? 'Wall Thickness' : 'Diameter'} (D/h)</span>
                <span className="font-mono text-[#F27D26] text-xs">{thickness.toFixed(1)} mm</span>
              </label>
              <input type="range" min="0.5" max="30" step="0.5" value={thickness} onChange={(e) => setThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>0.5</span><span>30.0</span></div>
            </div>

            <div className="pt-2 border-t border-[#2D3139]">
              <label className="flex justify-between text-[10px] uppercase font-bold text-[#FF4444] mb-2">
                <span>Melt Injection Temp</span>
                <span className="font-mono text-white text-xs">{injTemp} °C</span>
              </label>
              <input type="range" min="300" max="800" step="10" value={injTemp} onChange={(e) => setInjTemp(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#FF4444]" />
            </div>

            <div className="pt-2">
              <label className="flex justify-between text-[10px] uppercase font-bold text-[#F2C94C] mb-2">
                <span>Ejection Temp Target (Center)</span>
                <span className="font-mono text-white text-xs">{ejectTemp} °C</span>
              </label>
              <input type="range" min="100" max="500" step="10" value={ejectTemp} onChange={(e) => setEjectTemp(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F2C94C]" />
            </div>

            <div className="pt-2">
              <label className="flex justify-between text-[10px] uppercase font-bold text-[#2196F3] mb-2">
                <span>Die Surface Temp</span>
                <span className="font-mono text-white text-xs">{dieTemp} °C</span>
              </label>
              <input type="range" min="50" max="350" step="5" value={dieTemp} onChange={(e) => setDieTemp(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#2196F3]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8">
            <div className="bg-[#1A1D23] border border-[#2D3139] p-4 rounded text-center">
               <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Diffusivity (α)</div>
               <div className="font-mono text-2xl text-[#E0E0E0]">{currentMat.alpha.toFixed(1)} <span className="text-[10px] text-[#8E9299]">mm²/s</span></div>
            </div>
            <div className="bg-[#1A1D23] border border-[#2D3139] p-4 rounded text-center relative overflow-hidden">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Cooling Time (t)</div>
              {isValid ? (
                <div className="font-mono text-2xl text-[#44FF44]">{coolingTime.toFixed(2)} <span className="text-xs text-[#8E9299]">s</span></div>
              ) : (
                <div className="font-mono text-sm text-[#FF4444] mt-2">Error</div>
              )}
            </div>
          </div>
          {!isValid && <div className="text-[10px] text-[#FF4444] mt-2 font-mono uppercase text-right">{errorMsg}</div>}
        </div>
        
        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[400px]">
           <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
             <span>Temperature Profile</span>
             {isValid && <span className="text-[#44FF44]">Time: {coolingTime.toFixed(2)}s</span>}
           </div>
           
           <div className="w-full flex-1 relative flex flex-col items-center justify-center mt-12 mb-20">
             
             {geometry === 'plate' ? (
               <>
                 {/* Die Steel blocks top */}
                 <div className="absolute top-0 w-full h-10 bg-[#1A1D23] border-b-2 border-[#2196F3] flex flex-col items-center justify-center z-20">
                   <span className="text-[9px] font-mono text-[#8E9299] tracking-widest">DIE STEEL</span>
                   <span className="text-[9px] font-mono text-[#2196F3]">{dieTemp}°C</span>
                 </div>
                 
                 <div className="w-full relative flex-1 my-10 flex items-center justify-center bg-[#0F1115] overflow-hidden">
                   {/* Core base metal */}
                   <div 
                     className="absolute h-full"
                     style={{ width: `${Math.min(100, Math.max(10, thickness * 3))}%`, backgroundColor: '#3D4149' }}
                   />

                   {/* Hot metal core - animated cooling gradient */}
                   {isValid && (
                     <motion.div 
                       className="absolute h-full w-full flex items-center justify-center"
                       style={{ width: `${Math.min(100, Math.max(10, thickness * 3))}%` }}
                     >
                       {/* Liquid center (Red) cooling down to solid (Yellow/Orange) */}
                       <motion.div 
                         className="absolute inset-0"
                         animate={{ 
                           background: [
                             `linear-gradient(90deg, #FF4444 0%, #FF4444 100%)`, // Fully liquid
                             `linear-gradient(90deg, #F27D26 0%, #FF4444 50%, #F27D26 100%)`, // Cooling edges
                             `linear-gradient(90deg, #2196F3 0%, #F2C94C 50%, #2196F3 100%)`  // Solidified to eject
                           ]
                         }}
                         transition={{ duration: animationDuration, repeat: Infinity, ease: "easeOut" }}
                       />
                     </motion.div>
                   )}
                   
                   {/* Centerline indicator */}
                   <div className="absolute inset-y-0 w-px border-l border-dashed border-white/30 z-30 flex items-center justify-center">
                     <div className="bg-[#16191E]/80 px-1 py-0.5 text-[8px] font-mono text-white/80 absolute">CENTER</div>
                   </div>
                   
                   {/* Boundaries */}
                   <div className="absolute inset-0 border-x-4 border-[#1A1D23] z-10" style={{ width: `${Math.min(100, Math.max(10, thickness * 3))}%`, left: `calc(50% - ${Math.min(100, Math.max(10, thickness * 3)) / 2}%)` }}></div>
                 </div>
                 
                 {/* Die Steel blocks bottom */}
                 <div className="absolute bottom-0 w-full h-10 bg-[#1A1D23] border-t-2 border-[#2196F3] flex flex-col items-center justify-center z-20">
                   <span className="text-[9px] font-mono text-[#8E9299] tracking-widest">DIE STEEL</span>
                   <span className="text-[9px] font-mono text-[#2196F3]">{dieTemp}°C</span>
                 </div>
               </>
             ) : (
               <div className="w-full flex-1 relative flex items-center justify-center p-8">
                 {/* Radial cooling for cylinder/sphere */}
                 <div 
                   className={`relative border-4 border-[#2196F3] bg-[#0F1115] overflow-hidden ${geometry === 'sphere' ? 'rounded-full' : 'rounded-sm'}`}
                   style={{ 
                     width: `${Math.min(160, Math.max(50, thickness * 8))}px`, 
                     height: `${Math.min(160, Math.max(50, thickness * 8))}px`
                   }}
                 >
                   {isValid && (
                     <motion.div 
                       className="absolute inset-0"
                       animate={{ 
                         background: [
                           `radial-gradient(circle, #FF4444 0%, #FF4444 100%)`, 
                           `radial-gradient(circle, #FF4444 20%, #F27D26 80%, #2196F3 100%)`, 
                           `radial-gradient(circle, #F2C94C 0%, #2196F3 100%)`  
                         ]
                       }}
                       transition={{ duration: animationDuration, repeat: Infinity, ease: "easeOut" }}
                     />
                   )}
                   <div className="absolute inset-0 flex items-center justify-center">
                     <div className="w-1 h-1 bg-white rounded-full z-30" />
                     <div className="absolute text-[8px] font-mono text-white mix-blend-difference mt-4 bg-[#0F1115]/50 px-1 rounded">CENTER</div>
                   </div>
                 </div>
               </div>
             )}

             {/* Graph overlay (only for plate for simplicity of visualization) */}
             {isValid && geometry === 'plate' && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-30" preserveAspectRatio="none">
                  <motion.path 
                    d={`M 0 30 Q 150 150 300 30`}
                    stroke="#FF4444" strokeWidth="2" fill="none" opacity="0.3" strokeDasharray="4 4"
                  />
                  <motion.path 
                    d={`M 0 50 Q 150 100 300 50`}
                    stroke="#F2C94C" strokeWidth="2" fill="none" opacity="0.8"
                    animate={{ d: [
                      `M 0 30 Q 150 150 300 30`, // Initial parabolic temp profile
                      `M 0 60 Q 150 100 300 60`,  // Flattening profile
                      `M 0 100 Q 150 100 300 100` // Cooled profile
                    ] }}
                    transition={{ duration: animationDuration, repeat: Infinity, ease: "easeOut" }}
                  />
                </svg>
             )}
           </div>
           
           <div className="absolute bottom-0 w-full p-4 bg-[#1A1D23] border-t border-[#2D3139] z-40">
             <div className="flex items-start gap-2">
               <Activity className="w-3 h-3 text-[#2196F3] mt-0.5 shrink-0" />
               <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                 Cooling time depends quadratically on section thickness. Spheres and cylinders cool faster than plates of the same thickness due to 2D/3D heat transfer geometry factors.
               </p>
             </div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Cooling Time" howToUse="Select the material and adjust the maximum wall thickness and die temperature." interpretation="Cooling time scales quadratically with wall thickness. Minimizing thick sections is critical for reducing cycle time and lowering part costs. Overly hot dies increase cooling time but can improve fill." />
    </div>
  );
}

