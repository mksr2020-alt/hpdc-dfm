import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Calculator, Info, BookOpen, ShieldAlert, Navigation } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type MaterialType = 'aluminum' | 'magnesium';
type FeatureType = 'outside' | 'inside';
type SurfaceFinish = 'smooth' | 'textured';

function getRoundedPath(points: {x: number, y: number, r: number}[]) {
  let path = "";
  for (let i = 0; i < points.length; i++) {
    const pPrev = points[(i - 1 + points.length) % points.length];
    const p = points[i];
    const pNext = points[(i + 1) % points.length];
    
    if (p.r <= 0) {
      path += i === 0 ? `M ${p.x} ${p.y} ` : `L ${p.x} ${p.y} `;
    } else {
      let v1x = pPrev.x - p.x;
      let v1y = pPrev.y - p.y;
      const len1 = Math.sqrt(v1x*v1x + v1y*v1y);
      if (len1 === 0) continue;
      v1x /= len1; v1y /= len1;
      
      let v2x = pNext.x - p.x;
      let v2y = pNext.y - p.y;
      const len2 = Math.sqrt(v2x*v2x + v2y*v2y);
      if (len2 === 0) continue;
      v2x /= len2; v2y /= len2;
      
      const dot = v1x*v2x + v1y*v2y;
      const angle = Math.acos(Math.max(-1, Math.min(1, dot)));
      
      if (Math.abs(angle - Math.PI) < 0.01 || Math.abs(angle) < 0.01) {
        path += i === 0 ? `M ${p.x} ${p.y} ` : `L ${p.x} ${p.y} `;
        continue;
      }
      
      const d = p.r / Math.tan(angle / 2);
      const maxD = Math.min(len1/2.1, len2/2.1);
      const safeD = Math.min(d, maxD);
      const safeR = safeD * Math.tan(angle / 2);
      
      const t1x = p.x + v1x * safeD;
      const t1y = p.y + v1y * safeD;
      
      const t2x = p.x + v2x * safeD;
      const t2y = p.y + v2y * safeD;
      
      const cross = v1x * v2y - v1y * v2x;
      const sweep = cross < 0 ? 1 : 0;
      
      if (i === 0) {
        path += `M ${t1x} ${t1y} A ${safeR} ${safeR} 0 0 ${sweep} ${t2x} ${t2y} `;
      } else {
        path += `L ${t1x} ${t1y} A ${safeR} ${safeR} 0 0 ${sweep} ${t2x} ${t2y} `;
      }
    }
  }
  return path + "Z";
}

