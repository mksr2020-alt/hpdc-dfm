import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, Info, Thermometer, Maximize, Lock, Layers } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type MaterialType = 'Aluminium (A380)' | 'Magnesium (AZ91D)' | 'Zinc (Zamak 3)' | 'Die Steel (H13)' | 'Brass (C36000)';
type ModeType = 'linear' | 'shrinkage' | 'assembly';

export function ThermalExpansionWidget() {
  const [mode, setMode] = useState<ModeType>('linear');
  const [length, setLength] = useState(100);
  
  // Linear mode
  const [deltaT, setDeltaT] = useState(150);
  const [material, setMaterial] = useState<MaterialType>('Aluminium (A380)');
  const [isConstrained, setIsConstrained] = useState(false);

  // For shrinkage mode
  const [ejectTemp, setEjectTemp] = useState(300);
  const [roomTemp, setRoomTemp] = useState(25);

  // For Assembly mode
  const [outerMaterial, setOuterMaterial] = useState<MaterialType>('Aluminium (A380)');
  const [innerMaterial, setInnerMaterial] = useState<MaterialType>('Die Steel (H13)');
  const [nominalDiameter, setNominalDiameter] = useState(50);
  const [outerTemp, setOuterTemp] = useState(150); // Heating housing
  const [innerTemp, setInnerTemp] = useState(25);  // Room temp insert
  const [initialInterference, setInitialInterference] = useState(0.05); // 50 microns

  const materialsData: Record<MaterialType, { name: string, alpha: number, solidus?: number, E: number }> = {
    'Aluminium (A380)': { name: 'Aluminium', alpha: 23e-6, solidus: 540, E: 71 }, // E in GPa
    'Magnesium (AZ91D)': { name: 'Magnesium', alpha: 26e-6, solidus: 470, E: 45 },
    'Zinc (Zamak 3)': { name: 'Zinc', alpha: 27e-6, solidus: 380, E: 85 },
    'Die Steel (H13)': { name: 'Die Steel', alpha: 12e-6, solidus: 1400, E: 210 },
    'Brass (C36000)': { name: 'Brass', alpha: 20.5e-6, solidus: 900, E: 97 }
  };

  const currentMat = materialsData[material];

  // --- Calculations ---

  // 1. Linear mode
  const expansion = length * currentMat.alpha * deltaT;
  const expansionPercentage = (expansion / length) * 100;
  // Thermal stress (if constrained): σ = E * α * ΔT
  // E is in GPa (10^9 N/m^2) = 1000 MPa
  const thermalStressMpa = isConstrained ? currentMat.E * 1000 * currentMat.alpha * deltaT : 0;

  // 2. Shrinkage mode (Die to Room)
  const deltaTShrink = Math.max(0, ejectTemp - roomTemp);
  const shrinkageRate = currentMat.alpha * deltaTShrink;
  const shrinkagePercent = shrinkageRate * 100;
  const dieDimension = length * (1 + shrinkageRate);
  const totalShrinkage = dieDimension - length;

  // 3. Assembly Mode
  const outerAlpha = materialsData[outerMaterial].alpha;
  const innerAlpha = materialsData[innerMaterial].alpha;
  
  // Change in diameter from Room Temp (25C assumed as base)
  const outerExpansion = nominalDiameter * outerAlpha * (outerTemp - 25);
  const innerExpansion = nominalDiameter * innerAlpha * (innerTemp - 25);
  
  const outerHotDiameter = nominalDiameter + outerExpansion;
  const innerHotDiameter = (nominalDiameter + initialInterference) + innerExpansion;
  
  const assemblyClearance = outerHotDiameter - innerHotDiameter; // if positive, it fits loosely

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-sm border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-sm bg-[#2D3139] flex items-center justify-center">
          <Thermometer className="w-4 h-4 text-[#F27D26]" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Advanced Thermal Expansion</h3>
          <p className="text-xs text-[#8E9299]">Calculate linear expansion, die shrinkage, thermal stresses, and assembly clearances.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <div className="flex gap-2 mb-6 bg-[#16191E] p-1 border border-[#2D3139] rounded-sm">
            <button 
              onClick={() => setMode('linear')} 
              className={`flex-1 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-sm ${mode === 'linear' ? 'bg-[#2D3139] text-[#2196F3]' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Linear Expansion
            </button>
            <button 
              onClick={() => setMode('shrinkage')} 
              className={`flex-1 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-sm ${mode === 'shrinkage' ? 'bg-[#2D3139] text-[#F2C94C]' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Die Shrinkage
            </button>
            <button 
              onClick={() => setMode('assembly')} 
              className={`flex-1 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-sm ${mode === 'assembly' ? 'bg-[#2D3139] text-[#F27D26]' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Assembly (Interference)
            </button>
          </div>

          <div className="space-y-6">
            {mode === 'linear' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Material</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(materialsData) as MaterialType[]).map((key) => (
                      <button
                        key={key}
                        onClick={() => setMaterial(key)}
                        className={`px-3 py-1.5 text-[9px] uppercase font-bold tracking-widest border transition-colors rounded-sm ${
                          material === key ? 'bg-[#2196F3]/10 text-[#2196F3] border-[#2196F3]/50' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:border-gray-500'
                        }`}
                      >
                        {materialsData[key].name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Nominal Length (L)</span>
                    <span className="font-mono text-white text-xs">{length} mm</span>
                  </label>
                  <input type="range" min="10" max="1000" step="10" value={length} onChange={(e) => setLength(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#2196F3]" />
                </div>

                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Temp Difference (ΔT)</span>
                    <span className="font-mono text-[#FF4444] text-xs">+{deltaT} °C</span>
                  </label>
                  <input type="range" min="10" max="800" step="10" value={deltaT} onChange={(e) => setDeltaT(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#FF4444]" />
                </div>

                <div className="flex items-center gap-3 bg-[#1A1D23] p-3 border border-[#2D3139] rounded-sm cursor-pointer" onClick={() => setIsConstrained(!isConstrained)}>
                  <div className={`w-4 h-4 rounded-sm border flex items-center justify-center ${isConstrained ? 'bg-[#FF4444] border-[#FF4444]' : 'border-gray-500'}`}>
                    {isConstrained && <Lock className="w-3 h-3 text-white" />}
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-gray-300">Fully Constrained Ends</div>
                    <div className="text-[9px] text-gray-500">Calculates compressive thermal stress if expansion is restricted</div>
                  </div>
                </div>
              </motion.div>
            )}

            {mode === 'shrinkage' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Die Cast Material</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(materialsData) as MaterialType[]).filter(k => k !== 'Die Steel (H13)' && k !== 'Brass (C36000)').map((key) => (
                      <button
                        key={key}
                        onClick={() => setMaterial(key)}
                        className={`px-3 py-1.5 text-[9px] uppercase font-bold tracking-widest border transition-colors rounded-sm ${
                          material === key ? 'bg-[#F2C94C]/10 text-[#F2C94C] border-[#F2C94C]/50' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:border-gray-500'
                        }`}
                      >
                        {materialsData[key].name}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Target Part Dimension (L)</span>
                    <span className="font-mono text-white text-xs">{length} mm</span>
                  </label>
                  <input type="range" min="10" max="1000" step="10" value={length} onChange={(e) => setLength(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F2C94C]" />
                </div>

                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-[#FF4444] mb-2">
                    <span>Ejection Temperature</span>
                    <span className="font-mono text-white text-xs">{ejectTemp} °C</span>
                  </label>
                  <input type="range" min="100" max={currentMat.solidus || 600} step="10" value={ejectTemp} onChange={(e) => setEjectTemp(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#FF4444]" />
                </div>
                
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-[#2196F3] mb-2">
                    <span>Room Temperature</span>
                    <span className="font-mono text-white text-xs">{roomTemp} °C</span>
                  </label>
                  <input type="range" min="0" max="50" step="5" value={roomTemp} onChange={(e) => setRoomTemp(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#2196F3]" />
                </div>
              </motion.div>
            )}

            {mode === 'assembly' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div className="text-[10px] uppercase font-bold text-[#F27D26] border-b border-[#2D3139] pb-2">Outer Housing</div>
                    <select 
                      value={outerMaterial} 
                      onChange={(e) => setOuterMaterial(e.target.value as MaterialType)}
                      className="w-full bg-[#16191E] border border-[#2D3139] text-xs text-white p-2 rounded-sm outline-none focus:border-[#F27D26]"
                    >
                      {(Object.keys(materialsData) as MaterialType[]).map(k => <option key={k} value={k}>{materialsData[k].name}</option>)}
                    </select>
                    <div>
                      <label className="flex justify-between text-[9px] uppercase font-bold text-gray-500 mb-2">
                        <span>Heating Temp</span>
                        <span className="font-mono text-[#FF4444]">{outerTemp}°C</span>
                      </label>
                      <input type="range" min="25" max="350" step="5" value={outerTemp} onChange={(e) => setOuterTemp(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#FF4444]" />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="text-[10px] uppercase font-bold text-[#2196F3] border-b border-[#2D3139] pb-2">Inner Insert (Pin)</div>
                    <select 
                      value={innerMaterial} 
                      onChange={(e) => setInnerMaterial(e.target.value as MaterialType)}
                      className="w-full bg-[#16191E] border border-[#2D3139] text-xs text-white p-2 rounded-sm outline-none focus:border-[#2196F3]"
                    >
                      {(Object.keys(materialsData) as MaterialType[]).map(k => <option key={k} value={k}>{materialsData[k].name}</option>)}
                    </select>
                    <div>
                      <label className="flex justify-between text-[9px] uppercase font-bold text-gray-500 mb-2">
                        <span>Cooling Temp</span>
                        <span className="font-mono text-[#2196F3]">{innerTemp}°C</span>
                      </label>
                      <input type="range" min="-196" max="25" step="5" value={innerTemp} onChange={(e) => setInnerTemp(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#2196F3]" />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#2D3139]">
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Nominal Interface Diameter</span>
                    <span className="font-mono text-white text-xs">{nominalDiameter} mm</span>
                  </label>
                  <input type="range" min="10" max="300" step="5" value={nominalDiameter} onChange={(e) => setNominalDiameter(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#E0E0E0]" />
                </div>
                
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Initial Cold Interference (Press Fit)</span>
                    <span className="font-mono text-[#F2C94C] text-xs">{initialInterference.toFixed(3)} mm</span>
                  </label>
                  <input type="range" min="0.01" max="0.2" step="0.01" value={initialInterference} onChange={(e) => setInitialInterference(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F2C94C]" />
                </div>
              </motion.div>
            )}
          </div>
        </div>
        
        <div className="lg:col-span-5 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-[#2D3139] pt-6 lg:pt-0 lg:pl-8">
          
          <div className="space-y-4 mb-8">
            {mode === 'linear' && (
              <>
                <div className="bg-[#16191E] border border-[#2D3139] p-4 text-center rounded-sm">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Linear Expansion (ΔL)</div>
                  <div className="font-mono text-3xl text-[#2196F3] font-bold">{expansion.toFixed(3)} <span className="text-sm text-[#8E9299] font-normal">mm</span></div>
                </div>
                <div className="bg-[#16191E] border border-[#2D3139] p-4 text-center rounded-sm">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Volumetric Expansion</div>
                  <div className="font-mono text-xl text-[#E0E0E0]">{(expansionPercentage * 3).toFixed(3)} <span className="text-xs text-[#8E9299] font-normal">%</span></div>
                </div>
                {isConstrained && (
                  <div className="bg-[#FF4444]/10 border border-[#FF4444]/30 p-4 text-center rounded-sm">
                    <div className="text-[10px] text-[#FF4444] uppercase tracking-widest mb-1 font-bold">Compressive Stress</div>
                    <div className="font-mono text-xl text-white font-bold">{thermalStressMpa.toFixed(0)} <span className="text-xs text-[#8E9299] font-normal">MPa</span></div>
                    <div className="text-[9px] text-[#FF4444] mt-1 opacity-80">(If expansion is rigidly blocked)</div>
                  </div>
                )}
              </>
            )}

            {mode === 'shrinkage' && (
              <>
                <div className="bg-[#16191E] border border-[#2D3139] p-4 text-center rounded-sm">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Tooling Dimension (Cavity)</div>
                  <div className="font-mono text-3xl text-[#F2C94C] font-bold">{dieDimension.toFixed(3)} <span className="text-sm text-[#8E9299] font-normal">mm</span></div>
                </div>
                <div className="bg-[#16191E] border border-[#2D3139] p-4 text-center rounded-sm">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Shrinkage Rate</div>
                  <div className="font-mono text-xl text-[#E0E0E0]">{shrinkagePercent.toFixed(2)} <span className="text-xs text-[#8E9299] font-normal">%</span></div>
                  <div className="text-[9px] text-gray-500 mt-1">{totalShrinkage.toFixed(3)} mm total shrinkage</div>
                </div>
              </>
            )}

            {mode === 'assembly' && (
              <>
                <div className={`border p-4 text-center rounded-sm ${assemblyClearance >= 0 ? 'bg-[#44FF44]/10 border-[#44FF44]/30' : 'bg-[#FF4444]/10 border-[#FF4444]/30'}`}>
                  <div className={`text-[10px] uppercase tracking-widest mb-1 font-bold ${assemblyClearance >= 0 ? 'text-[#44FF44]' : 'text-[#FF4444]'}`}>
                    Hot Assembly Clearance
                  </div>
                  <div className="font-mono text-3xl text-white font-bold">{assemblyClearance >= 0 ? '+' : ''}{assemblyClearance.toFixed(3)} <span className="text-sm font-normal opacity-70">mm</span></div>
                  <div className="text-[9px] text-gray-400 mt-1">
                    {assemblyClearance >= 0 ? 'Parts will slip together freely.' : 'Interference remains. Cannot assemble.'}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-[#16191E] border border-[#2D3139] p-3 text-center rounded-sm">
                    <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Housing Δ</div>
                    <div className="font-mono text-sm text-[#F27D26]">+{outerExpansion.toFixed(3)} mm</div>
                  </div>
                  <div className="bg-[#16191E] border border-[#2D3139] p-3 text-center rounded-sm">
                    <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Insert Δ</div>
                    <div className="font-mono text-sm text-[#2196F3]">{innerExpansion >= 0 ? '+' : ''}{innerExpansion.toFixed(3)} mm</div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex-1 bg-[#16191E] border border-[#2D3139] rounded-sm relative overflow-hidden min-h-[200px] flex items-center justify-center p-4">
             <div className="absolute top-3 left-3 text-[9px] font-bold text-gray-500 uppercase tracking-widest z-10">
               Visualizer
             </div>
             
             {mode === 'linear' && (
               <div className="w-full relative h-16 flex items-center justify-center mt-4">
                 <div className="absolute w-[60%] h-12 bg-[#2D3139] rounded-sm border border-[#3D4149] flex items-center justify-center">
                   <span className="text-[9px] font-mono text-gray-500 z-10">{length}mm</span>
                 </div>
                 
                 <motion.div 
                   className="absolute h-12 bg-[#2196F3] opacity-30 rounded-sm"
                   style={{ left: '20%' }} // aligning with the 60% width block (20% left margin)
                   animate={{ width: `${60 + (expansionPercentage * 10)}%` }} // exaggerated visual
                   transition={{ duration: 0.5 }}
                 />
                 
                 {isConstrained && (
                   <>
                     <div className="absolute left-[15%] h-16 w-2 bg-[#8E9299]" />
                     <div className="absolute right-[15%] h-16 w-2 bg-[#8E9299]" />
                     <motion.div 
                       className="absolute inset-0 flex items-center justify-center"
                       animate={{ opacity: [0.2, 0.6, 0.2] }}
                       transition={{ repeat: Infinity, duration: 1.5 }}
                     >
                        <div className="w-[60%] h-10 border-t-2 border-b-2 border-[#FF4444] opacity-50" />
                     </motion.div>
                   </>
                 )}
               </div>
             )}

             {mode === 'shrinkage' && (
               <div className="relative flex items-center justify-center w-full h-full mt-4">
                 <div className="w-32 h-32 border-2 border-dashed border-[#F2C94C] rounded-sm flex items-center justify-center relative">
                    <span className="absolute -top-5 text-[9px] font-mono text-[#F2C94C]">Cavity ({dieDimension.toFixed(2)})</span>
                    
                    <motion.div
                      className="w-full h-full bg-[#2196F3] opacity-50 flex items-center justify-center border border-[#2196F3]"
                      animate={{ scale: [1, length/dieDimension, length/dieDimension, 1] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <span className="text-[9px] font-mono text-white opacity-80 mix-blend-difference">Part ({length})</span>
                    </motion.div>
                 </div>
               </div>
             )}

             {mode === 'assembly' && (
               <div className="relative flex items-center justify-center w-full h-full mt-4">
                 {/* Outer Housing */}
                 <motion.div 
                   className="absolute w-32 h-32 border-[8px] border-[#F27D26] rounded-full flex items-center justify-center opacity-80"
                   animate={{ scale: outerTemp > 25 ? 1.1 : 1 }}
                   transition={{ duration: 1 }}
                 />
                 
                 {/* Inner Insert */}
                 <motion.div 
                   className="absolute w-28 h-28 bg-[#2196F3] rounded-full flex items-center justify-center opacity-80"
                   animate={{ scale: innerTemp < 25 ? 0.9 : 1 }}
                   transition={{ duration: 1 }}
                 >
                   <span className="text-[9px] font-mono text-white font-bold whitespace-nowrap">
                     {assemblyClearance >= 0 ? 'FITS' : 'STUCK'}
                   </span>
                 </motion.div>
                 
                 {assemblyClearance >= 0 && (
                   <motion.div 
                     className="absolute w-32 h-32 rounded-full border-2 border-dashed border-[#44FF44]"
                     animate={{ rotate: 360 }}
                     transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                   />
                 )}
               </div>
             )}
          </div>
        </div>
      </div>
    
      <WidgetExplanation 
        title="Thermal Expansion & Assembly Dynamics" 
        howToUse="Select a mode. Linear Expansion calculates basic length changes and stress. Die Shrinkage aids in tool sizing. Assembly simulates interference fits (shrink fits) by calculating dimensional clearances at temperature." 
        interpretation="Die cast alloys have high CTEs compared to steel. This causes significant shrinkage post-ejection (requiring oversize cavities), and can create stress or looseness in multi-material assemblies (like steel bearings in aluminum housings) operating at extreme temperatures." 
      />
    </div>
  );
}

