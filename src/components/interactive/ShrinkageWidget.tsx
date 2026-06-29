import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Info, ArrowLeftRight, Lock, Box, Scaling, Beaker } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type MaterialType = 'Aluminium (A380)' | 'Magnesium (AZ91D)' | 'Zinc (Zamak 3)' | 'Brass (C36000)';
type FeatureType = 'free_outer' | 'constrained_inner' | 'across_pl';
type ModeType = 'linear' | 'volumetric';

export function ShrinkageWidget() {
  const [mode, setMode] = useState<ModeType>('linear');
  const [dimension, setDimension] = useState(150); // mm
  const [volume, setVolume] = useState(100); // cm3
  const [alloy, setAlloy] = useState<MaterialType>('Aluminium (A380)');
  const [feature, setFeature] = useState<FeatureType>('free_outer');
  
  const materialData: Record<MaterialType, { name: string, free: number, constrained: number, acrossPL: number, volumetric: number, solidus: number, liquidus: number }> = {
    'Aluminium (A380)': { name: 'Aluminium', free: 0.006, constrained: 0.004, acrossPL: 0.005, volumetric: 6.5, solidus: 540, liquidus: 595 },
    'Magnesium (AZ91D)': { name: 'Magnesium', free: 0.005, constrained: 0.0035, acrossPL: 0.004, volumetric: 4.2, solidus: 470, liquidus: 595 },
    'Zinc (Zamak 3)': { name: 'Zinc', free: 0.004, constrained: 0.003, acrossPL: 0.0035, volumetric: 3.0, solidus: 380, liquidus: 390 },
    'Brass (C36000)': { name: 'Brass', free: 0.015, constrained: 0.010, acrossPL: 0.012, volumetric: 7.5, solidus: 900, liquidus: 925 }
  };

  const currentMat = materialData[alloy];
  
  // Linear calculations
  let activeRate = currentMat.free;
  if (feature === 'constrained_inner') activeRate = currentMat.constrained;
  if (feature === 'across_pl') activeRate = currentMat.acrossPL;
  
  const expectedShrinkage = dimension * activeRate;
  const toolDimension = dimension * (1 + activeRate);

  // Volumetric calculations
  const totalVolumeShrinkagePercent = currentMat.volumetric;
  const lostVolumeCm3 = volume * (totalVolumeShrinkagePercent / 100);
  const intensificationNeeded = lostVolumeCm3; 

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-sm border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-sm bg-[#2D3139] flex items-center justify-center">
          <Scaling className="w-4 h-4 text-[#F2C94C]" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Solidification & Shrinkage</h3>
          <p className="text-xs text-[#8E9299]">Calculate tool cavity sizing and volumetric feeding requirements.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <div className="flex gap-2 mb-6 bg-[#16191E] p-1 border border-[#2D3139] rounded-sm">
            <button 
              onClick={() => setMode('linear')} 
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-sm ${mode === 'linear' ? 'bg-[#2D3139] text-[#F2C94C]' : 'text-gray-500 hover:text-gray-300'}`}
            >
              <Maximize2 className="w-3 h-3" />
              Linear (Tool Sizing)
            </button>
            <button 
              onClick={() => setMode('volumetric')} 
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-sm ${mode === 'volumetric' ? 'bg-[#2D3139] text-[#2196F3]' : 'text-gray-500 hover:text-gray-300'}`}
            >
              <Box className="w-3 h-3" />
              Volumetric (Porosity)
            </button>
          </div>

          <div className="mb-6">
            <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
              <span>Alloy</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(materialData) as MaterialType[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setAlloy(key)}
                  className={`px-3 py-1.5 text-[9px] uppercase tracking-widest font-bold border transition-colors rounded-sm ${
                    alloy === key 
                      ? 'bg-[#F2C94C]/10 text-[#F2C94C] border-[#F2C94C]/50' 
                      : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:border-gray-500'
                  }`}
                >
                  {materialData[key].name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            {mode === 'linear' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Feature Constraint</span>
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setFeature('free_outer')}
                      className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 border transition-colors rounded-sm ${feature === 'free_outer' ? 'bg-[#2196F3]/10 text-[#2196F3] border-[#2196F3]/50' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}
                    >
                      <ArrowLeftRight className="w-4 h-4 mb-1" />
                      <span className="text-[9px] uppercase font-bold tracking-widest">Free (Outer)</span>
                    </button>
                    <button
                      onClick={() => setFeature('constrained_inner')}
                      className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 border transition-colors rounded-sm ${feature === 'constrained_inner' ? 'bg-[#FF4444]/10 text-[#FF4444] border-[#FF4444]/50' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}
                    >
                      <Lock className="w-4 h-4 mb-1" />
                      <span className="text-[9px] uppercase font-bold tracking-widest">Constrained (Core)</span>
                    </button>
                    <button
                      onClick={() => setFeature('across_pl')}
                      className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 border transition-colors rounded-sm ${feature === 'across_pl' ? 'bg-[#F27D26]/10 text-[#F27D26] border-[#F27D26]/50' : 'bg-[#16191E] text-gray-500 border-[#2D3139]'}`}
                    >
                      <Scaling className="w-4 h-4 mb-1" />
                      <span className="text-[9px] uppercase font-bold tracking-widest">Across Parting Line</span>
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#2D3139]">
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Target Final Dimension (Cold Part)</span>
                    <span className="font-mono text-white text-xs">{dimension} mm</span>
                  </label>
                  <input
                    type="range" min="10" max="500" step="5" value={dimension}
                    onChange={(e) => setDimension(parseInt(e.target.value))}
                    className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F2C94C]"
                  />
                </div>
              </motion.div>
            )}

            {mode === 'volumetric' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div>
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Part Volume</span>
                    <span className="font-mono text-white text-xs">{volume} cm³</span>
                  </label>
                  <input
                    type="range" min="10" max="2000" step="10" value={volume}
                    onChange={(e) => setVolume(parseInt(e.target.value))}
                    className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#2196F3]"
                  />
                </div>
                
                <div className="bg-[#16191E] border border-[#2D3139] p-4 rounded-sm">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Solidification Range</span>
                    <span className="text-[9px] text-gray-400 font-mono">{currentMat.solidus}°C - {currentMat.liquidus}°C</span>
                  </div>
                  <div className="h-2 w-full bg-[#2D3139] rounded-sm overflow-hidden flex">
                    <div className="h-full bg-[#3D4149] w-1/3" />
                    <div className="h-full bg-gradient-to-r from-[#FF4444] to-[#F27D26] w-1/3" />
                    <div className="h-full bg-[#2196F3] w-1/3" />
                  </div>
                  <div className="flex justify-between text-[8px] text-gray-500 mt-1 uppercase font-bold">
                    <span>Solid</span>
                    <span>Mushy Zone (Shrinkage occurs here)</span>
                    <span>Liquid</span>
                  </div>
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
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Required Tool Cavity Size</div>
                  <div className="font-mono text-3xl text-[#F2C94C] font-bold">{toolDimension.toFixed(3)} <span className="text-sm font-normal opacity-70">mm</span></div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-[#16191E] border border-[#2D3139] p-3 text-center rounded-sm">
                    <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Applied Rate</div>
                    <div className="font-mono text-sm text-[#E0E0E0]">{(activeRate * 100).toFixed(2)}%</div>
                  </div>
                  <div className="bg-[#16191E] border border-[#2D3139] p-3 text-center rounded-sm">
                    <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Abs. Shrinkage</div>
                    <div className="font-mono text-sm text-[#FF4444]">{expectedShrinkage.toFixed(3)} mm</div>
                  </div>
                </div>
              </>
            )}

            {mode === 'volumetric' && (
              <>
                <div className="bg-[#16191E] border border-[#2D3139] p-4 text-center rounded-sm">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Total Shrinkage Volume</div>
                  <div className="font-mono text-3xl text-[#2196F3] font-bold">{lostVolumeCm3.toFixed(2)} <span className="text-sm font-normal opacity-70">cm³</span></div>
                  <div className="text-[9px] text-[#2196F3] mt-1 opacity-80">(Requires intensifier feeding to prevent voids)</div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-[#16191E] border border-[#2D3139] p-3 text-center rounded-sm">
                    <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Volumetric Rate</div>
                    <div className="font-mono text-sm text-[#E0E0E0]">{totalVolumeShrinkagePercent.toFixed(1)}%</div>
                  </div>
                  <div className="bg-[#16191E] border border-[#2D3139] p-3 text-center rounded-sm">
                    <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Porosity Risk</div>
                    <div className={`font-mono text-sm ${totalVolumeShrinkagePercent > 5 ? 'text-[#FF4444]' : 'text-[#F2C94C]'}`}>
                      {totalVolumeShrinkagePercent > 5 ? 'HIGH' : 'MODERATE'}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded-sm relative overflow-hidden h-full min-h-[250px]">
            <div className="absolute top-3 left-3 text-[9px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
               <span>Visualization</span>
            </div>
            
            <div className="w-full flex flex-col items-center justify-center relative flex-1 p-0 overflow-hidden">
               {/* Blueprint Background */}
               <div className="absolute inset-0 bg-[#0F1115]" />
               <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(#2D3139 1px, transparent 1px), linear-gradient(90deg, #2D3139 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
               
               {mode === 'linear' && (
                 <div className="w-full h-full flex items-center justify-center relative">
                   {/* Tool Cavity Guide */}
                   <div className="absolute top-1/2 left-12 right-12 h-20 -translate-y-1/2 border-2 border-dashed border-[#F2C94C] z-10 flex items-start justify-center shadow-[0_0_15px_rgba(242,201,76,0.1)]">
                      <div className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 bg-[#0F1115] px-3 py-0.5 text-[9px] text-[#F2C94C] font-mono border border-[#F2C94C]/30 rounded-sm whitespace-nowrap">Tool Cavity: {toolDimension.toFixed(2)}mm</div>
                      
                      {/* Blueprint dimension lines */}
                      <div className="absolute -left-6 top-0 bottom-0 border-l border-gray-600 flex items-center justify-center">
                         <div className="w-6 border-b border-gray-600 absolute top-0" />
                         <div className="w-6 border-b border-gray-600 absolute bottom-0" />
                      </div>
                   </div>
                   
                   {feature === 'constrained_inner' && (
                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-28 bg-[#1A1D23] border-2 border-[#3D4149] rounded-sm flex items-center justify-center z-20 shadow-2xl">
                       <div className="flex flex-col items-center justify-center gap-1 opacity-50">
                         <Lock className="w-3 h-3 text-[#8E9299]" />
                         <span className="text-[9px] text-[#8E9299] font-mono font-bold tracking-widest text-center">STEEL<br/>CORE</span>
                       </div>
                       {/* Stress indicators on the core edges */}
                       <motion.div className="absolute -left-1 top-4 bottom-4 w-1 bg-[#FF4444] blur-[2px]" animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ duration: 2, repeat: Infinity }} />
                       <motion.div className="absolute -right-1 top-4 bottom-4 w-1 bg-[#FF4444] blur-[2px]" animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ duration: 2, repeat: Infinity, delay: 1 }} />
                     </div>
                   )}

                   {feature === 'across_pl' && (
                     <div className="absolute top-1/2 -translate-y-1/2 w-full h-[2px] bg-[#FF4444] border-t border-[#FF4444] z-40 opacity-70 flex items-center justify-end shadow-[0_0_10px_rgba(255,68,68,0.5)]">
                       <span className="absolute bottom-full mb-1 right-4 text-[8px] text-[#FF4444] font-mono bg-[#0F1115] px-2 py-0.5 border border-[#FF4444]/30 whitespace-nowrap">PARTING LINE</span>
                     </div>
                   )}
                   
                   {/* Casting part */}
                   <motion.div 
                     className="absolute top-1/2 -translate-y-1/2 h-20 flex items-center justify-center z-30 overflow-hidden shadow-lg"
                     animate={{ 
                       width: ['calc(100% - 6rem)', `calc(${100 - (activeRate * 500)}% - 6rem)`], 
                       backgroundColor: ['#F27D26', '#4D5159'],
                       borderColor: ['#FF8A3D', '#5D6169']
                     }}
                     style={{ borderWidth: '1px' }}
                     transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                   >
                      {/* Metal Texture Overlay */}
                      <div className="absolute inset-0 opacity-20 mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }} />
                      
                      {feature === 'constrained_inner' ? (
                        <motion.div 
                          className="absolute inset-y-0 bg-[#0F1115] border-x border-[#3D4149]"
                          style={{ width: '5rem' }} 
                        />
                      ) : (
                        <span className="absolute bottom-2 right-4 text-[10px] text-white/50 font-mono tracking-widest uppercase whitespace-nowrap hidden sm:block">Cast Alloy</span>
                      )}
                      
                      {/* Heat waves escaping */}
                      <motion.div 
                        className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-transparent"
                        animate={{ y: ['100%', '-100%'], opacity: [0, 0.5, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      />
                   </motion.div>
                   
                   {/* Dimension indicators */}
                   <motion.div 
                     className="absolute top-1/2 translate-y-16 border-b-2 border-[#E0E0E0] flex justify-center z-40"
                     animate={{ width: ['calc(100% - 6rem)', `calc(${100 - (activeRate * 500)}% - 6rem)`] }}
                     transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                   >
                     <div className="absolute -bottom-1.5 left-0 w-0.5 h-3 bg-[#E0E0E0]" />
                     <div className="absolute -bottom-1.5 right-0 w-0.5 h-3 bg-[#E0E0E0]" />
                     <span className="absolute top-full mt-1.5 bg-[#0F1115] px-2 py-0.5 border border-gray-600 text-[9px] text-[#E0E0E0] font-mono shadow-md rounded-sm whitespace-nowrap">Final Part: {dimension.toFixed(2)}mm</span>
                   </motion.div>
                 </div>
               )}

               {mode === 'volumetric' && (
                 <div className="relative w-full h-full flex flex-col items-center justify-center p-6">
                    <div className="relative w-36 h-36 flex items-center justify-center perspective-1000">
                      {/* Gate/Runner feeding */}
                      <div className="absolute -left-12 top-1/2 -translate-y-1/2 w-16 h-4 bg-gradient-to-r from-[#2196F3] to-transparent opacity-30 z-0" />
                      
                      {/* 3D-ish Isometric Box representing volume */}
                      <motion.div 
                        className="absolute inset-0 border-2 border-dashed border-[#2196F3]/50 rounded-sm z-10 shadow-[0_0_20px_rgba(33,150,243,0.1)]"
                        animate={{ scale: [1, 1, 1, 1] }}
                      >
                        <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 text-[9px] font-mono text-[#2196F3] whitespace-nowrap bg-[#0F1115] px-2 py-0.5 border border-[#2196F3]/30 rounded-sm">Cavity Vol: {volume.toFixed(1)}cm³</span>
                      </motion.div>
                      
                      {/* Solid State (Shrunk) */}
                      <motion.div 
                        className="absolute bg-gradient-to-br from-[#4D5159] to-[#2D3139] rounded-sm border border-gray-400 flex flex-col items-center justify-center overflow-hidden z-20 shadow-2xl"
                        animate={{ 
                          width: ['100%', '100%', `${100 - (totalVolumeShrinkagePercent * 1.5)}%`, `${100 - (totalVolumeShrinkagePercent * 1.5)}%`],
                          height: ['100%', '100%', `${100 - (totalVolumeShrinkagePercent * 1.5)}%`, `${100 - (totalVolumeShrinkagePercent * 1.5)}%`]
                        }}
                        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                      >
                        {/* Metal Texture Overlay */}
                        <div className="absolute inset-0 opacity-30 mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }} />
                        
                        <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[9px] font-mono text-white/80 tracking-widest z-30 whitespace-nowrap hidden sm:block">SOLIDIFIED</span>
                        
                        {/* Voids / Porosity Simulation */}
                        <motion.div 
                          className="absolute w-8 h-8 bg-gradient-to-br from-black/80 to-transparent rounded-full blur-[2px] z-20"
                          animate={{ opacity: [0, 0, 1, 1], scale: [0, 0, 1, 1] }}
                          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                          style={{ top: '15%', left: '25%' }}
                        />
                        <motion.div 
                          className="absolute w-12 h-10 bg-gradient-to-tr from-black/90 to-transparent rounded-full blur-[3px] z-20"
                          animate={{ opacity: [0, 0, 1, 1], scale: [0, 0, 1, 1] }}
                          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                          style={{ bottom: '15%', right: '15%' }}
                        />
                        
                        {/* Cooling gradient effect */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-br from-[#F27D26]/40 to-transparent z-10 mix-blend-color-burn"
                          animate={{ opacity: [1, 1, 0, 0] }}
                          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                        />
                      </motion.div>

                      {/* Intensification Vector */}
                      <motion.div 
                        className="absolute right-full mr-2 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 z-30"
                        animate={{ x: [0, 5, 5, 0], opacity: [0, 1, 1, 0] }}
                        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                      >
                         <div className="text-[8px] text-[#2196F3] font-bold uppercase tracking-widest whitespace-nowrap bg-[#0F1115] px-1 py-0.5 border border-[#2196F3]/30 rounded-sm">Intensify</div>
                         <div className="flex items-center">
                            <div className="w-6 h-0.5 bg-[#2196F3]" />
                            <div className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[5px] border-l-[#2196F3]" />
                         </div>
                      </motion.div>
                    </div>
                 </div>
               )}
            </div>
            
            <div className="w-full p-3 bg-[#1A1D23] border-t border-[#2D3139] z-50">
               <div className="flex items-start gap-2">
                 <Info className="w-3 h-3 text-gray-400 mt-0.5 shrink-0" />
                 <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                   {mode === 'linear' 
                     ? "Constrained features shrink less because the steel core physically resists contraction during cooling." 
                     : "Volumetric shrinkage occurs during phase change from liquid to solid. Plunger intensification is required to feed additional metal and prevent internal voids."}
                 </p>
               </div>
             </div>
          </div>
        </div>
      </div>
    
      <WidgetExplanation 
        title="Shrinkage & Solidification Analysis" 
        howToUse="Toggle between Linear for precise tool cavity sizing based on feature constraints, and Volumetric for understanding feeding requirements and porosity risks." 
        interpretation="Die casting alloys shrink significantly upon solidification. Linear shrinkage dictates tool dimensions, while volumetric shrinkage dictates the volume of extra metal that must be squeezed into the cavity during the intensification phase to prevent shrinkage porosity." 
      />
    </div>
  );
}

