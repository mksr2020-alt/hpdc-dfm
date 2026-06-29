import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Ruler, Maximize, Target, Info, CheckCircle2, ShieldAlert, Play } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type MaterialType = 'aluminum' | 'magnesium' | 'zinc';
type TolClass = 'standard' | 'precision';
type FeatureType = 'linear' | 'flatness' | 'concentricity';

export function ToleranceWidget() {
  const [dimension, setDimension] = useState(100); // mm
  const [material, setMaterial] = useState<MaterialType>('aluminum');
  const [tolClass, setTolClass] = useState<TolClass>('standard');
  const [featureType, setFeatureType] = useState<FeatureType>('linear');
  const [crossesParting, setCrossesParting] = useState(false);
  const [crossesMoving, setCrossesMoving] = useState(false);

  const calculateTolerance = () => {
    let tol = 0;
    
    if (featureType === 'linear') {
      // Linear Tolerances
      let base = 0.25;
      let mult = 0.001;
      
      if (tolClass === 'precision') {
        base = 0.05;
      }
      
      if (material === 'zinc') {
        // Zinc is slightly more stable
        base = tolClass === 'standard' ? 0.20 : 0.05;
      }
      
      tol = base;
      if (dimension > 25.4) {
        tol += (dimension - 25.4) * mult;
      }

      if (crossesParting) tol += (tolClass === 'standard' ? 0.15 : 0.08);
      if (crossesMoving) tol += (tolClass === 'standard' ? 0.20 : 0.10);
    } 
    else if (featureType === 'flatness') {
      // Flatness (over max dimension)
      let base = tolClass === 'standard' ? 0.20 : 0.13;
      let mult = tolClass === 'standard' ? 0.003 : 0.002;
      
      tol = base;
      if (dimension > 75) {
        tol += (dimension - 75) * mult;
      }
    }
    else if (featureType === 'concentricity') {
      // Concentricity (Cylindrical surfaces)
      tol = tolClass === 'standard' ? 0.20 : 0.10;
      
      if (dimension > 125) {
         tol += (dimension - 125) * 0.0015;
      }
      if (crossesParting) tol += (tolClass === 'standard' ? 0.15 : 0.08);
      if (crossesMoving) tol += (tolClass === 'standard' ? 0.20 : 0.10);
    }

    return tol;
  };

  const tolerance = calculateTolerance();

  const isHighCost = tolClass === 'precision' || (featureType === 'concentricity' && crossesParting);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleSimulate = () => {
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 2500);
  };

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[#44FF44]/10 rounded text-[#44FF44]">
          <Ruler className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Dimensional Tolerances</h3>
          <p className="text-xs text-[#8E9299]">Calculate NADCA specification standard and precision tolerances.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="mb-6">
            <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Feature Type</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFeatureType('linear')}
                className={`flex-1 py-2 px-1 text-[10px] font-bold uppercase tracking-wider rounded transition-colors border flex items-center justify-center gap-1 ${featureType === 'linear' ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'}`}
              >
                <Ruler className="w-3 h-3" /> Linear
              </button>
              <button
                onClick={() => setFeatureType('flatness')}
                className={`flex-1 py-2 px-1 text-[10px] font-bold uppercase tracking-wider rounded transition-colors border flex items-center justify-center gap-1 ${featureType === 'flatness' ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'}`}
              >
                <Maximize className="w-3 h-3" /> Flatness
              </button>
              <button
                onClick={() => setFeatureType('concentricity')}
                className={`flex-1 py-2 px-1 text-[10px] font-bold uppercase tracking-wider rounded transition-colors border flex items-center justify-center gap-1 ${featureType === 'concentricity' ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'}`}
              >
                <Target className="w-3 h-3" /> Concentricity
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Material</label>
              <select 
                value={material} 
                onChange={(e) => setMaterial(e.target.value as MaterialType)}
                className="w-full bg-[#1A1D23] border border-[#2D3139] text-xs p-2.5 text-[#E0E0E0] outline-none focus:border-[#2196F3] rounded transition-colors"
              >
                <option value="aluminum">Aluminum</option>
                <option value="magnesium">Magnesium</option>
                <option value="zinc">Zinc</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Tolerance Class</label>
              <select 
                value={tolClass} 
                onChange={(e) => setTolClass(e.target.value as TolClass)}
                className="w-full bg-[#1A1D23] border border-[#2D3139] text-xs p-2.5 text-[#E0E0E0] outline-none focus:border-[#2196F3] rounded transition-colors"
              >
                <option value="standard">Standard (NADCA)</option>
                <option value="precision">Precision (NADCA)</option>
              </select>
            </div>
          </div>

          <div className="space-y-6 mb-8">
            <div className="pt-2">
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>{featureType === 'flatness' ? 'Max Diagonal Dimension' : 'Feature Dimension L'}</span>
                <span className="font-mono text-white text-xs">{dimension.toFixed(0)} mm</span>
              </label>
              <input type="range" min="5" max="500" step="1" value={dimension} onChange={(e) => setDimension(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#2196F3]" />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono opacity-60"><span>5 mm</span><span>500 mm</span></div>
            </div>

            {featureType !== 'flatness' && (
              <div className="space-y-3 pt-4 border-t border-[#2D3139]">
                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="text-xs text-[#E0E0E0] group-hover:text-white transition-colors">Crosses Parting Line (PL)</span>
                  <div className={`w-10 h-5 rounded-full p-1 transition-colors ${crossesParting ? 'bg-[#2196F3]' : 'bg-[#2D3139]'}`}>
                    <motion.div animate={{ x: crossesParting ? 20 : 0 }} className="w-3 h-3 bg-white rounded-full" />
                  </div>
                  <input type="checkbox" checked={crossesParting} onChange={(e) => setCrossesParting(e.target.checked)} className="hidden" />
                </label>

                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="text-xs text-[#E0E0E0] group-hover:text-white transition-colors">Crosses Moving Die Component</span>
                  <div className={`w-10 h-5 rounded-full p-1 transition-colors ${crossesMoving ? 'bg-[#2196F3]' : 'bg-[#2D3139]'}`}>
                    <motion.div animate={{ x: crossesMoving ? 20 : 0 }} className="w-3 h-3 bg-white rounded-full" />
                  </div>
                  <input type="checkbox" checked={crossesMoving} onChange={(e) => setCrossesMoving(e.target.checked)} className="hidden" />
                </label>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
             <div className="bg-[#1A1D23] border border-[#2D3139] p-4 rounded flex flex-col justify-center text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-[#44FF44]/5"></div>
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1 relative z-10">{featureType === 'flatness' ? 'Flatness Tolerance' : 'Linear Tolerance (±)'}</div>
              <div className="font-mono text-2xl text-[#44FF44] font-bold relative z-10">{featureType === 'flatness' ? '' : '±'}{tolerance.toFixed(3)} <span className="text-sm font-normal text-gray-500">mm</span></div>
            </div>
             <div className="bg-[#1A1D23] border border-[#2D3139] p-4 rounded flex flex-col justify-center text-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Total Tolerance Band</div>
              <div className="font-mono text-xl text-[#E0E0E0]">{(featureType === 'flatness' ? tolerance : tolerance * 2).toFixed(3)} <span className="text-sm font-normal text-gray-500">mm</span></div>
            </div>
          </div>

          <div className={`p-3 border rounded flex items-start gap-3 ${isHighCost ? 'bg-[#FF4444]/10 border-[#FF4444]/30' : 'bg-[#44FF44]/10 border-[#44FF44]/30'}`}>
            {isHighCost ? (
              <ShieldAlert className="w-4 h-4 text-[#FF4444] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#44FF44] shrink-0 mt-0.5" />
            )}
            <p className="text-xs text-[#E0E0E0]">
              {tolClass === 'precision' 
                ? 'Precision tolerances increase tooling cost, require frequent die maintenance, and may increase cycle time. Specify only where critical.' 
                : 'Standard tolerances represent the most economical production without requiring secondary machining operations.'}
              {featureType === 'concentricity' && crossesParting && ' Concentricity across the parting line is difficult to maintain due to die shift. Consider keeping both features in the same die half.'}
            </p>
          </div>

          <button 
            onClick={handleSimulate}
            disabled={isAnimating}
            className="w-full mt-6 py-3 bg-[#2D3139] text-[#E0E0E0] hover:bg-[#3D4149] rounded disabled:opacity-50 text-[10px] font-bold uppercase tracking-widest transition-colors flex justify-center items-center gap-2"
          >
            <Play className="w-4 h-4" /> Simulate Variation
          </button>
        </div>

        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[400px]">
          <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
            <span>Dimension Topology</span>
            <span className="text-[#2196F3]">{featureType.charAt(0).toUpperCase() + featureType.slice(1)}</span>
          </div>
          
          <div className="w-full flex-1 relative flex items-center justify-center mt-8">
             <svg width="100%" height="100%" viewBox="0 0 350 280" preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#2D3139" strokeWidth="0.5" strokeDasharray="2 2" />
                </pattern>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#8E9299" />
                </marker>
                <pattern id="hatch-tol" width="4" height="4" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="4" stroke="#44FF44" strokeWidth="1" opacity="0.4" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <g>
                {featureType === 'linear' && (
                  <>
                    {/* Parting Line Indicator */}
                    {crossesParting && (
                      <g>
                        <line x1="175" y1="40" x2="175" y2="240" stroke="#FF4444" strokeWidth="1" strokeDasharray="5,5" />
                        <text x="175" y="30" fill="#FF4444" fontSize="10" textAnchor="middle">Parting Line (PL)</text>
                      </g>
                    )}
                    
                    {/* Fixed Die Half / Moving Die Half labels */}
                    {crossesParting && (
                       <g opacity="0.6">
                         <text x="100" y="50" fill="#E0E0E0" fontSize="10" textAnchor="middle">Fixed Die (Cover)</text>
                         <text x="250" y="50" fill="#E0E0E0" fontSize="10" textAnchor="middle">Moving Die (Ejector)</text>
                       </g>
                    )}

                    {/* Base Part Box */}
                    <rect 
                      x="75" y="100" 
                      width={crossesParting ? 100 : 200} 
                      height="80" 
                      fill="#2196F3" fillOpacity="0.1" stroke="#2196F3" strokeWidth="2" 
                    />
                    
                    {crossesParting && (
                      <rect 
                        x="175" y="100" 
                        width="100" 
                        height="80" 
                        fill="#2196F3" fillOpacity="0.2" stroke="#2196F3" strokeWidth="2" 
                      />
                    )}

                    {/* Moving Core / Slider Indicator */}
                    {crossesMoving && (
                      <g>
                        <motion.rect 
                          x="235" y="110" width="40" height="60" 
                          fill="#1A1D23" stroke="#F2C94C" strokeWidth="2"
                          animate={{ x: [235, 240, 235] }}
                          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                        />
                        <text x="255" y="145" fill="#F2C94C" fontSize="10" textAnchor="middle">Slider</text>
                      </g>
                    )}

                    {/* Dimension Line */}
                    <line x1="75" y1="210" x2="275" y2="210" stroke="#8E9299" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                    <text x="175" y="225" fill="#E0E0E0" fontSize="10" textAnchor="middle">L = {dimension} mm</text>
                    
                    {/* Tolerance bands visualization */}
                    <motion.rect 
                      x={75 - (tolerance * 10)} y="205" 
                      width={200 + (tolerance * 20)} height="10" 
                      fill="url(#hatch-tol)" 
                      animate={isAnimating ? { 
                        x: [75 - (tolerance * 5), 75 - (tolerance * 15), 75 - (tolerance * 5), 75 - (tolerance * 15), 75 - (tolerance * 10)],
                        width: [200 + (tolerance * 10), 200 + (tolerance * 30), 200 + (tolerance * 10), 200 + (tolerance * 30), 200 + (tolerance * 20)]
                      } : {
                        x: 75 - (tolerance * 10), width: 200 + (tolerance * 20)
                      }}
                      transition={{ duration: 2.5, ease: "easeInOut" }}
                    />
                    
                    {/* Shift visualization */}
                    {(crossesParting || crossesMoving) && (
                      <motion.g animate={isAnimating ? { x: [-3, 5, -5, 3, 0] } : { x: 0 }} transition={{ duration: 2.5, ease: "easeInOut" }}>
                        <path d="M 175 90 L 182 82 L 168 82 Z" fill="#FF4444" opacity="0.8" />
                        <text x="175" y="75" fill="#FF4444" fontSize="9" textAnchor="middle">Die Shift</text>
                      </motion.g>
                    )}
                  </>
                )}
                
                {featureType === 'flatness' && (
                  <>
                    <path d="M 50 150 L 150 110 L 300 110 L 200 150 Z" fill="#2196F3" fillOpacity="0.1" stroke="#2196F3" strokeWidth="2" />
                    
                    <motion.path 
                      d="M 50 150 L 150 110 L 300 110 L 200 150 Z" 
                      fill="none" stroke="#44FF44" strokeWidth="1" strokeDasharray="4 4"
                      animate={isAnimating ? { y: [0, -15, 15, 0] } : { y: 0 }}
                      transition={{ duration: 2.5, ease: "easeInOut" }}
                    />
                    <motion.path 
                      d="M 50 150 L 150 110 L 300 110 L 200 150 Z" 
                      fill="url(#hatch-tol)" stroke="none"
                      animate={isAnimating ? { y: [0, -15, 15, 0], opacity: [0, 0.5, 0.5, 0] } : { y: 0, opacity: 0 }}
                      transition={{ duration: 2.5, ease: "easeInOut" }}
                    />
                    
                    <line x1="50" y1="150" x2="300" y2="110" stroke="#8E9299" strokeWidth="1" strokeDasharray="2 2" />
                    <text x="175" y="125" fill="#E0E0E0" fontSize="10" textAnchor="middle" transform="rotate(-15 175 125)">Max L = {dimension} mm</text>
                    
                    <text x="175" y="180" fill="#44FF44" fontSize="10" textAnchor="middle">Tolerance Zone: {tolerance.toFixed(3)} mm (Total)</text>
                  </>
                )}

                {featureType === 'concentricity' && (
                  <>
                    {/* Parting Line Indicator */}
                    {crossesParting && (
                      <g>
                        <line x1="175" y1="40" x2="175" y2="240" stroke="#FF4444" strokeWidth="1" strokeDasharray="5,5" />
                        <text x="175" y="30" fill="#FF4444" fontSize="10" textAnchor="middle">Parting Line (PL)</text>
                      </g>
                    )}
                    
                    <circle cx="175" cy="140" r="60" fill="#2196F3" fillOpacity="0.1" stroke="#2196F3" strokeWidth="2" />
                    
                    <motion.circle 
                      cx="175" cy="140" r="40" 
                      fill="none" stroke="#F2C94C" strokeWidth="2"
                      animate={isAnimating && crossesParting ? { cx: [175, 180, 170, 175], cy: [140, 135, 145, 140] } : { cx: 175, cy: 140 }}
                      transition={{ duration: 2.5, ease: "easeInOut" }}
                    />
                    
                    <circle cx="175" cy="140" r="2" fill="#E0E0E0" />
                    <line x1="100" y1="140" x2="250" y2="140" stroke="#8E9299" strokeWidth="0.5" strokeDasharray="4 4" />
                    <line x1="175" y1="65" x2="175" y2="215" stroke="#8E9299" strokeWidth="0.5" strokeDasharray="4 4" />
                    
                    <motion.circle 
                      cx="175" cy="140" r="60" 
                      fill="none" stroke="#44FF44" strokeWidth="1" strokeDasharray="2 2"
                      animate={isAnimating ? { r: [60, 60 + tolerance * 10, 60 - tolerance * 5, 60] } : { r: 60 }}
                      transition={{ duration: 2.5, ease: "easeInOut" }}
                    />
                    
                    <text x="175" y="230" fill="#44FF44" fontSize="10" textAnchor="middle">Tolerance Zone: {tolerance.toFixed(3)} mm (Total)</text>
                  </>
                )}
              </g>
             </svg>
          </div>
          <div className="absolute bottom-0 w-full p-4 bg-[#1A1D23] border-t border-[#2D3139] z-40">
             <div className="flex items-start gap-2">
               <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#8E9299]" />
               <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                 {featureType === 'linear' && 'Linear tolerances govern size between features. Crossing parting lines or moving die components requires adding tool shift tolerances.'}
                 {featureType === 'flatness' && 'Flatness tolerance specifies a tolerance zone defined by two parallel planes within which the surface must lie.'}
                 {featureType === 'concentricity' && 'Concentricity tolerance controls the coaxiality of cylindrical features. Shifts across the parting line significantly impact this.'}
               </p>
             </div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Tolerance" howToUse="Select precision levels and feature size. Run the variation simulation to visualize the tolerance zone." interpretation="Standard tolerances are cheaper but allow more variation. Precision tolerances require tighter process control, more frequent tool maintenance, and increase piece price." />
    </div>
  );
}


