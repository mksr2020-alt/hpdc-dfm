import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Square, Info, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type MaterialType = 'Aluminium (A380)' | 'Magnesium (AZ91D)' | 'Zinc (Zamak 3)' | 'Steel (H13)';
type ProfileType = 'rectangle' | 'hollow_rect' | 'ibeam' | 'circle' | 'hollow_circle';
type BoundaryType = 'simply_supported' | 'cantilever' | 'fixed_fixed';

export function MomentOfInertiaWidget() {
  const [material, setMaterial] = useState<MaterialType>('Aluminium (A380)');
  const [profile, setProfile] = useState<ProfileType>('rectangle');
  const [boundary, setBoundary] = useState<BoundaryType>('simply_supported');
  const [width, setWidth] = useState(40); // b or outer diameter
  const [height, setHeight] = useState(60); // h
  const [thickness, setThickness] = useState(5); // t
  const [length, setLength] = useState(200); // L
  const [load, setLoad] = useState(1000); // N

  const youngsModulus = {
    'Aluminium (A380)': 71000,
    'Magnesium (AZ91D)': 45000, // Less stiff
    'Zinc (Zamak 3)': 85000, 
    'Steel (H13)': 210000 // Very stiff
  };

  const densities = {
    'Aluminium (A380)': 2.71e-6, // kg/mm^3
    'Magnesium (AZ91D)': 1.81e-6,
    'Zinc (Zamak 3)': 6.6e-6,
    'Steel (H13)': 7.78e-6
  };

  const yieldStrengths = {
    'Aluminium (A380)': 160, // MPa
    'Magnesium (AZ91D)': 150,
    'Zinc (Zamak 3)': 210,
    'Steel (H13)': 1200
  };

  let inertia = 0; // I (mm^4)
  let area = 0; // mm^2

  if (profile === 'rectangle') {
    inertia = (width * Math.pow(height, 3)) / 12;
    area = width * height;
  } else if (profile === 'hollow_rect') {
    const w_inner = Math.max(0, width - 2 * thickness);
    const h_inner = Math.max(0, height - 2 * thickness);
    inertia = ((width * Math.pow(height, 3)) / 12) - ((w_inner * Math.pow(h_inner, 3)) / 12);
    area = (width * height) - (w_inner * h_inner);
  } else if (profile === 'ibeam') {
    const h_web = Math.max(0, height - 2 * thickness);
    const w_empty = Math.max(0, width - thickness);
    inertia = ((width * Math.pow(height, 3)) / 12) - ((w_empty * Math.pow(h_web, 3)) / 12);
    area = 2 * (width * thickness) + h_web * thickness;
  } else if (profile === 'circle') {
    inertia = (Math.PI * Math.pow(width, 4)) / 64;
    area = Math.PI * Math.pow(width / 2, 2);
  } else if (profile === 'hollow_circle') {
    const d_inner = Math.max(0, width - 2 * thickness);
    inertia = (Math.PI * (Math.pow(width, 4) - Math.pow(d_inner, 4))) / 64;
    area = Math.PI * (Math.pow(width / 2, 2) - Math.pow(d_inner / 2, 2));
  }

  const E = youngsModulus[material]; // MPa
  const mass = area * length * densities[material] * 1000; // grams
  const c = (profile === 'circle' || profile === 'hollow_circle') ? width / 2 : height / 2;
  const Z = inertia / c; // Section Modulus mm^3
  
  let deflection = 0; // mm
  let maxMoment = 0; // N*mm

  if (boundary === 'simply_supported') {
    deflection = inertia > 0 ? (load * Math.pow(length, 3)) / (48 * E * inertia) : 0;
    maxMoment = (load * length) / 4;
  } else if (boundary === 'cantilever') {
    deflection = inertia > 0 ? (load * Math.pow(length, 3)) / (3 * E * inertia) : 0;
    maxMoment = load * length;
  } else if (boundary === 'fixed_fixed') {
    deflection = inertia > 0 ? (load * Math.pow(length, 3)) / (192 * E * inertia) : 0;
    maxMoment = (load * length) / 8;
  }

  const maxStress = Z > 0 ? maxMoment / Z : 0; // MPa
  const safetyFactor = maxStress > 0 ? yieldStrengths[material] / maxStress : 999;
  
  // Visual cap for deflection to prevent svg breaking
  const visualDeflection = Math.min(deflection * 15, 60);
  const isCircular = profile === 'circle' || profile === 'hollow_circle';
  const displayHeight = isCircular ? width : height;

  const topY = 140 - displayHeight / 2;
  const botY = 140 + displayHeight / 2;

  const getBeamPath = () => {
    if (boundary === 'simply_supported') {
      return `M 20 ${topY} Q 140 ${topY + visualDeflection * 2} 260 ${topY} L 260 ${botY} Q 140 ${botY + visualDeflection * 2} 20 ${botY} Z`;
    } else if (boundary === 'cantilever') {
      return `M 20 ${topY} C 140 ${topY}, 200 ${topY + visualDeflection}, 260 ${topY + visualDeflection} L 260 ${botY} C 200 ${botY + visualDeflection}, 140 ${botY}, 20 ${botY} Z`;
    } else if (boundary === 'fixed_fixed') {
      return `M 20 ${topY} C 80 ${topY}, 100 ${topY + visualDeflection}, 140 ${topY + visualDeflection} S 200 ${topY}, 260 ${topY} L 260 ${botY} C 200 ${botY}, 180 ${botY + visualDeflection}, 140 ${botY + visualDeflection} S 80 ${botY}, 20 ${botY} Z`;
    }
    return '';
  };

  const getLoadArrowGroup = () => {
    let arrowX = 140;
    let arrowYOffset = visualDeflection;
    if (boundary === 'cantilever') {
      arrowX = 250;
    }
    return (
      <motion.g animate={{ y: arrowYOffset }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
        <line x1={arrowX} y1={40 - displayHeight/2} x2={arrowX} y2={120 - displayHeight/2} stroke="#FF4444" strokeWidth="3" />
        <polygon points={`${arrowX - 5},${110 - displayHeight/2} ${arrowX + 5},${110 - displayHeight/2} ${arrowX},${120 - displayHeight/2}`} fill="#FF4444" />
        <text x={arrowX} y={30 - displayHeight/2} fill="#FF4444" fontSize="12" fontWeight="bold" textAnchor="middle">P = {load}N</text>
      </motion.g>
    );
  };

  const getStatusColor = () => {
    if (safetyFactor < 1) return 'text-[#FF4444]';
    if (safetyFactor < 2) return 'text-[#F27D26]';
    return 'text-[#44FF44]';
  };

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded bg-[#2D3139] flex items-center justify-center">
          <Square className="w-4 h-4 text-[#F27D26]" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Moment of Inertia & Structural Integrity</h3>
          <p className="text-xs text-[#8E9299]">Deep dive into beam bending stiffness, mass efficiency, and stress analysis.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          {/* Material Selection */}
          <div className="flex flex-wrap gap-2 mb-4">
            {(Object.keys(youngsModulus) as MaterialType[]).map(m => (
              <button
                key={m}
                onClick={() => setMaterial(m)}
                className={`flex-1 min-w-[80px] py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${material === m ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}
              >
                {m.split(' ')[0]}
              </button>
            ))}
          </div>

          {/* Profile Selection */}
          <div className="flex flex-wrap gap-2 mb-4">
            <button onClick={() => setProfile('rectangle')} className={`px-3 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${profile === 'rectangle' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Solid Rect</button>
            <button onClick={() => setProfile('hollow_rect')} className={`px-3 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${profile === 'hollow_rect' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Box Tube</button>
            <button onClick={() => setProfile('ibeam')} className={`px-3 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${profile === 'ibeam' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>I-Beam</button>
            <button onClick={() => setProfile('circle')} className={`px-3 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${profile === 'circle' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Solid Circ</button>
            <button onClick={() => setProfile('hollow_circle')} className={`px-3 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${profile === 'hollow_circle' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Pipe</button>
          </div>

          {/* Boundary Condition */}
          <div className="flex flex-wrap gap-2 mb-8">
            <button onClick={() => setBoundary('simply_supported')} className={`px-3 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${boundary === 'simply_supported' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Simply Supported</button>
            <button onClick={() => setBoundary('cantilever')} className={`px-3 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${boundary === 'cantilever' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Cantilever</button>
            <button onClick={() => setBoundary('fixed_fixed')} className={`px-3 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${boundary === 'fixed_fixed' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Fixed-Fixed</button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>{isCircular ? 'Outer Diameter (D)' : 'Profile Width (b)'}</span>
                <span className="font-mono text-[#F27D26] text-xs">{width} mm</span>
              </label>
              <input type="range" min="10" max="100" step="1" value={width} onChange={(e) => setWidth(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>10</span><span>100</span></div>
            </div>

            {!isCircular && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Profile Height (h)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{height} mm</span>
                </label>
                <input type="range" min="10" max="150" step="1" value={height} onChange={(e) => setHeight(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>10</span><span>150</span></div>
              </motion.div>
            )}

            {profile !== 'rectangle' && profile !== 'circle' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2 mt-6">
                  <span>Wall Thickness (t)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{thickness} mm</span>
                </label>
                <input type="range" min="1" max={Math.min(width/2 - 1, isCircular ? width/2 - 1 : height/3 - 1, 30)} step="1" value={thickness} onChange={(e) => setThickness(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>1</span><span>Max</span></div>
              </motion.div>
            )}

            <div className="pt-4 border-t border-[#2D3139]">
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Beam Span Length (L)</span>
                <span className="font-mono text-[#E0E0E0] text-xs">{length} mm</span>
              </label>
              <input type="range" min="100" max="1000" step="10" value={length} onChange={(e) => setLength(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#E0E0E0]" />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>100</span><span>1000</span></div>
            </div>

            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-[#FF4444] mb-2">
                <span>Applied Center Load (P)</span>
                <span className="font-mono text-[#FF4444] text-xs">{load} N</span>
              </label>
              <input type="range" min="10" max="10000" step="50" value={load} onChange={(e) => setLoad(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#FF4444]" />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>10</span><span>10000</span></div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-8">
            <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Area / Mass</div>
              <div className="font-mono text-lg text-[#E0E0E0]">{area.toFixed(0)} <span className="text-[10px] text-[#8E9299]">mm²</span></div>
              <div className="font-mono text-[10px] text-[#8E9299]">{mass.toFixed(0)} g</div>
            </div>
            <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Inertia (I)</div>
              <div className="font-mono text-lg text-[#44FF44]">{(inertia/10000).toFixed(1)}e4</div>
              <div className="font-mono text-[10px] text-[#8E9299]">mm⁴</div>
            </div>
            <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Modulus (Z)</div>
              <div className="font-mono text-lg text-[#44FF44]">{(Z/1000).toFixed(1)}e3</div>
              <div className="font-mono text-[10px] text-[#8E9299]">mm³</div>
            </div>
            <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Deflection (δ)</div>
              <div className={`font-mono text-lg ${deflection > 5 ? 'text-[#FF4444]' : 'text-[#F27D26]'}`}>{deflection.toFixed(2)}</div>
              <div className="font-mono text-[10px] text-[#8E9299]">mm</div>
            </div>
            <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Max Stress (σ)</div>
              <div className="font-mono text-lg text-[#F27D26]">{maxStress.toFixed(1)}</div>
              <div className="font-mono text-[10px] text-[#8E9299]">MPa</div>
            </div>
            <div className={`bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded`}>
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Safety Factor</div>
              <div className={`font-mono text-lg ${getStatusColor()}`}>{safetyFactor.toFixed(1)}</div>
              <div className="font-mono text-[10px] text-[#8E9299]">Target &gt; 1.5</div>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[450px]">
           <div className="absolute top-4 left-4 right-4 flex justify-between z-10">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Beam Deflection Simulation</span>
              <div className={`flex items-center gap-1 ${getStatusColor()}`}>
                {safetyFactor >= 1.5 ? <CheckCircle2 className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
                <span className="text-[9px] font-bold uppercase tracking-widest">{safetyFactor >= 1.5 ? 'Safe' : safetyFactor >= 1.0 ? 'Marginal' : 'Failure Risk'}</span>
              </div>
           </div>
           
           <div className="relative w-full flex-1 min-h-[220px] bg-[#0F1115] flex items-center justify-center mt-12 border-b border-[#2D3139]">
             <svg width="280" height="200" viewBox="0 0 280 200" className="overflow-visible">
               {/* Supports based on boundary condition */}
               {boundary === 'simply_supported' && (
                 <>
                   <path d="M 20 140 L 10 160 L 30 160 Z" fill="#2D3139" />
                   <path d="M 260 140 L 250 160 L 270 160 Z" fill="#2D3139" />
                   <circle cx="260" cy="165" r="5" fill="#16191E" stroke="#2D3139" />
                 </>
               )}
               {boundary === 'cantilever' && (
                 <rect x="0" y="80" width="20" height="120" fill="#2D3139" />
               )}
               {boundary === 'fixed_fixed' && (
                 <>
                   <rect x="0" y="80" width="20" height="120" fill="#2D3139" />
                   <rect x="260" y="80" width="20" height="120" fill="#2D3139" />
                 </>
               )}

               {/* Original un-deflected axis */}
               <line x1="20" y1="140" x2="260" y2="140" stroke="#8E9299" strokeDasharray="4 4" strokeWidth="1" opacity="0.3" />

               {/* The Beam */}
               <motion.path 
                 d={getBeamPath()}
                 fill="#3D4149" 
                 stroke="#E0E0E0" 
                 strokeWidth="1"
                 animate={{ d: getBeamPath() }}
                 transition={{ type: 'spring', stiffness: 200, damping: 20 }}
               />

               {/* Applied Load Arrow */}
               {getLoadArrowGroup()}
             </svg>
           </div>

           <div className="flex-1 w-full bg-[#1A1D23] flex items-center justify-center relative p-4 min-h-[160px]">
             <div className="absolute top-2 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Cross Section</div>
             <svg width="120" height="120" viewBox="-60 -60 120 120" className="overflow-visible mt-2">
                <defs>
                 <mask id="hollowCircleMaskI">
                   <rect x="-60" y="-60" width="120" height="120" fill="white" />
                   <circle cx="0" cy="0" r={Math.max(0, width/2 - thickness)} fill="black" />
                 </mask>
                 <mask id="hollowRectMaskI">
                   <rect x="-60" y="-60" width="120" height="120" fill="white" />
                   <rect x={-Math.max(0, width/2 - thickness)} y={-Math.max(0, height/2 - thickness)} width={Math.max(0, width - 2*thickness)} height={Math.max(0, height - 2*thickness)} fill="black" />
                 </mask>
                </defs>

               <motion.g transition={{ type: 'spring', stiffness: 200 }} stroke="#E0E0E0" strokeWidth="1" fill="#4A5568">
                 {profile === 'rectangle' && (
                   <rect x={-width/2} y={-height/2} width={width} height={height} />
                 )}
                 {profile === 'hollow_rect' && (
                   <g>
                     <rect x={-width/2} y={-height/2} width={width} height={height} mask="url(#hollowRectMaskI)" />
                     <rect x={-(width/2 - thickness)} y={-(height/2 - thickness)} width={width - 2*thickness} height={height - 2*thickness} fill="none" />
                   </g>
                 )}
                 {profile === 'ibeam' && (
                   <path d={`M ${-width/2} ${-height/2} L ${width/2} ${-height/2} L ${width/2} ${-height/2 + thickness} L ${thickness/2} ${-height/2 + thickness} L ${thickness/2} ${height/2 - thickness} L ${width/2} ${height/2 - thickness} L ${width/2} ${height/2} L ${-width/2} ${height/2} L ${-width/2} ${height/2 - thickness} L ${-thickness/2} ${height/2 - thickness} L ${-thickness/2} ${-height/2 + thickness} L ${-width/2} ${-height/2 + thickness} Z`} />
                 )}
                 {profile === 'circle' && (
                   <circle cx="0" cy="0" r={width/2} />
                 )}
                 {profile === 'hollow_circle' && (
                   <g>
                     <circle cx="0" cy="0" r={width/2} mask="url(#hollowCircleMaskI)" />
                     <circle cx="0" cy="0" r={Math.max(0, width/2 - thickness)} fill="none" />
                   </g>
                 )}
               </motion.g>
               
               {/* Neutral Axis */}
               <line x1="-55" y1="0" x2="55" y2="0" stroke="#F27D26" strokeDasharray="4,4" strokeWidth="1" opacity="0.6" />
               <text x="-52" y="-4" fill="#F27D26" fontSize="8" opacity="0.8">N.A.</text>
             </svg>
           </div>
           
           <div className="w-full p-4 bg-[#1A1D23] border-t border-[#2D3139]">
             <div className="flex items-start gap-2">
               <Info className="w-3 h-3 text-gray-400 mt-0.5 shrink-0" />
               <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                 <strong>Optimization:</strong> Maximizing the Section Modulus (Z) while minimizing Area (Mass) provides the best strength-to-weight ratio. I-Beams and hollow structures achieve this by placing material far from the neutral axis.
               </p>
             </div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation 
        title="Moment Of Inertia & Stress" 
        howToUse="<p>1. Select the material and beam cross-section profile.</p><p>2. Choose the boundary condition (how the beam is supported).</p><p>3. Adjust the dimensions (width, height, thickness) and the applied center load.</p><p>4. Observe the calculated metrics like Section Modulus, Deflection, and Safety Factor.</p>" 
        interpretation="<p><strong>Moment of Inertia (I):</strong> Indicates stiffness. Higher values mean less deflection under load.</p><p><strong>Section Modulus (Z):</strong> Indicates strength. Higher values mean lower bending stress.</p><p><strong>Safety Factor:</strong> Must be > 1.0 to prevent plastic deformation (yielding). Typically, a factor > 1.5 is targeted in structural design.</p>" 
      />
    </div>
  );
}
