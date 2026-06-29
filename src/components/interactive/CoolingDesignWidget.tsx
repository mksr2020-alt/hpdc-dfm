import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Flame, Droplets, Activity } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type FluidType = 'water' | 'oil';
type ModeType = 'flow' | 'heat';

export function CoolingDesignWidget() {
  const [fluid, setFluid] = useState<FluidType>('water');
  const [mode, setMode] = useState<ModeType>('flow');
  const [distance, setDistance] = useState(15); // Distance from cavity (D)
  const [diameter, setDiameter] = useState(10); // Diameter of cooling line (d)
  const [flowRate, setFlowRate] = useState(10); // L/min (Q)
  const [channelLength, setChannelLength] = useState(1.0); // m

  // Fluid properties
  const properties = {
    water: { rho: 1000, mu: 0.001, k: 0.6, pr: 7.0, cp: 4184, color: '#2196F3' }, // rho [kg/m3], mu [Pa.s], k [W/mK]
    oil: { rho: 850, mu: 0.015, k: 0.15, pr: 150, cp: 2000, color: '#F2C94C' }
  };

  const currentProps = properties[fluid];

  // Calculations
  const ratio = distance / diameter;
  const velocity = (21.22 * flowRate) / Math.pow(diameter, 2); // m/s
  const reynolds = (currentProps.rho * velocity * (diameter / 1000)) / currentProps.mu;

  let flowRegime = 'Laminar';
  let nu = 4.36; // Laminar Nusselt number (uniform heat flux)
  let frictionFactor = reynolds > 0 ? 64 / reynolds : 0;

  if (reynolds > 4000) {
    flowRegime = 'Turbulent';
    nu = 0.023 * Math.pow(reynolds, 0.8) * Math.pow(currentProps.pr, 0.4); // Dittus-Boelter
    frictionFactor = 0.316 * Math.pow(reynolds, -0.25); // Blasius
  } else if (reynolds > 2300) {
    flowRegime = 'Transitional';
    nu = 0.023 * Math.pow(reynolds, 0.8) * Math.pow(currentProps.pr, 0.4); 
    frictionFactor = 0.316 * Math.pow(reynolds, -0.25);
  }

  // Heat Transfer Coefficient (W/m²K)
  const htc = (nu * currentProps.k) / (diameter / 1000); 

  // Pressure Drop (bar) = f * (L/D) * (rho * V^2 / 2) / 100000
  const pressureDrop = (frictionFactor * (channelLength / (diameter / 1000)) * (currentProps.rho * Math.pow(velocity, 2) / 2)) / 100000;

  const getStatus = () => {
    if (distance < 10) return 'danger';
    if (ratio > 2.5 || ratio < 1.2 || flowRegime === 'Laminar') return 'warning';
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
    if (distance < 10) return 'Danger: Cooling line too close. High risk of thermal shock and die cracking.';
    if (ratio > 2.5) return 'Warning: Line too far. Poor heat extraction leading to long cycle times.';
    if (flowRegime === 'Laminar') return 'Warning: Flow is laminar. Heat transfer coefficient is very low. Increase flow rate.';
    if (ratio < 1.2) return 'Warning: Line slightly close to cavity. Monitor for premature heat checking.';
    return 'Optimal: Good channel placement and turbulent flow for maximum heat extraction.';
  };

  // Base cooling power 0-100%
  const distanceFactor = Math.max(0, 1 - Math.abs(ratio - 1.8) / 2);
  const flowFactor = Math.min(1, Math.log10(reynolds) / 5); // logarithmic scaling for turbulent benefits
  const coolingPower = Math.round(distanceFactor * flowFactor * 100);

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded bg-[#2D3139] flex items-center justify-center">
          <Activity className="w-4 h-4 text-[#F27D26]" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Advanced Thermal & Flow</h3>
          <p className="text-xs text-[#8E9299]">Optimize channel placement and fluid dynamics for heat transfer.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="flex gap-2 mb-6">
            <button 
              onClick={() => setMode('flow')} 
              className={`flex-1 py-2 text-[10px] uppercase font-bold tracking-widest border transition-colors ${mode === 'flow' ? 'bg-[#44FF44] text-black border-[#44FF44]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}
            >
              Flow Dynamics
            </button>
            <button 
              onClick={() => setMode('heat')} 
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-[10px] uppercase font-bold tracking-widest border transition-colors ${mode === 'heat' ? 'bg-[#FF4444] text-white border-[#FF4444]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}
            >
              <Flame className="w-3 h-3" />
              Heat Transfer
            </button>
          </div>

          <div className="flex gap-2 mb-8">
            <button 
              onClick={() => setFluid('water')} 
              className={`flex-1 py-2 text-[10px] uppercase font-bold tracking-widest border transition-colors ${fluid === 'water' ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}
            >
              Water
            </button>
            <button 
              onClick={() => setFluid('oil')} 
              className={`flex-1 py-2 text-[10px] uppercase font-bold tracking-widest border transition-colors ${fluid === 'oil' ? 'bg-[#F2C94C] text-black border-[#F2C94C]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}
            >
              Hot Oil
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Distance from Cavity (D)</span>
                <span className="font-mono text-[#F27D26] text-xs">{distance} mm</span>
              </label>
              <input
                type="range" min="5" max="40" step="1" value={distance}
                onChange={(e) => setDistance(parseInt(e.target.value))}
                className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
              />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono">
                <span>5</span><span>40</span>
              </div>
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Channel Diameter (d)</span>
                <span className="font-mono text-[#F27D26] text-xs">{diameter} mm</span>
              </label>
              <input
                type="range" min="5" max="30" step="1" value={diameter}
                onChange={(e) => setDiameter(parseInt(e.target.value))}
                className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
              />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono">
                <span>5</span><span>30</span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#2D3139]">
              <label className="flex justify-between text-[10px] uppercase font-bold text-[#2196F3] mb-2">
                <span style={{ color: currentProps.color }}>Flow Rate (Q)</span>
                <span className="font-mono text-white text-xs">{flowRate} L/min</span>
              </label>
              <input
                type="range" min="1" max="50" step="1" value={flowRate}
                onChange={(e) => setFlowRate(parseInt(e.target.value))}
                className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer"
                style={{ accentColor: currentProps.color }}
              />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono">
                <span>1</span><span>50</span>
              </div>
            </div>

            {mode === 'heat' && (
              <div className="pt-4 border-t border-[#2D3139]">
                <label className="flex justify-between text-[10px] uppercase font-bold text-[#FF4444] mb-2">
                  <span>Channel Length (L)</span>
                  <span className="font-mono text-white text-xs">{channelLength.toFixed(1)} m</span>
                </label>
                <input
                  type="range" min="0.1" max="5" step="0.1" value={channelLength}
                  onChange={(e) => setChannelLength(parseFloat(e.target.value))}
                  className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#FF4444]"
                />
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-3 gap-3 mt-8 mb-6">
            {mode === 'flow' ? (
              <>
                <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
                  <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">D/d Ratio</div>
                  <div className="font-mono text-xl text-[#E0E0E0]">{ratio.toFixed(1)}</div>
                </div>
                <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
                  <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Velocity</div>
                  <div className="font-mono text-xl text-[#E0E0E0]">{velocity.toFixed(1)} <span className="text-[10px] text-gray-500">m/s</span></div>
                </div>
                <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
                  <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Reynolds</div>
                  <div className={`font-mono text-xl ${flowRegime === 'Turbulent' ? 'text-[#44FF44]' : (flowRegime === 'Transitional' ? 'text-[#F2C94C]' : 'text-[#FF4444]')}`}>
                    {(reynolds/1000).toFixed(1)}k
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded flex flex-col justify-center">
                  <div className="text-[9px] text-[#FF4444] uppercase tracking-widest mb-1">Nusselt No.</div>
                  <div className="font-mono text-lg text-[#E0E0E0]">{nu.toFixed(1)}</div>
                </div>
                <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded flex flex-col justify-center">
                  <div className="text-[9px] text-[#FF4444] uppercase tracking-widest mb-1">HTC (h)</div>
                  <div className="font-mono text-lg text-[#E0E0E0]">{htc.toFixed(0)} <span className="text-[9px] text-gray-500">W/m²K</span></div>
                </div>
                <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded flex flex-col justify-center">
                  <div className="text-[9px] text-[#FF4444] uppercase tracking-widest mb-1">Press. Drop</div>
                  <div className="font-mono text-lg text-[#E0E0E0]">{pressureDrop.toFixed(2)} <span className="text-[9px] text-gray-500">bar/m</span></div>
                </div>
              </>
            )}
          </div>

          <div className="p-4 bg-[#1A1D23] border border-[#2D3139] rounded">
            <div className={`flex items-start gap-3 ${getStatusColor()}`}>
              {status === 'optimal' ? <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" /> : <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />}
              <div>
                <p className="font-bold text-[10px] uppercase tracking-widest">{status}</p>
                <p className="text-[#8E9299] text-xs mt-1 leading-relaxed">{getMessage()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[400px]">
          <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
            <span>Die Section Thermal Map</span>
            <span className="text-[9px] text-[#F27D26]">Cooling Power: {coolingPower}%</span>
          </div>
          
          <div className="relative w-full h-full flex flex-col items-end overflow-hidden mt-12">
             
             {/* Cavity Surface (Left) */}
             <div className="absolute left-0 top-0 bottom-0 w-12 bg-[#3D4149] border-r-2 border-[#F27D26] z-10 flex items-center justify-center">
               <div className="-rotate-90 text-[10px] text-[#E0E0E0] font-mono whitespace-nowrap tracking-widest absolute">CAVITY (650°C)</div>
             </div>

             {/* Heat Gradient from Cavity */}
             <div 
                className="absolute left-12 top-0 bottom-0 right-0 transition-opacity duration-500"
                style={{
                  background: `linear-gradient(90deg, rgba(255,68,68,${0.6 + (1 - coolingPower/100) * 0.4}) 0%, rgba(242,125,38,${0.2 + (1 - coolingPower/100) * 0.3}) ${30 + (1 - coolingPower/100) * 70}%, transparent 100%)`
                }}
             ></div>

             {/* Cooling Channel */}
             <motion.div 
               className="absolute top-1/2 -translate-y-1/2 rounded-full border-2 flex items-center justify-center bg-[#0F1115] z-20 overflow-hidden"
               style={{ 
                 left: `${48 + (distance * 4)}px`, // Base left (12px * 4 scale) = 48px
                 width: `${diameter * 4}px`, 
                 height: `${diameter * 4}px`,
                 borderColor: currentProps.color,
                 boxShadow: `0 0 ${coolingPower / 2}px ${currentProps.color}40`
               }}
               layout
             >
               {/* Fluid animation based on velocity/reynolds */}
               <motion.div 
                 className="w-full h-full rounded-full opacity-80"
                 style={{ backgroundColor: currentProps.color }}
                 animate={flowRegime === 'Turbulent' ? { 
                   scale: [0.8, 1.1, 0.9, 1.0], 
                   rotate: [0, 90, 180, 360],
                   borderRadius: ['50%', '40%', '45%', '50%']
                 } : {
                   scale: [0.9, 1, 0.9],
                   opacity: [0.5, 0.8, 0.5]
                 }}
                 transition={{ 
                   repeat: Infinity, 
                   duration: Math.max(0.2, 2 / velocity), 
                   ease: flowRegime === 'Turbulent' ? "linear" : "easeInOut" 
                 }}
               />
               
               {/* Laminar Flow Visualizer Overlay */}
               {flowRegime === 'Laminar' && (
                 <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-1/2 h-[2px] bg-white/50 rounded-full" />
                 </div>
               )}
               {/* Turbulent Flow Visualizer Overlay */}
               {flowRegime === 'Turbulent' && Array.from({length: 3}).map((_, i) => (
                 <motion.div
                   key={i}
                   className="absolute w-2 h-2 rounded-full bg-white/60"
                   animate={{
                     x: [0, (Math.random() - 0.5) * diameter * 2, 0],
                     y: [0, (Math.random() - 0.5) * diameter * 2, 0],
                   }}
                   transition={{
                     repeat: Infinity,
                     duration: 0.2 + Math.random() * 0.3,
                     ease: "linear"
                   }}
                 />
               ))}
             </motion.div>

             {/* Heat flow indicators towards cooling channel */}
             <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                <defs>
                  <linearGradient id="heatFlowG" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FF4444" stopOpacity="0.8" />
                    <stop offset="100%" stopColor={currentProps.color} stopOpacity="0.8" />
                  </linearGradient>
                </defs>
                {ratio > 0 && ratio < 5 && Array.from({ length: 7 }).map((_, i) => (
                  <motion.line
                    key={i}
                    x1="48"
                    y1={40 + (i * 45)}
                    x2={48 + (distance * 4)}
                    y2="200"
                    stroke="url(#heatFlowG)"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    animate={{ strokeDashoffset: [20, 0] }}
                    transition={{ duration: Math.max(0.2, 1.5 - coolingPower/100), repeat: Infinity, ease: "linear" }}
                    opacity={Math.max(0.1, (coolingPower / 100) * (1 - Math.abs(i - 3)/4))}
                  />
                ))}
             </svg>

             {/* Danger Crack Simulation */}
             {distance < 10 && (
               <motion.div 
                 className="absolute top-1/2 left-12 w-24 h-[3px] bg-[#E0E0E0] z-30"
                 style={{ originX: 0, rotate: 15 }}
                 animate={{ opacity: [0, 1, 0] }}
                 transition={{ repeat: Infinity, duration: 0.2 }}
               />
             )}

             {/* Scale Indicator */}
             <div className="absolute bottom-4 left-16 right-4 border-t border-dashed border-[#8E9299]">
               <span className="absolute left-0 top-1 text-[8px] text-[#8E9299] font-mono tracking-widest">DIE STEEL (H13)</span>
             </div>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Cooling Design" howToUse="Adjust cooling channel diameter, depth from the surface, and coolant flow rate. Observe the heat transfer coefficient and cooling efficiency." interpretation="Proper cooling design ensures uniform heat extraction. Channels placed too close to the cavity can cause thermal fatigue (heat checking) in the die steel, while channels too far are ineffective." />
    </div>
  );
}