export function DraftAngleWidget() {
  const [material, setMaterial] = useState<MaterialType>('aluminum');
  const [featureType, setFeatureType] = useState<FeatureType>('outside');
  const [surfaceFinish, setSurfaceFinish] = useState<SurfaceFinish>('smooth');
  const [isDoubleDraft, setIsDoubleDraft] = useState(false);
  const [showFormulas, setShowFormulas] = useState(false);
  const [showFeatureInfo, setShowFeatureInfo] = useState(false);
  
  const [draftAngle, setDraftAngle] = useState(1.5);
  const [depth, setDepth] = useState(25);
  const [radius1, setRadius1] = useState(2.0);
  
  const [draftAngle2, setDraftAngle2] = useState(2.0);
  const [depth2, setDepth2] = useState(20);
  const [stepWidth, setStepWidth] = useState(2.0);
  const [radius2, setRadius2] = useState(2.0);

  const [status, setStatus] = useState<'optimal' | 'warning' | 'danger'>('optimal');
  const [isEjecting, setIsEjecting] = useState(false);
  
  const [minRequiredDraft1, setMinRequiredDraft1] = useState(1.5);
  const [minRequiredDraft2, setMinRequiredDraft2] = useState(1.5);

  const baseDrafts = {
    aluminum: { outside: 1.0, inside: 1.5, density: 2.7 },
    magnesium: { outside: 0.75, inside: 1.0, density: 1.74 }
  };

  const getRequiredDraft = (d: number) => {
    let req = baseDrafts[material][featureType];
    // Textured surfaces require ~1.5° additional draft per 0.025mm of texture depth. We assume a standard texture.
    if (surfaceFinish === 'textured') req += 1.5;
    // Depth factor: typically add 0.25° for every 25mm over the first 25mm
    const depthFactor = Math.max(0, (d - 25) / 25) * 0.25;
    return req + depthFactor;
  };

  useEffect(() => {
    const req1 = getRequiredDraft(depth);
    setMinRequiredDraft1(req1);
    
    const checkDraft = (req: number, a: number) => {
      if (a >= req) return 'optimal';
      if (a >= req - 0.5) return 'warning';
      return 'danger';
    };

    const status1 = checkDraft(req1, draftAngle);
    
    if (!isDoubleDraft) {
      setStatus(status1);
    } else {
      const req2 = getRequiredDraft(depth2);
      setMinRequiredDraft2(req2);
      const status2 = checkDraft(req2, draftAngle2);
      
      if (status1 === 'danger' || status2 === 'danger') setStatus('danger');
      else if (status1 === 'warning' || status2 === 'warning') setStatus('warning');
      else setStatus('optimal');
    }
  }, [draftAngle, depth, draftAngle2, depth2, material, featureType, surfaceFinish, isDoubleDraft]);

  const getMessage = () => {
    if (isDoubleDraft) {
      switch(status) {
        case 'optimal': return 'Stepped draft design is optimal. Reduces wall thickness while maintaining sufficient draft.';
        case 'warning': return 'One or both draft sections are marginal. May require special coatings or frequent maintenance.';
        case 'danger': return 'Draft is too low on one or both sections. High risk of galling or sticking. Increase draft angles.';
      }
    } else {
      switch(status) {
        case 'optimal': return 'Draft angle is sufficient. Ejection will be smooth with minimal tool wear.';
        case 'warning': return 'Draft is marginal. May require special coatings or frequent die maintenance to prevent sticking.';
        case 'danger': return 'Draft is too low. High risk of galling, sticking, or ejector pin marks on the part surface.';
      }
    }
  };

  const handleEject = () => {
    setIsEjecting(true);
    setTimeout(() => setIsEjecting(false), 2000);
  };

  // Dimensional calculations (Real World, mm)
  const realTopWidth = 140;
  const draftRad1 = draftAngle * Math.PI / 180;
  const draftRad2 = draftAngle2 * Math.PI / 180;
  
  const realLoss1 = depth * Math.tan(draftRad1);
  const realLoss2 = depth2 * Math.tan(draftRad2);
  
  const realW1Bottom = realTopWidth - 2 * realLoss1;
  const realW2Top = realW1Bottom - 2 * stepWidth;
  const realBottomWidth = isDoubleDraft ? realW2Top - 2 * realLoss2 : realW1Bottom;
  
  const totalLoss = realTopWidth - realBottomWidth;
  
  // Weight calculations (assuming 100mm extrusion length)
  const extrusionLength = 100;
  
  const undraftedArea1 = realTopWidth * depth;
  const undraftedArea2 = isDoubleDraft ? (realTopWidth - 2 * stepWidth) * depth2 : 0;
  const nominalArea = undraftedArea1 + undraftedArea2;
  
  let actualArea = 0;
  if (isDoubleDraft) {
    actualArea = 0.5 * (realTopWidth + realW1Bottom) * depth + 0.5 * (realW2Top + realBottomWidth) * depth2;
  } else {
    actualArea = 0.5 * (realTopWidth + realW1Bottom) * depth;
  }
  
  const filletArea1 = 2 * (1 - Math.PI / 4) * Math.pow(radius1, 2);
  const filletArea2 = isDoubleDraft ? 2 * (1 - Math.PI / 4) * Math.pow(radius2, 2) : 0;
  actualArea -= (filletArea1 + filletArea2);
  
  const density = baseDrafts[material].density;
  
  const nominalVolumeCm3 = (nominalArea * extrusionLength) / 1000;
  const nominalWeight = nominalVolumeCm3 * density;
  
  const actualVolumeCm3 = (actualArea * extrusionLength) / 1000;
  const actualWeight = Math.max(0, actualVolumeCm3 * density);
  
  const weightDelta = featureType === 'outside' ? actualWeight - nominalWeight : nominalWeight - actualWeight;

  // SVG Drawing variables
  const scale = 2.5; 
  const svgW = 350;
  const svgH = 400;
  
  const cx = svgW / 2;
  const cy = svgH / 2;
  
  const totalDepth = isDoubleDraft ? depth + depth2 : depth;
  const topY = cy - (totalDepth * scale) / 2;
  const y1 = topY + depth * scale;
  const bottomY = isDoubleDraft ? y1 + depth2 * scale : y1;
  
  const topWidth = 140; // Base width in pixels for SVG
  const lossPerSide1 = realLoss1 * scale;
  const w1Bottom = topWidth - 2 * lossPerSide1;
  const lossPerSide2 = realLoss2 * scale;
  const w2Top = w1Bottom - 2 * (stepWidth * scale);
  const bottomWidth = isDoubleDraft ? w2Top - 2 * lossPerSide2 : w1Bottom;
  
  const isValidGeometry = isDoubleDraft ? (w1Bottom > 0 && w2Top > 0 && bottomWidth > 0) : (w1Bottom > 0);

  const r1 = radius1 * scale;
  const r2 = radius2 * scale;
  
  const singlePartPoints = [
    {x: cx - topWidth/2, y: topY, r: 0},
    {x: cx + topWidth/2, y: topY, r: 0},
    {x: cx + w1Bottom/2, y: bottomY, r: r1},
    {x: cx - w1Bottom/2, y: bottomY, r: r1},
  ];
  const singleDiePoints = [
    {x: 0, y: topY, r: 0},
    {x: cx - topWidth/2, y: topY, r: 0},
    {x: cx - w1Bottom/2, y: bottomY, r: r1},
    {x: cx + w1Bottom/2, y: bottomY, r: r1},
    {x: cx + topWidth/2, y: topY, r: 0},
    {x: svgW, y: topY, r: 0},
    {x: svgW, y: svgH + 100, r: 0},
    {x: 0, y: svgH + 100, r: 0},
  ];

  const doublePartPoints = [
    {x: cx - topWidth/2, y: topY, r: 0},
    {x: cx + topWidth/2, y: topY, r: 0},
    {x: cx + w1Bottom/2, y: y1, r: r1},
    {x: cx + w2Top/2, y: y1, r: r1},
    {x: cx + bottomWidth/2, y: bottomY, r: r2},
    {x: cx - bottomWidth/2, y: bottomY, r: r2},
    {x: cx - w2Top/2, y: y1, r: r1},
    {x: cx - w1Bottom/2, y: y1, r: r1},
  ];
  const doubleDiePoints = [
    {x: 0, y: topY, r: 0},
    {x: cx - topWidth/2, y: topY, r: 0},
    {x: cx - w1Bottom/2, y: y1, r: r1},
    {x: cx - w2Top/2, y: y1, r: r1},
    {x: cx - bottomWidth/2, y: bottomY, r: r2},
    {x: cx + bottomWidth/2, y: bottomY, r: r2},
    {x: cx + w2Top/2, y: y1, r: r1},
    {x: cx + w1Bottom/2, y: y1, r: r1},
    {x: cx + topWidth/2, y: topY, r: 0},
    {x: svgW, y: topY, r: 0},
    {x: svgW, y: svgH + 100, r: 0},
    {x: 0, y: svgH + 100, r: 0},
  ];

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#F27D26]/10 rounded text-[#F27D26]">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Draft Angle Optimizer</h3>
            <p className="text-xs text-[#8E9299]">Calculate taper for walls to enable smooth part ejection.</p>
          </div>
        </div>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer group">
            <span className="text-[10px] uppercase font-bold text-gray-400 group-hover:text-[#F27D26] transition-colors">Stepped Draft</span>
            <div className={`w-10 h-5 rounded-full p-1 transition-colors ${isDoubleDraft ? 'bg-[#F27D26]' : 'bg-[#2D3139]'}`}>
               <motion.div animate={{ x: isDoubleDraft ? 20 : 0 }} className="w-3 h-3 bg-white rounded-full" />
            </div>
            <input 
              type="checkbox" 
              checked={isDoubleDraft}
              onChange={(e) => setIsDoubleDraft(e.target.checked)}
              className="hidden"
            />
          </label>
          <button 
            onClick={() => setShowFormulas(!showFormulas)}
            className={`p-1.5 rounded transition-colors ${showFormulas ? 'bg-[#F27D26] text-white' : 'text-gray-500 hover:text-gray-300'}`}
            title="Toggle Formulas"
          >
            <Calculator className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                 <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Material</label>
                 <select 
                   value={material} 
                   onChange={(e) => setMaterial(e.target.value as MaterialType)}
                   className="w-full bg-[#1A1D23] border border-[#2D3139] rounded px-3 py-2.5 text-xs text-[#E0E0E0] outline-none focus:border-[#F27D26] transition-colors"
                 >
                   <option value="aluminum">Aluminum</option>
                   <option value="magnesium">Magnesium</option>
                 </select>
              </div>
              <div>
                 <label className="flex items-center justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                   <span>Feature Type</span>
                   <button 
                     onClick={() => setShowFeatureInfo(!showFeatureInfo)}
                     className={`transition-colors ${showFeatureInfo ? 'text-[#F27D26]' : 'text-gray-500 hover:text-gray-300'}`}
                   >
                     <Info className="w-3 h-3" />
                   </button>
                 </label>
                 <select 
                   value={featureType} 
                   onChange={(e) => setFeatureType(e.target.value as FeatureType)}
                   className="w-full bg-[#1A1D23] border border-[#2D3139] rounded px-3 py-2.5 text-xs text-[#E0E0E0] outline-none focus:border-[#F27D26] transition-colors"
                 >
                   <option value="outside">Outside Wall (Cavity)</option>
                   <option value="inside">Inside Wall (Core)</option>
                 </select>
              </div>
            </div>

            <AnimatePresence>
              {showFeatureInfo && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-xs text-[#E0E0E0] bg-[#1A1D23] border border-[#2D3139] rounded overflow-hidden"
                >
                  <div className="p-4 space-y-3">
                    <p><strong className="text-[#F27D26]">Outside Wall (Cavity):</strong> Metal shrinks <em>away</em> from outer walls. The base draft calculation starts lower at <strong>1.0°</strong>.</p>
                    <p><strong className="text-[#F27D26]">Inside Wall (Core):</strong> Metal shrinks <em>onto</em> internal cores, gripping them tightly. The calculation adds a <strong>+0.5° penalty</strong> (starting at <strong>1.5°</strong>) to overcome shrinkage forces.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
               <label className="text-[10px] uppercase font-bold text-gray-500 mb-2 block">Surface Finish</label>
               <div className="flex bg-[#1A1D23] border border-[#2D3139] rounded overflow-hidden">
                {(['smooth', 'textured'] as SurfaceFinish[]).map((finish) => (
                  <button
                    key={finish}
                    onClick={() => setSurfaceFinish(finish)}
                    className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors ${surfaceFinish === finish ? 'bg-[#F27D26] text-white' : 'text-gray-400 hover:bg-[#2D3139]'}`}
                  >
                    {finish}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#2D3139]">
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>{isDoubleDraft ? 'Stage 1 Depth (L1)' : 'Feature Depth (L)'}</span>
                  <span className="font-mono text-white text-xs">{depth} mm</span>
                </label>
                <input type="range" min="5" max="100" step="1" value={depth} onChange={(e) => setDepth(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
              
              <div>
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>{isDoubleDraft ? 'Stage 1 Draft (θ1)' : 'Draft Angle (θ)'}</span>
                  <span className="font-mono text-white text-xs">{draftAngle.toFixed(1)}°</span>
                </label>
                <input type="range" min="0" max="10" step="0.1" value={draftAngle} onChange={(e) => setDraftAngle(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>

              <div className="col-span-2 mt-2">
                <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                  <span>{isDoubleDraft ? 'Stage 1 Radius (R1)' : 'Fillet Radius (R)'}</span>
                  <span className="font-mono text-white text-xs">{radius1.toFixed(1)} mm</span>
                </label>
                <input type="range" min="0" max="10" step="0.1" value={radius1} onChange={(e) => setRadius1(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
              </div>
            </div>

            {isDoubleDraft && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-4 border-t border-[#2D3139]">
                <div className="mb-4">
                  <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                    <span>Step Width (S)</span>
                    <span className="font-mono text-white text-xs">{stepWidth.toFixed(1)} mm</span>
                  </label>
                  <input type="range" min="0.5" max="15.0" step="0.1" value={stepWidth} onChange={(e) => setStepWidth(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                      <span>Stage 2 Depth (L2)</span>
                      <span className="font-mono text-white text-xs">{depth2} mm</span>
                    </label>
                    <input type="range" min="5" max="100" step="1" value={depth2} onChange={(e) => setDepth2(parseInt(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                  </div>
                  
                  <div>
                    <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                      <span>Stage 2 Draft (θ2)</span>
                      <span className="font-mono text-white text-xs">{draftAngle2.toFixed(1)}°</span>
                    </label>
                    <input type="range" min="0" max="10" step="0.1" value={draftAngle2} onChange={(e) => setDraftAngle2(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                  </div>

                  <div className="col-span-2 mt-2">
                    <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
                      <span>Stage 2 Radius (R2)</span>
                      <span className="font-mono text-white text-xs">{radius2.toFixed(1)} mm</span>
                    </label>
                    <input type="range" min="0" max="10" step="0.1" value={radius2} onChange={(e) => setRadius2(parseFloat(e.target.value))} className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]" />
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <div className={`mt-6 p-4 border rounded flex items-start gap-3 ${status === 'danger' ? 'bg-[#FF4444]/10 border-[#FF4444]/30' : status === 'warning' ? 'bg-[#F2C94C]/10 border-[#F2C94C]/30' : 'bg-[#44FF44]/10 border-[#44FF44]/30'}`}>
            {status === 'danger' ? (
              <ShieldAlert className="w-5 h-5 text-[#FF4444] shrink-0 mt-0.5" />
            ) : status === 'warning' ? (
              <AlertCircle className="w-5 h-5 text-[#F2C94C] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#44FF44] shrink-0 mt-0.5" />
            )}
            <p className="text-xs text-[#E0E0E0]">{getMessage()}</p>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4">
             <div className="bg-[#1A1D23] border border-[#2D3139] p-3 rounded text-center">
                <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">0° Feature Mass</div>
                <div className="font-mono text-sm font-bold text-white" title="Mass of this feature (10cm length) if drafted at 0°">
                  {nominalWeight.toFixed(1)} <span className="text-xs font-normal text-gray-500">g</span>
                </div>
              </div>
              <div className="bg-[#1A1D23] border border-[#2D3139] p-3 rounded text-center">
                <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Drafted Mass</div>
                <div className="font-mono text-sm font-bold text-[#F27D26]" title="Actual mass of this feature with draft & fillets">
                  {actualWeight.toFixed(1)} <span className="text-xs font-normal text-gray-500">g</span>
                </div>
              </div>
              <div className="bg-[#1A1D23] border border-[#2D3139] p-3 rounded text-center">
                <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Part Wt. Impact</div>
                <div className={`font-mono text-sm font-bold ${weightDelta > 0 ? 'text-[#FF4444]' : 'text-[#44FF44]'}`} title="Net weight change on the final part">
                  {weightDelta > 0 ? '+' : ''}{weightDelta.toFixed(1)} <span className="text-xs font-normal text-gray-500">g</span>
                </div>
              </div>
          </div>
          
          <AnimatePresence>
            {showFormulas && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 bg-[#1A1D23] border border-[#2D3139] rounded space-y-4 overflow-hidden"
              >
                <div>
                  <h4 className="text-[10px] font-bold text-[#F27D26] uppercase tracking-widest mb-3 flex items-center gap-2"><BookOpen className="w-4 h-4" /> Draft Formulas</h4>
                  <div className="font-mono text-[10px] text-gray-400 space-y-2">
                    <p>Req_Draft = Base({baseDrafts[material][featureType]}°) {surfaceFinish === 'textured' ? '+ Texture(1.5°)' : ''} + [Max(0, L - 25) / 25] * 0.25°</p>
                    {isDoubleDraft ? (
                      <>
                        <p>ΔW = 2*L1*tan(θ1) + 2*S + 2*L2*tan(θ2)</p>
                        <p>Fillet_Savings = 2 * (1 - π/4) * (R1² + R2²)</p>
                        <p>W_bottom = W_top - ΔW</p>
                      </>
                    ) : (
                      <>
                        <p>ΔW = 2 * L * tan(θ)</p>
                        <p>Fillet_Savings = 2 * (1 - π/4) * R²</p>
                        <p>W_bottom = W_top - ΔW</p>
                      </>
                    )}
                    <p className="mt-3 text-[9px] text-[#8E9299] font-sans">Note: Radii reduce part weight/volume and improve ejection by reducing stress concentrations, but do not lower the fundamental draft angle limits for vertical walls.</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 border-t border-[#2D3139] pt-4 mt-2">
                  <div>
                    <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Calculated Bottom Width</div>
                    <div className={`font-mono text-lg font-bold ${realBottomWidth <= 0 ? 'text-[#FF4444]' : 'text-[#E0E0E0]'}`}>
                      {realBottomWidth <= 0 ? 'Invalid' : `${realBottomWidth.toFixed(2)} mm`}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            onClick={handleEject}
            disabled={isEjecting || !isValidGeometry}
            className="w-full mt-6 py-3 bg-[#2D3139] text-[#E0E0E0] hover:bg-[#3D4149] rounded disabled:opacity-50 text-[10px] font-bold uppercase tracking-widest transition-colors flex justify-center items-center gap-2"
          >
            <Navigation className="w-4 h-4" /> Simulate Ejection
          </button>
        </div>

        <div className="flex flex-col items-center justify-center border border-[#2D3139] bg-[#16191E] rounded relative overflow-hidden h-full min-h-[400px]">
          <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10 flex flex-col gap-1">
            <span>Die Release Simulation</span>
            <span className="text-[#F27D26]">Section View</span>
          </div>
          
          <div className="w-full flex-1 relative flex items-center justify-center mt-8">
             <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#2D3139" strokeWidth="0.5" strokeDasharray="2 2" />
                </pattern>
                <pattern id="hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#2196F3" strokeWidth="1.5" opacity="0.3" />
                </pattern>
                <pattern id="texture" width="4" height="4" patternUnits="userSpaceOnUse">
                   <circle cx="2" cy="2" r="1" fill="#4B5563" />
                </pattern>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#8E9299" />
                </marker>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              {/* Outer Shape */}
              <motion.path 
                d={isDoubleDraft ? getRoundedPath(doubleDiePoints) : getRoundedPath(singleDiePoints)}
                fill={featureType === 'outside' ? "url(#hatch)" : (surfaceFinish === 'textured' ? "url(#texture)" : "#252A33")}
                stroke={featureType === 'outside' ? "#2196F3" : "#F27D26"}
                strokeWidth={featureType === 'outside' ? "1" : "2"}
                strokeLinejoin="round"
                animate={featureType === 'inside' ? { 
                  y: isEjecting ? 40 : 0,
                  opacity: isEjecting ? 0.8 : 1
                } : { y: 0, opacity: 1 }}
                transition={{ 
                  type: status === 'danger' ? 'spring' : 'tween', 
                  duration: status === 'danger' ? 2 : 0.5,
                  bounce: status === 'danger' ? 0.8 : 0
                }}
              />
              
              {/* Inner Shape */}
              {isValidGeometry ? (
                <motion.path
                  d={isDoubleDraft ? getRoundedPath(doublePartPoints) : getRoundedPath(singlePartPoints)}
                  fill={featureType === 'outside' ? (surfaceFinish === 'textured' ? "url(#texture)" : "#252A33") : "url(#hatch)"}
                  stroke={featureType === 'outside' ? "#F27D26" : "#2196F3"}
                  strokeWidth={featureType === 'outside' ? "2" : "1"}
                  strokeLinejoin="round"
                  animate={featureType === 'outside' ? { 
                    y: isEjecting ? -40 : 0,
                    opacity: isEjecting ? 0.8 : 1
                  } : { y: 0, opacity: 1 }}
                  transition={{ 
                    type: status === 'danger' ? 'spring' : 'tween', 
                    duration: status === 'danger' ? 2 : 0.5,
                    bounce: status === 'danger' ? 0.8 : 0
                  }}
                />
              ) : (
                <text x={cx} y={cy} fill="#FF4444" fontSize="12" textAnchor="middle">Invalid Geometry</text>
              )}

              {/* Context Labels */}
              {!isEjecting && isValidGeometry && (
                <g>
                  <text x={cx} y={topY - 15} fill={featureType === 'outside' ? '#F27D26' : '#8E9299'} fontSize="10" textAnchor="middle" letterSpacing="1">
                    {featureType === 'outside' ? 'ALUMINUM PART' : 'STEEL CORE PIN'}
                  </text>
                  <text x={cx} y={bottomY + 25} fill={featureType === 'inside' ? '#F27D26' : '#8E9299'} fontSize="10" textAnchor="middle" letterSpacing="1">
                    {featureType === 'inside' ? 'ALUMINUM PART' : 'STEEL CAVITY'}
                  </text>
                </g>
              )}

              {/* Stress indicators during ejection if danger */}
              <AnimatePresence>
                {isEjecting && status === 'danger' && isValidGeometry && (
                  <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0, 1, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.5 }}
                  >
                    {/* Galling sparks */}
                    <path d={`M ${cx - topWidth/2 + 5} ${topY + 10} L ${cx - topWidth/2 - 10} ${topY - 10}`} stroke="#FF4444" strokeWidth="2" />
                    <path d={`M ${cx + topWidth/2 - 5} ${topY + 10} L ${cx + topWidth/2 + 10} ${topY - 10}`} stroke="#FF4444" strokeWidth="2" />
                    <circle cx={cx - topWidth/2} cy={topY + depth*scale/2} r="15" fill="#FF4444" opacity="0.4" filter="blur(4px)" />
                    <circle cx={cx + topWidth/2} cy={topY + depth*scale/2} r="15" fill="#FF4444" opacity="0.4" filter="blur(4px)" />
                    {isDoubleDraft && (
                      <>
                        <circle cx={cx - w2Top/2} cy={y1 + depth2*scale/2} r="15" fill="#FF4444" opacity="0.4" filter="blur(4px)" />
                        <circle cx={cx + w2Top/2} cy={y1 + depth2*scale/2} r="15" fill="#FF4444" opacity="0.4" filter="blur(4px)" />
                      </>
                    )}
                  </motion.g>
                )}
              </AnimatePresence>
              
              <AnimatePresence>
                {isEjecting && status === 'warning' && isValidGeometry && (
                   <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1 }}
                  >
                    <circle cx={cx - topWidth/2} cy={topY + depth*scale/2} r="10" fill="#F2C94C" opacity="0.4" filter="blur(4px)" />
                    <circle cx={cx + topWidth/2} cy={topY + depth*scale/2} r="10" fill="#F2C94C" opacity="0.4" filter="blur(4px)" />
                  </motion.g>
                )}
              </AnimatePresence>

              {/* Depth dimensions */}
              {!isEjecting && isValidGeometry && (
                <g>
                  <line x1={cx - topWidth/2 - 20} y1={topY} x2={cx - topWidth/2 - 20} y2={y1} stroke="#8E9299" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                  <text x={cx - topWidth/2 - 25} y={topY + depth*scale/2} fill="#8E9299" fontSize="10" textAnchor="end" alignmentBaseline="middle">{isDoubleDraft ? 'L1' : 'L'}</text>
                  
                  {isDoubleDraft && (
                    <>
                      <line x1={cx - w2Top/2 - 20} y1={y1} x2={cx - w2Top/2 - 20} y2={bottomY} stroke="#8E9299" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                      <text x={cx - w2Top/2 - 25} y={y1 + depth2*scale/2} fill="#8E9299" fontSize="10" textAnchor="end" alignmentBaseline="middle">L2</text>
                      
                      {/* Step Width S dimension */}
                      <line x1={cx + w1Bottom/2} y1={y1 - 10} x2={cx + w2Top/2} y2={y1 - 10} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                      <text x={cx + (w1Bottom/2 + w2Top/2)/2} y={y1 - 15} fill="#44FF44" fontSize="10" textAnchor="middle">S</text>
                    </>
                  )}
                </g>
              )}
            </svg>
          </div>
          
          <div className="absolute bottom-0 w-full p-4 bg-[#1A1D23] border-t border-[#2D3139] z-40">
             <div className="flex items-start gap-2">
               <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#8E9299]" />
               <p className="text-[9px] text-[#8E9299] leading-relaxed uppercase tracking-wide">
                 Draft angles are essential to release parts from the die without galling. Inner walls (cores) require larger angles due to aluminum shrinking tightly onto them as it cools.
               </p>
             </div>
           </div>
        </div>
      </div>
    
      <WidgetExplanation title="Draft Angle" howToUse="Select the surface type (inside/outside), depth of draw, and material. Use the simulation button to visualize ejection." interpretation="Draft angles are necessary to release the part from the die. Inside surfaces (cores) shrink onto the tool and require more draft than outside surfaces." />
    </div>
  );
}


