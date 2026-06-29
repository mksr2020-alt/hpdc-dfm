import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Wrench, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type MethodType = 'tapped' | 'helicoil' | 'brass_insert';
type MaterialType = 'Aluminium (A380)' | 'Magnesium (AZ91D)' | 'Zinc (Zamak 3)';

export function ThreadsInsertsWidget() {
  const [threadSize, setThreadSize] = useState('M4');
  const [method, setMethod] = useState<MethodType>('tapped');
  const [material, setMaterial] = useState<MaterialType>('Aluminium (A380)');
  const [appliedLoad, setAppliedLoad] = useState(1000); // Newtons
  
  const sizes: Record<string, { nominal: number, pitch: number, minor: number }> = {
    'M3': { nominal: 3, pitch: 0.5, minor: 2.5 },
    'M4': { nominal: 4, pitch: 0.7, minor: 3.3 },
    'M5': { nominal: 5, pitch: 0.8, minor: 4.2 },
    'M6': { nominal: 6, pitch: 1.0, minor: 5.0 },
    'M8': { nominal: 8, pitch: 1.25, minor: 6.8 },
    'M10': { nominal: 10, pitch: 1.5, minor: 8.5 },
  };

  const materials: Record<MaterialType, { shearStrength: number }> = {
    'Aluminium (A380)': { shearStrength: 165 }, // MPa
    'Magnesium (AZ91D)': { shearStrength: 140 }, // MPa
    'Zinc (Zamak 3)': { shearStrength: 214 }, // MPa
  };

  const currentSize = sizes[threadSize];
  const currentMat = materials[material];
  
  // Tapped threads in casting: Engagement length should be 2x to 2.5x nominal diameter depending on material
  // Wire thread insert (Helicoil): Engagement length 1.5x diameter
  // Brass insert: Engagement length 1.5x to 2x diameter
  let reqEngagementRatio = 2.0;
  if (method === 'tapped') {
    reqEngagementRatio = material === 'Magnesium (AZ91D)' ? 2.5 : 2.0;
  } else if (method === 'helicoil') {
    reqEngagementRatio = 1.5;
  } else if (method === 'brass_insert') {
    reqEngagementRatio = 1.5;
  }

  const reqEngagement = currentSize.nominal * reqEngagementRatio;
  
  let coreHoleDiam = currentSize.nominal - currentSize.pitch;
  if (method === 'helicoil') coreHoleDiam = currentSize.nominal + 0.2; // STI tap drill size (approx)
  if (method === 'brass_insert') coreHoleDiam = currentSize.nominal + 1.5; // Larger core for insert
  
  let bossOD = currentSize.nominal * 2.0;
  if (method === 'brass_insert') bossOD = currentSize.nominal * 2.5;

  // Approximate shear area = pi * major_diameter * engagement_length * 0.5 (assuming 50% thread engagement area)
  // For inserts, pull-out depends on insert outer diameter and shear strength of plastic/metal
  let effectiveDiameter = currentSize.nominal;
  if (method === 'helicoil') effectiveDiameter = currentSize.nominal + (currentSize.pitch * 2);
  if (method === 'brass_insert') effectiveDiameter = currentSize.nominal + 2.0; // knurled OD

  const shearArea = Math.PI * effectiveDiameter * reqEngagement * 0.5;
  const maxPullOutForce = shearArea * currentMat.shearStrength; // in Newtons
  
  const safetyFactor = maxPullOutForce / appliedLoad;

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[#F27D26]/10 rounded text-[#F27D26]">
          <Wrench className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Threads & Inserts Design</h3>
          <p className="text-xs text-[#8E9299]">Calculate engagement length and pull-out strength for cast metals.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
               <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Thread Size</label>
               <select 
                value={threadSize} 
                onChange={(e) => setThreadSize(e.target.value)}
                className="w-full bg-[#1A1D23] border border-[#2D3139] text-xs p-2.5 text-[#E0E0E0] outline-none focus:border-[#F27D26] rounded transition-colors"
              >
                {Object.keys(sizes).map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>
            <div>
               <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Base Material</label>
               <select 
                value={material} 
                onChange={(e) => setMaterial(e.target.value as MaterialType)}
                className="w-full bg-[#1A1D23] border border-[#2D3139] text-xs p-2.5 text-[#E0E0E0] outline-none focus:border-[#F27D26] rounded transition-colors"
              >
                {Object.keys(materials).map((mat) => (
                  <option key={mat} value={mat}>{mat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-6">
            <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Method</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setMethod('tapped')}
                className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded transition-colors border ${method === 'tapped' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'}`}
              >
                Direct Tap
              </button>
              <button
                onClick={() => setMethod('helicoil')}
                className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded transition-colors border ${method === 'helicoil' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'}`}
              >
                Wire Insert
              </button>
              <button
                onClick={() => setMethod('brass_insert')}
                className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded transition-colors border ${method === 'brass_insert' ? 'bg-[#F27D26] text-black border-[#F27D26]' : 'bg-[#1A1D23] text-gray-400 border-[#2D3139] hover:bg-[#2D3139]'}`}
              >
                Brass Insert
              </button>
            </div>
          </div>

          <div className="pt-2 mb-8">
            <label className="flex justify-between text-[10px] uppercase font-bold text-[#44FF44] mb-2">
              <span>Applied Axial Load (Pull-out)</span>
              <span className="font-mono text-white text-xs">{appliedLoad} N</span>
            </label>
            <input type="range" min="100" max="10000" step="100" value={appliedLoad} onChange={(e) => setAppliedLoad(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#44FF44]" />
            <div className="flex justify-between text-[9px] text-[#44FF44] mt-2 font-mono opacity-60"><span>100 N</span><span>10,000 N</span></div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
             <div className="bg-[#1A1D23] border border-[#2D3139] p-3 rounded flex flex-col justify-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Boss O.D.</div>
              <div className="font-mono text-lg text-[#F27D26]">{bossOD.toFixed(1)} <span className="text-[10px] text-gray-500">mm</span></div>
            </div>
             <div className="bg-[#1A1D23] border border-[#2D3139] p-3 rounded flex flex-col justify-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Engagement</div>
              <div className="font-mono text-lg text-[#E0E0E0]">{reqEngagement.toFixed(1)} <span className="text-[10px] text-gray-500">mm</span></div>
            </div>
             <div className="bg-[#1A1D23] border border-[#2D3139] p-3 rounded flex flex-col justify-center">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Core Pin Ø</div>
              <div className="font-mono text-lg text-[#E0E0E0]">{coreHoleDiam.toFixed(1)} <span className="text-[10px] text-gray-500">mm</span></div>
            </div>
          </div>

          <div className={`p-4 border rounded flex items-start gap-3 ${safetyFactor > 2 ? 'bg-[#44FF44]/10 border-[#44FF44]/30' : safetyFactor > 1 ? 'bg-[#F2C94C]/10 border-[#F2C94C]/30' : 'bg-[#FF4444]/10 border-[#FF4444]/30'}`}>
            {safetyFactor > 2 ? (
              <CheckCircle2 className="w-5 h-5 text-[#44FF44] shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className={`w-5 h-5 shrink-0 mt-0.5 ${safetyFactor > 1 ? 'text-[#F2C94C]' : 'text-[#FF4444]'}`} />
            )}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`font-mono text-lg font-bold ${safetyFactor > 2 ? 'text-[#44FF44]' : safetyFactor > 1 ? 'text-[#F2C94C]' : 'text-[#FF4444]'}`}>
                  SF: {safetyFactor.toFixed(1)}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-gray-400">Safety Factor</span>
              </div>
              <p className="text-xs text-[#8E9299]">
                Max estimated pull-out force: <span className="font-mono text-[#E0E0E0]">{(maxPullOutForce / 1000).toFixed(1)} kN</span>.
                {safetyFactor < 1 && " WARNING: Thread failure highly likely at this load."}
                {safetyFactor >= 1 && safetyFactor < 2 && " Marginal safety factor. Consider deeper engagement or inserts."}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[400px]">
          <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
            <span>Section View</span>
            <span className="text-[#F27D26]">{method === 'tapped' ? 'Direct Cast & Tap' : method === 'helicoil' ? 'Wire Thread Insert' : 'Pressed/Molded Insert'}</span>
          </div>
          
          <div className="w-full flex-1 relative flex items-center justify-center mt-12 mb-8">
             <svg width="100%" height="100%" viewBox="0 0 350 250" preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#2D3139" strokeWidth="0.5" strokeDasharray="2 2" />
                </pattern>
                <pattern id="hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#3D4149" strokeWidth="1.5" />
                </pattern>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#8E9299" />
                </marker>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <g>
                {/* Boss Left Side */}
                <rect x="100" y="80" width={175 - currentSize.nominal * 4 - 100} height="120" fill="url(#hatch)" stroke="#8E9299" strokeWidth="2" />
                <rect x={175 + currentSize.nominal * 4} y="80" width={100} height="120" fill="url(#hatch)" stroke="#8E9299" strokeWidth="2" />
                
                {/* Fastener / Insert representation */}
                {method === 'tapped' && (
                  <g>
                    {/* Bolt */}
                    <rect x={175 - currentSize.nominal * 4} y="40" width={currentSize.nominal * 8} height={40 + reqEngagement * 8} fill="#252A33" stroke="#E0E0E0" strokeWidth="2" />
                    {/* Thread indicator lines */}
                    {Array.from({ length: Math.floor(reqEngagement * 8 / 6) }).map((_, i) => (
                      <line key={i} x1={175 - currentSize.nominal * 4} y1={80 + i * 6 + 3} x2={175 + currentSize.nominal * 4} y2={80 + i * 6 + 5} stroke="#E0E0E0" strokeWidth="1" />
                    ))}
                  </g>
                )}
                
                {method === 'helicoil' && (
                  <g>
                    {/* Helicoil Insert */}
                    <rect x={175 - currentSize.nominal * 4 - 4} y="80" width={currentSize.nominal * 8 + 8} height={reqEngagement * 8} fill="none" stroke="#44FF44" strokeWidth="3" strokeDasharray="4 2" />
                    {/* Bolt */}
                    <rect x={175 - currentSize.nominal * 4} y="40" width={currentSize.nominal * 8} height={40 + reqEngagement * 8} fill="#252A33" stroke="#E0E0E0" strokeWidth="2" />
                  </g>
                )}

                {method === 'brass_insert' && (
                  <g>
                    {/* Brass Insert body */}
                    <rect x={175 - currentSize.nominal * 4 - 8} y="80" width={currentSize.nominal * 8 + 16} height={reqEngagement * 8} fill="#F2C94C" stroke="#F27D26" strokeWidth="2" />
                    {/* Knurling visual */}
                    <path d={`M ${175 - currentSize.nominal * 4 - 8} 90 L ${175 + currentSize.nominal * 4 + 8} 100`} stroke="#D4AF37" strokeWidth="2" />
                    <path d={`M ${175 - currentSize.nominal * 4 - 8} 110 L ${175 + currentSize.nominal * 4 + 8} 120`} stroke="#D4AF37" strokeWidth="2" />
                    <path d={`M ${175 - currentSize.nominal * 4 - 8} 130 L ${175 + currentSize.nominal * 4 + 8} 140`} stroke="#D4AF37" strokeWidth="2" />
                    {/* Bolt */}
                    <rect x={175 - currentSize.nominal * 4} y="40" width={currentSize.nominal * 8} height={40 + reqEngagement * 8} fill="#252A33" stroke="#E0E0E0" strokeWidth="2" />
                  </g>
                )}

                {/* Annotations */}
                <line x1={175 - currentSize.nominal * 4} y1="30" x2={175 + currentSize.nominal * 4} y2="30" stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                <text x="175" y="25" fill="#F27D26" fontSize="10" textAnchor="middle">Ø {threadSize}</text>
                
                <line x1="290" y1="80" x2="290" y2={80 + reqEngagement * 8} stroke="#8E9299" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                <text x="300" y={80 + reqEngagement * 4} fill="#8E9299" fontSize="10" alignmentBaseline="middle">Eng: {reqEngagement.toFixed(1)}</text>
              </g>
             </svg>
          </div>
          
          <div className="absolute bottom-0 w-full p-4 bg-[#1A1D23] border-t border-[#2D3139] z-40">
             <div className="flex items-start gap-2">
               <Wrench className="w-4 h-4 mt-0.5 shrink-0 text-[#8E9299]" />
               <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                 {method === 'tapped' && 'Direct tapped threads in castings require longer engagement lengths (2D-2.5D) due to the lower shear strength of cast alloys compared to steel bolts.'}
                 {method === 'helicoil' && 'Wire thread inserts (Helicoil) distribute stress more evenly and prevent thread wear in soft alloys. Common engagement is 1.5D.'}
                 {method === 'brass_insert' && 'Pressed or molded inserts provide high strength threads but require thicker boss walls to withstand installation stresses without cracking.'}
               </p>
             </div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Threads Inserts" howToUse="Choose between cast-in threads, tapped threads, and helicoil inserts." interpretation="External threads can sometimes be cast if they lie on the parting line. Internal threads must be machined. Inserts are used when the thread needs high wear resistance." />
    </div>
  );
}
