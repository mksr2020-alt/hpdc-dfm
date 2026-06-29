import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Hexagon, Info, ShieldAlert, CheckCircle2, Play } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type ProfileType = 'rectangle' | 'hollow_rect' | 'ibeam' | 'c_channel' | 't_profile' | 'circle' | 'hollow_circle';
type MaterialType = 'Aluminium (A380)' | 'Magnesium (AZ91D)' | 'Zinc (Zamak 3)' | 'Steel (H13)';
type LoadType = 'point' | 'uniform' | 'moment';

export function SectionModulusWidget() {
  const [profile, setProfile] = useState<ProfileType>('ibeam');
  const [material, setMaterial] = useState<MaterialType>('Aluminium (A380)');
  const [width, setWidth] = useState(50); // b or outer diameter
  const [height, setHeight] = useState(80); // h
  const [thickness, setThickness] = useState(5); // t
  const [loadType, setLoadType] = useState<LoadType>('point');
  const [beamLength, setBeamLength] = useState(1000); // L in mm
  const [appliedLoad, setAppliedLoad] = useState(1000); // F in N or M in N*m
  const [isSimulating, setIsSimulating] = useState(false);
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes('?')) {
      const params = new URLSearchParams(hash.split('?')[1]);
      
      const p = params.get('profile') as ProfileType;
      if (p) setProfile(p);
      
      const b = params.get('b');
      if (b) setWidth(Number(b));
      
      const h = params.get('h');
      if (h) setHeight(Number(h));
      
      const t = params.get('t');
      if (t) setThickness(Number(t));
      
      const mat = params.get('mat') as MaterialType;
      if (mat) setMaterial(mat);
      
      const s = params.get('source');
      if (s) setSource(s);

      const m = params.get('m');
      if (m) {
        setLoadType('moment');
        setAppliedLoad(Number(m));
        setIsSimulating(true);
        setTimeout(() => setIsSimulating(false), 2000);
      }
    }
  }, []);

  const yieldStrengths = {
    'Aluminium (A380)': 160, // MPa
    'Magnesium (AZ91D)': 150,
    'Zinc (Zamak 3)': 210,
    'Steel (H13)': 1200
  };

  const youngsModuli = {
    'Aluminium (A380)': 71000, // MPa
    'Magnesium (AZ91D)': 45000,
    'Zinc (Zamak 3)': 96000,
    'Steel (H13)': 200000
  };

  const densities = {
    'Aluminium (A380)': 2.71e-6, // kg/mm^3
    'Magnesium (AZ91D)': 1.81e-6,
    'Zinc (Zamak 3)': 6.6e-6,
    'Steel (H13)': 7.78e-6
  };

  let inertia = 0; // I (mm^4)
  let y_max = height / 2;
  let y_centroid = height / 2; // from bottom
  let area = 0;

  if (profile === 'rectangle') {
    inertia = (width * Math.pow(height, 3)) / 12;
    area = width * height;
    y_max = height / 2;
    y_centroid = height / 2;
  } else if (profile === 'hollow_rect') {
    const w_inner = Math.max(0, width - 2 * thickness);
    const h_inner = Math.max(0, height - 2 * thickness);
    inertia = ((width * Math.pow(height, 3)) / 12) - ((w_inner * Math.pow(h_inner, 3)) / 12);
    area = (width * height) - (w_inner * h_inner);
    y_max = height / 2;
    y_centroid = height / 2;
  } else if (profile === 'ibeam') {
    const h_web = Math.max(0, height - 2 * thickness);
    const w_empty = Math.max(0, width - thickness);
    inertia = ((width * Math.pow(height, 3)) / 12) - ((w_empty * Math.pow(h_web, 3)) / 12);
    area = (2 * width * thickness) + (h_web * thickness);
    y_max = height / 2;
    y_centroid = height / 2;
  } else if (profile === 'c_channel') {
    const h_web = Math.max(0, height - 2 * thickness);
    const w_empty = Math.max(0, width - thickness);
    inertia = ((width * Math.pow(height, 3)) / 12) - ((w_empty * Math.pow(h_web, 3)) / 12);
    area = (2 * width * thickness) + (h_web * thickness);
    y_max = height / 2;
    y_centroid = height / 2;
  } else if (profile === 't_profile') {
    const a_flange = width * thickness;
    const y_flange = height - thickness / 2;
    const a_web = Math.max(0, height - thickness) * thickness;
    const y_web = Math.max(0, height - thickness) / 2;
    
    area = a_flange + a_web;
    y_centroid = area > 0 ? (a_flange * y_flange + a_web * y_web) / area : height / 2;
    y_max = Math.max(y_centroid, height - y_centroid);
    
    const i_flange = (width * Math.pow(thickness, 3)) / 12 + a_flange * Math.pow(y_flange - y_centroid, 2);
    const i_web = (thickness * Math.pow(Math.max(0, height - thickness), 3)) / 12 + a_web * Math.pow(y_web - y_centroid, 2);
    inertia = i_flange + i_web;
  } else if (profile === 'circle') {
    inertia = (Math.PI * Math.pow(width, 4)) / 64;
    area = (Math.PI * Math.pow(width, 2)) / 4;
    y_max = width / 2;
    y_centroid = width / 2;
  } else if (profile === 'hollow_circle') {
    const d_inner = Math.max(0, width - 2 * thickness);
    inertia = (Math.PI * (Math.pow(width, 4) - Math.pow(d_inner, 4))) / 64;
    area = (Math.PI * (Math.pow(width, 2) - Math.pow(d_inner, 2))) / 4;
    y_max = width / 2;
    y_centroid = width / 2;
  }

  const sectionModulus = inertia / y_max; // Z in mm^3
  const efficiency = area > 0 ? sectionModulus / area : 0;
  
  // Compute bending moment (M in N*m) based on load type and appliedLoad
  let M_Nm = 0; // moment in N*m
  let F_N = appliedLoad; // if load type is force
  let maxDeflection = 0; // in mm
  const E = youngsModuli[material]; // in MPa (N/mm^2)

  if (loadType === 'point') {
    // F in N, L in mm. M_max = F*L/4.
    const M_Nmm = (F_N * beamLength) / 4;
    M_Nm = M_Nmm / 1000;
    maxDeflection = inertia > 0 ? (F_N * Math.pow(beamLength, 3)) / (48 * E * inertia) : 0;
  } else if (loadType === 'uniform') {
    // F is total load in N. M_max = F*L/8.
    const M_Nmm = (F_N * beamLength) / 8;
    M_Nm = M_Nmm / 1000;
    maxDeflection = inertia > 0 ? (5 * F_N * Math.pow(beamLength, 3)) / (384 * E * inertia) : 0;
  } else if (loadType === 'moment') {
    M_Nm = appliedLoad; // appliedLoad is directly the moment in N*m
    // Deflection under pure moment: M_max = M.
    // Assuming constant moment over length for deflection: delta = M*L^2 / (8EI)
    // M is N*m, so M*1000 is N*mm
    const M_Nmm = M_Nm * 1000;
    maxDeflection = inertia > 0 ? (M_Nmm * Math.pow(beamLength, 2)) / (8 * E * inertia) : 0;
  }

  // Bending Stress = M / Z
  // M is in N*m. Z is in mm^3 = 1e-9 m^3.
  // Stress in MPa (N/mm^2) = (M * 1000 N*mm) / Z (mm^3)
  const maxStress = sectionModulus > 0 ? (M_Nm * 1000) / sectionModulus : 0;
  const safetyFactor = maxStress > 0 ? yieldStrengths[material] / maxStress : 999;
  const linearMass = area * densities[material]; // kg/mm
  const massPerMeter = linearMass * 1000; // kg/m

  const isCircular = profile === 'circle' || profile === 'hollow_circle';
  const displayHeight = isCircular ? width : height;

  const handleSimulate = () => {
    setIsSimulating(!isSimulating);
  };

  const getStatusColor = () => {
    if (safetyFactor < 1) return 'text-[#FF4444]';
    if (safetyFactor < 2) return 'text-[#F27D26]';
    return 'text-[#44FF44]';
  };

  const handleReset = () => {
    setProfile('rectangle');
    setWidth(50);
    setHeight(50);
    setThickness(5);
    setLoadType('point');
    setBeamLength(1000);
    setAppliedLoad(1000);
    setMaterial('Aluminium (A380)');
    setSource(null);
    window.location.hash = 'section-modulus';
  };

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[#2D3139] flex items-center justify-center shrink-0">
            <Hexagon className="w-4 h-4 text-[#F27D26]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Section Modulus & Bending Stress</h3>
            <p className="text-xs text-[#8E9299]">Calculate efficiency and strength of structural profiles under bending moment.</p>
          </div>
        </div>
        
        {source && (
          <button
            onClick={handleReset}
            className="px-3 py-1.5 border border-[#2D3139] hover:bg-[#2D3139] text-[#8E9299] hover:text-white text-[9px] font-bold uppercase tracking-widest rounded transition-colors whitespace-nowrap"
          >
            Reset Defaults
          </button>
        )}
      </div>

      <AnimatePresence>
        {source && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="mb-8 p-4 rounded bg-[#44FF44]/10 border border-[#44FF44]/30 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#44FF44] shrink-0" />
              <p className="text-sm text-[#E0E0E0]">
                Loaded structural parameters from <span className="font-bold text-[#44FF44] uppercase tracking-widest">{source === 'rib' ? 'Rib Design' : 'Gusset Design'}</span> analysis.
              </p>
            </div>
            <a 
              href={source === 'rib' ? '#rib-design' : '#gusset-design'}
              className="px-4 py-2 bg-[#2D3139] hover:bg-[#3D4149] text-white text-[10px] font-bold uppercase tracking-widest rounded transition-colors whitespace-nowrap text-center"
            >
              Return to {source === 'rib' ? 'Rib Design' : 'Gusset Design'}
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div>
          {/* Material Selection */}
          <div className="flex flex-wrap gap-2 mb-4">
            {(Object.keys(yieldStrengths) as MaterialType[]).map(m => (
              <button
                key={m}
                onClick={() => setMaterial(m)}
                className={`flex-1 min-w-[80px] py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors ${material === m ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}
              >
                {m.split(' ')[0]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            <button onClick={() => setProfile('rectangle')} className={`px-2 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${profile === 'rectangle' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Solid Rect</button>
            <button onClick={() => setProfile('hollow_rect')} className={`px-2 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${profile === 'hollow_rect' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Tube</button>
            <button onClick={() => setProfile('ibeam')} className={`px-2 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${profile === 'ibeam' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>I-Beam</button>
            <button onClick={() => setProfile('c_channel')} className={`px-2 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${profile === 'c_channel' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>C-Chan</button>
            <button onClick={() => setProfile('t_profile')} className={`px-2 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${profile === 't_profile' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>T-Prof</button>
            <button onClick={() => setProfile('circle')} className={`px-2 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${profile === 'circle' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Solid Circ</button>
            <button onClick={() => setProfile('hollow_circle')} className={`px-2 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${profile === 'hollow_circle' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Pipe</button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>{isCircular ? 'Outer Diameter (D)' : 'Total Width (b)'}</span>
                <span className="font-mono text-[#F27D26] text-xs">{width.toFixed(1)} mm</span>
              </label>
              <input type="range" min="5" max="150" step="0.5" value={width} onChange={(e) => setWidth(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>5</span><span>150</span></div>
            </div>

            {!isCircular && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>Total Height (h)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{height.toFixed(1)} mm</span>
                </label>
                <input type="range" min="5" max="150" step="0.5" value={height} onChange={(e) => setHeight(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>5</span><span>150</span></div>
              </motion.div>
            )}

            {profile !== 'rectangle' && profile !== 'circle' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2 mt-6">
                  <span>Wall Thickness (t)</span>
                  <span className="font-mono text-[#F27D26] text-xs">{thickness.toFixed(1)} mm</span>
                </label>
                <input type="range" min="0.5" max={Math.max(1, Math.min(width/2 - 0.5, isCircular ? width/2 - 0.5 : height/3 - 0.5, 30))} step="0.1" value={thickness} onChange={(e) => setThickness(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>0.5</span><span>Max</span></div>
              </motion.div>
            )}
            
            <div className="pt-4 border-t border-[#2D3139]">
              <div className="flex flex-wrap gap-2 mb-4">
                <button onClick={() => setLoadType('point')} className={`px-2 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${loadType === 'point' ? 'bg-[#FF4444] text-white border-[#FF4444]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Point Load</button>
                <button onClick={() => setLoadType('uniform')} className={`px-2 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${loadType === 'uniform' ? 'bg-[#FF4444] text-white border-[#FF4444]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Uniform Load</button>
                <button onClick={() => setLoadType('moment')} className={`px-2 py-2 text-[9px] uppercase font-bold tracking-widest border transition-colors flex-1 ${loadType === 'moment' ? 'bg-[#FF4444] text-white border-[#FF4444]' : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'}`}>Pure Moment</button>
              </div>

              <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                <span>Beam Length (L)</span>
                <span className="font-mono text-[#F27D26] text-xs">{beamLength} mm</span>
              </label>
              <input type="range" min="100" max="5000" step="50" value={beamLength} onChange={(e) => setBeamLength(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono mb-4"><span>100</span><span>5000</span></div>

              <label className="flex justify-between text-[10px] uppercase font-bold text-[#FF4444] mb-2">
                <span>Applied {loadType === 'moment' ? 'Moment (M)' : 'Load (F)'}</span>
                <span className="font-mono text-white text-xs">{appliedLoad} {loadType === 'moment' ? 'N·m' : 'N'}</span>
              </label>
              <input type="range" min="10" max={loadType === 'moment' ? 5000 : 20000} step="10" value={appliedLoad} onChange={(e) => setAppliedLoad(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#FF4444]" />
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono"><span>10</span><span>{loadType === 'moment' ? 5000 : 20000}</span></div>
            </div>
            
            <button 
              onClick={handleSimulate}
              className={`w-full mt-4 py-3 text-[10px] uppercase font-bold tracking-widest rounded flex items-center justify-center gap-2 transition-colors ${isSimulating ? 'bg-[#FF4444] text-white hover:bg-[#FF6666]' : 'bg-[#2D3139] hover:bg-[#3D4149] text-[#E0E0E0]'}`}
            >
              <Play className="w-3 h-3" />
              {isSimulating ? 'Stop Simulation' : 'Simulate Bending Stress'}
            </button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-8">
            <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Mass / Length</div>
              <div className="font-mono text-lg text-[#E0E0E0]">{massPerMeter.toFixed(2)}</div>
              <div className="font-mono text-[10px] text-[#8E9299]">kg/m</div>
            </div>
            <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Inertia (I)</div>
              <div className="font-mono text-lg text-[#E0E0E0]">{(inertia/10000).toFixed(1)}e4</div>
              <div className="font-mono text-[10px] text-[#8E9299]">mm⁴</div>
            </div>
            <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Modulus (Z)</div>
              <div className="font-mono text-lg text-[#44FF44]">{(sectionModulus/1000).toFixed(1)}e3</div>
              <div className="font-mono text-[10px] text-[#8E9299]">mm³</div>
            </div>
            <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Max Deflection</div>
              <div className="font-mono text-lg text-[#2196F3]">{maxDeflection.toFixed(2)}</div>
              <div className="font-mono text-[10px] text-[#8E9299]">mm</div>
            </div>
            <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Max Moment</div>
              <div className="font-mono text-lg text-[#FF4444]">{M_Nm.toFixed(0)}</div>
              <div className="font-mono text-[10px] text-[#8E9299]">N·m</div>
            </div>
            <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Max Stress</div>
              <div className={`font-mono text-lg ${maxStress > yieldStrengths[material] ? 'text-[#FF4444]' : 'text-[#F27D26]'}`}>{maxStress.toFixed(1)}</div>
              <div className="font-mono text-[10px] text-[#8E9299]">MPa</div>
            </div>
            <div className="bg-[#1A1D23] border border-[#2D3139] p-3 text-center rounded">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Safety Factor</div>
              <div className={`font-mono text-lg ${getStatusColor()}`}>{safetyFactor > 99 ? '>99' : safetyFactor.toFixed(1)}</div>
              <div className="font-mono text-[10px] text-[#8E9299]">Target &gt; 1.5</div>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[400px]">
           <div className="absolute top-4 left-4 right-4 flex justify-between z-10">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Cross Section & Stress Profile</span>
              <div className={`flex items-center gap-1 ${getStatusColor()}`}>
                {safetyFactor >= 1.5 ? <CheckCircle2 className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
                <span className="text-[9px] font-bold uppercase tracking-widest">{safetyFactor >= 1.5 ? 'Safe' : safetyFactor >= 1.0 ? 'Marginal' : 'Failure Risk'}</span>
              </div>
           </div>
           
           <div className="relative w-full flex-1 flex items-center justify-center mt-8">
             
             {/* Neutral Axis */}
             <motion.div 
               animate={{ top: `calc(50% + ${displayHeight/2 - y_centroid}px)` }}
               className="absolute w-full h-px bg-[#F27D26] left-0 opacity-50 border-b border-dashed border-[#F27D26]" 
             />
             <motion.div 
               animate={{ top: `calc(50% + ${displayHeight/2 - y_centroid}px)` }}
               className="absolute left-4 -mt-4 text-[9px] text-[#F27D26] font-mono tracking-widest"
             >
               N.A.
             </motion.div>

             <svg width="240" height="240" viewBox="-120 -120 240 240" className="overflow-visible">
               <defs>
                 <linearGradient id="secMetal" x1="0" y1="0" x2="1" y2="1">
                   <stop offset="0%" stopColor="#8E9299" />
                   <stop offset="100%" stopColor="#4A5568" />
                 </linearGradient>
                 <linearGradient id="stressGradient" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="0%" stopColor="#FF4444" stopOpacity={0.8 * ((displayHeight - y_centroid) / y_max)} />
                   <stop offset={`${((displayHeight - y_centroid) / displayHeight) * 100}%`} stopColor="#44FF44" stopOpacity="0" />
                   <stop offset="100%" stopColor="#2196F3" stopOpacity={0.8 * (y_centroid / y_max)} />
                 </linearGradient>
                 <mask id="hollowCircleMask">
                   <rect x="-120" y="-120" width="240" height="240" fill="white" />
                   <circle cx="0" cy="0" r={width/2 - thickness} fill="black" />
                 </mask>
                 <mask id="hollowRectMask">
                   <rect x="-120" y="-120" width="240" height="240" fill="white" />
                   <rect x={-(width/2 - thickness)} y={-height/2 + thickness} width={width - 2*thickness} height={height - 2*thickness} fill="black" />
                 </mask>
               </defs>

               <motion.g 
                 stroke="#E0E0E0" 
                 strokeWidth="1"
                 animate={isSimulating ? { rotate: [0, 2, -2, 0] } : { rotate: 0 }}
                 transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: "easeInOut" } : { type: 'spring', stiffness: 200 }}
               >
                 {profile === 'rectangle' && (
                   <g>
                     <rect x={-width/2} y={-height/2} width={width} height={height} fill="url(#secMetal)" />
                     <motion.rect x={-width/2} y={-height/2} width={width} height={height} fill="url(#stressGradient)" stroke="none" animate={{ opacity: isSimulating ? [0.3, 1, 0.3] : 0 }} transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: 'easeInOut' } : { duration: 0.3 }} />
                   </g>
                 )}
                 
                 {profile === 'hollow_rect' && (
                   <g>
                     <rect x={-width/2} y={-height/2} width={width} height={height} fill="url(#secMetal)" mask="url(#hollowRectMask)" />
                     <motion.rect x={-width/2} y={-height/2} width={width} height={height} fill="url(#stressGradient)" mask="url(#hollowRectMask)" stroke="none" animate={{ opacity: isSimulating ? [0.3, 1, 0.3] : 0 }} transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: 'easeInOut' } : { duration: 0.3 }} />
                     {/* Inner border */}
                     <rect x={-(width/2 - thickness)} y={-height/2 + thickness} width={width - 2*thickness} height={height - 2*thickness} fill="none" />
                   </g>
                 )}
                 
                 {profile === 'ibeam' && (
                   <g>
                     <path d={`M ${-width/2} ${-height/2} L ${width/2} ${-height/2} L ${width/2} ${-height/2 + thickness} L ${thickness/2} ${-height/2 + thickness} L ${thickness/2} ${height/2 - thickness} L ${width/2} ${height/2 - thickness} L ${width/2} ${height/2} L ${-width/2} ${height/2} L ${-width/2} ${height/2 - thickness} L ${-thickness/2} ${height/2 - thickness} L ${-thickness/2} ${-height/2 + thickness} L ${-width/2} ${-height/2 + thickness} Z`} fill="url(#secMetal)" />
                     <motion.path d={`M ${-width/2} ${-height/2} L ${width/2} ${-height/2} L ${width/2} ${-height/2 + thickness} L ${thickness/2} ${-height/2 + thickness} L ${thickness/2} ${height/2 - thickness} L ${width/2} ${height/2 - thickness} L ${width/2} ${height/2} L ${-width/2} ${height/2} L ${-width/2} ${height/2 - thickness} L ${-thickness/2} ${height/2 - thickness} L ${-thickness/2} ${-height/2 + thickness} L ${-width/2} ${-height/2 + thickness} Z`} fill="url(#stressGradient)" stroke="none" animate={{ opacity: isSimulating ? [0.3, 1, 0.3] : 0 }} transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: 'easeInOut' } : { duration: 0.3 }} />
                   </g>
                 )}
                 
                 {profile === 'c_channel' && (
                   <g>
                     <path d={`M ${-width/2} ${-height/2} L ${width/2} ${-height/2} L ${width/2} ${-height/2 + thickness} L ${-width/2 + thickness} ${-height/2 + thickness} L ${-width/2 + thickness} ${height/2 - thickness} L ${width/2} ${height/2 - thickness} L ${width/2} ${height/2} L ${-width/2} ${height/2} Z`} fill="url(#secMetal)" />
                     <motion.path d={`M ${-width/2} ${-height/2} L ${width/2} ${-height/2} L ${width/2} ${-height/2 + thickness} L ${-width/2 + thickness} ${-height/2 + thickness} L ${-width/2 + thickness} ${height/2 - thickness} L ${width/2} ${height/2 - thickness} L ${width/2} ${height/2} L ${-width/2} ${height/2} Z`} fill="url(#stressGradient)" stroke="none" animate={{ opacity: isSimulating ? [0.3, 1, 0.3] : 0 }} transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: 'easeInOut' } : { duration: 0.3 }} />
                   </g>
                 )}

                 {profile === 't_profile' && (
                   <g>
                     <path d={`M ${-width/2} ${-height/2} L ${width/2} ${-height/2} L ${width/2} ${-height/2 + thickness} L ${thickness/2} ${-height/2 + thickness} L ${thickness/2} ${height/2} L ${-thickness/2} ${height/2} L ${-thickness/2} ${-height/2 + thickness} L ${-width/2} ${-height/2 + thickness} Z`} fill="url(#secMetal)" />
                     <motion.path d={`M ${-width/2} ${-height/2} L ${width/2} ${-height/2} L ${width/2} ${-height/2 + thickness} L ${thickness/2} ${-height/2 + thickness} L ${thickness/2} ${height/2} L ${-thickness/2} ${height/2} L ${-thickness/2} ${-height/2 + thickness} L ${-width/2} ${-height/2 + thickness} Z`} fill="url(#stressGradient)" stroke="none" animate={{ opacity: isSimulating ? [0.3, 1, 0.3] : 0 }} transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: 'easeInOut' } : { duration: 0.3 }} />
                   </g>
                 )}

                 {profile === 'circle' && (
                   <g>
                     <circle cx="0" cy="0" r={width/2} fill="url(#secMetal)" />
                     <motion.circle cx="0" cy="0" r={width/2} fill="url(#stressGradient)" stroke="none" animate={{ opacity: isSimulating ? [0.3, 1, 0.3] : 0 }} transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: 'easeInOut' } : { duration: 0.3 }} />
                   </g>
                 )}

                 {profile === 'hollow_circle' && (
                   <g>
                     <circle cx="0" cy="0" r={width/2} fill="url(#secMetal)" mask="url(#hollowCircleMask)" />
                     <motion.circle cx="0" cy="0" r={width/2} fill="url(#stressGradient)" mask="url(#hollowCircleMask)" stroke="none" animate={{ opacity: isSimulating ? [0.3, 1, 0.3] : 0 }} transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: 'easeInOut' } : { duration: 0.3 }} />
                     {/* Inner border */}
                     <circle cx="0" cy="0" r={width/2 - thickness} fill="none" />
                   </g>
                 )}
               </motion.g>

               {/* Stress Distribution Diagram */}
               <motion.g 
                 strokeWidth="1"
                 animate={isSimulating ? { scaleX: [1, 1.2, 1] } : { scaleX: 1 }}
                 transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: "easeInOut" } : { type: 'spring', stiffness: 200 }}
               >
                 <line x1={width/2 + 25} y1={displayHeight/2 - y_centroid} x2={width/2 + 25} y2={-displayHeight/2} stroke="#FF4444" strokeDasharray="2,2" />
                 <line x1={width/2 + 25} y1={displayHeight/2 - y_centroid} x2={width/2 + 25} y2={displayHeight/2} stroke="#2196F3" strokeDasharray="2,2" />
                 
                 {/* Stress profile arrows */}
                 <path d={`M ${width/2 + 25} ${displayHeight/2 - y_centroid} L ${width/2 + 25 + 40 * ((displayHeight - y_centroid) / y_max)} ${-displayHeight/2} L ${width/2 + 25} ${-displayHeight/2} Z`} fill="#FF4444" fillOpacity="0.2" stroke="#FF4444" />
                 <path d={`M ${width/2 + 25} ${displayHeight/2 - y_centroid} L ${width/2 + 25 - 40 * (y_centroid / y_max)} ${displayHeight/2} L ${width/2 + 25} ${displayHeight/2} Z`} fill="#2196F3" fillOpacity="0.2" stroke="#2196F3" />
                 
                 <text x={width/2 + 25 + 20 * ((displayHeight - y_centroid) / y_max)} y={-displayHeight/2 - 5} fill="#FF4444" fontSize="8" textAnchor="middle">Max Compressive</text>
                 <text x={width/2 + 25 - 20 * (y_centroid / y_max)} y={displayHeight/2 + 10} fill="#2196F3" fontSize="8" textAnchor="middle">Max Tensile</text>
               </motion.g>

               {/* Dimension lines */}
               <g stroke="#F27D26" strokeWidth="1" opacity="0.6">
                 {/* Height/Diameter Vertical */}
                 <line x1={-width/2 - 15} y1={-displayHeight/2} x2={-width/2 - 25} y2={-displayHeight/2} />
                 <line x1={-width/2 - 15} y1={displayHeight/2} x2={-width/2 - 25} y2={displayHeight/2} />
                 <line x1={-width/2 - 20} y1={-displayHeight/2} x2={-width/2 - 20} y2={displayHeight/2} />
                 <text x={-width/2 - 30} y={0} fill="#F27D26" fontSize="10" alignmentBaseline="middle" textAnchor="end">{isCircular ? 'D' : 'h'}</text>
                 
                 {/* Width Horizontal */}
                 <line x1={-width/2} y1={-displayHeight/2 - 15} x2={-width/2} y2={-displayHeight/2 - 25} />
                 <line x1={width/2} y1={-displayHeight/2 - 15} x2={width/2} y2={-displayHeight/2 - 25} />
                 <line x1={-width/2} y1={-displayHeight/2 - 20} x2={width/2} y2={-displayHeight/2 - 20} />
                 <text x={0} y={-displayHeight/2 - 30} fill="#F27D26" fontSize="10" textAnchor="middle">{isCircular ? 'D' : 'b'}</text>
               </g>
             </svg>
           </div>
           
           {/* Beam Deflection Diagram */}
           <div className="w-full relative h-[180px] bg-[#1A1D23] border-t border-[#2D3139] flex flex-col items-center justify-center p-4">
              <span className="absolute top-2 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Beam Deflection</span>
              <svg width="100%" height="100" viewBox="0 -50 300 100" preserveAspectRatio="xMidYMid meet" className="overflow-visible mt-6">
                {/* Supports */}
                <polygon points="10,10 0,30 20,30" fill="#2D3139" />
                <polygon points="290,10 280,30 300,30" fill="#2D3139" />
                <line x1="0" y1="30" x2="20" y2="30" stroke="#8E9299" strokeWidth="2" />
                <line x1="280" y1="30" x2="300" y2="30" stroke="#8E9299" strokeWidth="2" />
                
                {/* Beam representation */}
                <motion.path 
                  d="M 10 0 Q 150 0 290 0" 
                  fill="none" 
                  stroke="#8E9299" 
                  strokeWidth="8"
                  strokeLinecap="square"
                  animate={isSimulating ? { d: [
                    "M 10 0 Q 150 0 290 0",
                    `M 10 0 Q 150 ${loadType === 'moment' ? 15 : 30} 290 0`,
                    "M 10 0 Q 150 0 290 0"
                  ] } : { d: "M 10 0 Q 150 0 290 0" }}
                  transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: "easeInOut" } : { type: 'spring', stiffness: 200 }}
                />

                {/* Loads */}
                {loadType === 'point' && (
                  <motion.g 
                    animate={isSimulating ? { y: [0, 15, 0] } : { y: 0 }} 
                    transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: "easeInOut" } : { type: 'spring', stiffness: 200 }}
                  >
                    <line x1="150" y1="-40" x2="150" y2="-10" stroke="#FF4444" strokeWidth="3" />
                    <polygon points="150,-10 145,-15 155,-15" fill="#FF4444" />
                  </motion.g>
                )}

                {loadType === 'uniform' && (
                  <motion.g 
                    animate={isSimulating ? { y: [0, 15, 0] } : { y: 0 }} 
                    transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: "easeInOut" } : { type: 'spring', stiffness: 200 }}
                  >
                     {[30, 70, 110, 150, 190, 230, 270].map(x => (
                       <g key={x}>
                         <line x1={x} y1="-30" x2={x} y2="-10" stroke="#FF4444" strokeWidth="2" />
                         <polygon points={`${x},-10 ${x-3},-15 ${x+3},-15`} fill="#FF4444" />
                       </g>
                     ))}
                     <line x1="30" y1="-30" x2="270" y2="-30" stroke="#FF4444" strokeWidth="2" />
                  </motion.g>
                )}

                {loadType === 'moment' && (
                  <>
                    <motion.g 
                      style={{ transformOrigin: "10px 0px" }}
                      animate={isSimulating ? { rotate: [0, 15, 0] } : { rotate: 0 }} 
                      transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: "easeInOut" } : { type: 'spring', stiffness: 200 }}
                    >
                       <path d="M 10 -25 A 25 25 0 0 1 40 -15" fill="none" stroke="#FF4444" strokeWidth="2" />
                       <polygon points="40,-15 35,-20 38,-10" fill="#FF4444" />
                    </motion.g>
                    <motion.g 
                      style={{ transformOrigin: "290px 0px" }}
                      animate={isSimulating ? { rotate: [0, -15, 0] } : { rotate: 0 }} 
                      transition={isSimulating ? { repeat: Infinity, duration: 1.5, ease: "easeInOut" } : { type: 'spring', stiffness: 200 }}
                    >
                       <path d="M 290 -25 A 25 25 0 0 0 260 -15" fill="none" stroke="#FF4444" strokeWidth="2" />
                       <polygon points="260,-15 265,-20 262,-10" fill="#FF4444" />
                    </motion.g>
                  </>
                )}
              </svg>
           </div>

           <div className="w-full p-4 bg-[#16191E] border-t border-[#2D3139]">
              <div className="flex items-start gap-2">
                <Info className="w-3 h-3 text-gray-400 mt-0.5 shrink-0" />
                <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                  Stress (σ) = Moment (M) / Section Modulus (Z). Hollow and I/T-sections offer higher efficiency (Z/A), maximizing strength while reducing mass. Max Deflection (δ) depends on beam length (L), elasticity (E), and inertia (I).
                </p>
              </div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation 
        title="Section Modulus & Stress" 
        howToUse="<p>1. Select the material and beam cross-section profile.</p><p>2. Set load type, beam length, applied load, and adjust dimensions.</p><p>3. Observe how efficiency, modulus, max stress, and max deflection change. Run simulation to visualize stress distribution and beam deflection.</p>" 
        interpretation="<p><strong>Section Modulus (Z):</strong> Measures bending strength. Higher Z means lower bending stress.</p><p><strong>Efficiency (Z/A):</strong> A measure of how effectively the cross-section utilizes its mass to resist bending.</p><p><strong>Deflection:</strong> The physical displacement of the beam under load.</p><p><strong>Safety Factor:</strong> Must be > 1.0 to prevent plastic deformation (yielding).</p>" 
      />
    </div>
  );
}


