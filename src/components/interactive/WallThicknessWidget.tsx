import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { WidgetExplanation } from './WidgetExplanation';

type MaterialType = 'aluminum' | 'magnesium' | 'zinc';

export function WallThicknessWidget() {
  const [thickness1, setThickness1] = useState(3.0);
  const [thickness2, setThickness2] = useState(2.0);
  const [transitionRadius, setTransitionRadius] = useState(3.0);
  const [material, setMaterial] = useState<MaterialType>('aluminum');
  const [status, setStatus] = useState<'optimal' | 'warning' | 'danger'>('optimal');

  const materialProps = {
    aluminum: { name: 'A380 Aluminum', min: 2.0, max: 4.0, density: 2.76, diff: 32.5 },
    magnesium: { name: 'AZ91D Magnesium', min: 1.5, max: 3.5, density: 1.81, diff: 28.3 },
    zinc: { name: 'Zamak 3 Zinc', min: 1.0, max: 2.5, density: 6.60, diff: 41.0 }
  };

  const ratio = Math.max(thickness1, thickness2) / Math.min(thickness1, thickness2);
  
  const extrusionLength = 100;
  const depth = 100;
  // Transition width based on the radius to create a smooth blend
  const transitionWidth = Math.max(0.1, transitionRadius * 2);
  const remainingLength = Math.max(0, extrusionLength - transitionWidth);
  const l1 = remainingLength / 2;
  const l2 = remainingLength / 2;
  
  const v1 = l1 * thickness1 * depth;
  const v2 = l2 * thickness2 * depth;
  const vTrans = transitionWidth * ((thickness1 + thickness2) / 2) * depth;
  const totalVolume = (v1 + v2 + vTrans) / 1000;
  const totalWeight = totalVolume * materialProps[material].density;

  useEffect(() => {
    const limits = materialProps[material];
    const maxT = Math.max(thickness1, thickness2);
    const minT = Math.min(thickness1, thickness2);

    if (maxT > limits.max + 1.0 || minT < limits.min - 0.5) {
      setStatus('danger');
    } else if (ratio > 2.0 || transitionRadius < minT * 0.5) {
      setStatus('danger');
    } else if (maxT > limits.max || minT < limits.min || ratio > 1.5 || transitionRadius < minT) {
      setStatus('warning');
    } else {
      setStatus('optimal');
    }
  }, [thickness1, thickness2, transitionRadius, material, ratio]);

  const getStatusColor = () => {
    switch(status) {
      case 'optimal': return 'text-[#44FF44]';
      case 'warning': return 'text-[#F27D26]';
      case 'danger': return 'text-[#FF4444]';
    }
  };

  const getMessage = () => {
    const limits = materialProps[material];
    const minT = Math.min(thickness1, thickness2);
    const maxT = Math.max(thickness1, thickness2);

    if (ratio > 2.0) return `Wall thickness ratio (${ratio.toFixed(2)}x) is too high. Gradual transitions cannot exceed 2:1 ratio to prevent porosity and stress.`;
    if (minT < limits.min - 0.5) return 'Wall is dangerously thin. High risk of misruns and incomplete filling.';
    if (maxT > limits.max + 1.0) return 'Wall is too thick. Severe shrinkage porosity risk.';
    if (transitionRadius < minT * 0.5) return `Transition radius (${transitionRadius.toFixed(1)}mm) is too sharp. High stress concentration risk.`;
    if (transitionRadius < minT) return `Transition radius is slightly small. Recommend at least 1x the thinner wall (${minT.toFixed(1)}mm) for smooth flow.`;
    if (ratio > 1.5) return 'Transition is marginal. Ensure a generous blend radius.';
    if (minT < limits.min) return 'Wall is slightly thin. May require higher gate velocity.';
    if (maxT > limits.max) return 'Wall is slightly thick. Risk of longer cycle times.';
    
    return `Optimal thickness and transition radius for ${limits.name}.`;
  };

  // Visual calculations
  const scale = 10;
  const svgW = 350;
  const svgH = 200;
  
  const cx = svgW / 2;
  const h1 = thickness1 * scale;
  const h2 = thickness2 * scale;
  const y1Top = (svgH - h1) / 2;
  const y1Bot = y1Top + h1;
  const y2Top = (svgH - h2) / 2;
  const y2Bot = y2Top + h2;
  const visTransitionWidth = transitionWidth * scale;

  return (
    <div className="bg-[#1A1D23] p-6 border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-4">Wall Thickness & Transitions</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="flex gap-2 mb-6">
            {(['aluminum', 'magnesium', 'zinc'] as MaterialType[]).map((mat) => (
              <button
                key={mat}
                onClick={() => setMaterial(mat)}
                className={`flex-1 py-2 text-[10px] uppercase tracking-widest font-bold border transition-colors ${
                  material === mat 
                    ? 'bg-[#F27D26] text-white border-[#F27D26]' 
                    : 'bg-[#16191E] text-gray-500 border-[#2D3139] hover:bg-[#2D3139]'
                }`}
              >
                {mat}
              </button>
            ))}
          </div>

          <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
            <span>Primary Wall (W1)</span>
            <span className="font-mono text-[#F27D26] text-xs">{thickness1.toFixed(1)} mm</span>
          </label>
          <input
            type="range" min="0.5" max="8.0" step="0.1" value={thickness1}
            onChange={(e) => setThickness1(parseFloat(e.target.value))}
            className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
          />
          <div className="flex justify-between text-[10px] text-gray-500 mt-2 font-mono mb-6">
            <span>0.5</span><span>8.0</span>
          </div>

          <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
            <span>Secondary Wall (W2)</span>
            <span className="font-mono text-[#F27D26] text-xs">{thickness2.toFixed(1)} mm</span>
          </label>
          <input
            type="range" min="0.5" max="8.0" step="0.1" value={thickness2}
            onChange={(e) => setThickness2(parseFloat(e.target.value))}
            className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
          />
          <div className="flex justify-between text-[10px] text-gray-500 mt-2 font-mono mb-6">
            <span>0.5</span><span>8.0</span>
          </div>
          
          <label className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2">
            <span>Blend Radius (R)</span>
            <span className="font-mono text-[#F27D26] text-xs">{transitionRadius.toFixed(1)} mm</span>
          </label>
          <input
            type="range" min="0.1" max="8.0" step="0.1" value={transitionRadius}
            onChange={(e) => setTransitionRadius(parseFloat(e.target.value))}
            className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
          />
          <div className="flex justify-between text-[10px] text-gray-500 mt-2 font-mono mb-6">
            <span>0.1</span><span>8.0</span>
          </div>

          <div className="flex gap-4 mb-6">
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Thickness Ratio</div>
              <div className={`font-mono text-lg ${ratio > 2.0 ? 'text-[#FF4444]' : 'text-[#E0E0E0]'}`}>{ratio.toFixed(2)}:1</div>
            </div>
            <div className="bg-[#16191E] border border-[#2D3139] p-3 flex-1">
              <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Section Mass</div>
              <div className="font-mono text-lg text-[#F27D26]" title="Mass for a 100x100mm section">{totalWeight.toFixed(1)} g</div>
            </div>
          </div>

          <div className="p-4 bg-[#16191E] border border-[#2D3139]">
            <div className={`flex items-start gap-3 ${getStatusColor()}`}>
              {status === 'optimal' ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
              <div>
                <p className="font-bold text-[10px] uppercase tracking-widest">{status}</p>
                <p className="text-[#8E9299] text-sm mt-1 leading-relaxed">{getMessage()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border-l border-[#2D3139] pl-8">
          <div className="text-[10px] font-bold text-gray-500 mb-4 uppercase tracking-widest">Transition Profile</div>
          
          <div className="relative w-full h-full min-h-[250px] bg-[#0F1115] border border-[#2D3139] flex flex-col items-center justify-center overflow-hidden">
            <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1A1D23" strokeWidth="1"/>
                </pattern>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#8E9299" />
                </marker>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <path
                d={`
                  M 0 ${y1Top}
                  L ${cx - visTransitionWidth/2} ${y1Top}
                  C ${cx} ${y1Top}, ${cx} ${y2Top}, ${cx + visTransitionWidth/2} ${y2Top}
                  L ${svgW} ${y2Top}
                  L ${svgW} ${y2Bot}
                  L ${cx + visTransitionWidth/2} ${y2Bot}
                  C ${cx} ${y2Bot}, ${cx} ${y1Bot}, ${cx - visTransitionWidth/2} ${y1Bot}
                  L 0 ${y1Bot}
                  Z
                `}
                fill="#3D4149"
                stroke="#8E9299"
                strokeWidth="1"
              />

              {/* Dimensions */}
              <line x1={40} y1={y1Top} x2={40} y2={y1Bot} stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
              <text x={35} y={svgH/2} fill="#F27D26" fontSize="10" textAnchor="end" alignmentBaseline="middle">W1</text>

              <line x1={svgW - 40} y1={y2Top} x2={svgW - 40} y2={y2Bot} stroke="#F27D26" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
              <text x={svgW - 35} y={svgH/2} fill="#F27D26" fontSize="10" textAnchor="start" alignmentBaseline="middle">W2</text>
              
              {/* Transition length marker */}
              <line x1={cx - visTransitionWidth/2} y1={Math.min(y1Top, y2Top) - 20} x2={cx + visTransitionWidth/2} y2={Math.min(y1Top, y2Top) - 20} stroke="#44FF44" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
              <text x={cx} y={Math.min(y1Top, y2Top) - 25} fill="#44FF44" fontSize="10" textAnchor="middle">Blend Length = {transitionWidth.toFixed(1)} mm</text>

              {/* Porosity risk visual */}
              {ratio > 2.0 && (
                <circle cx={cx} cy={svgH/2} r={Math.max(h1, h2) * 0.4} fill="#FF4444" opacity="0.6" filter="blur(6px)" />
              )}
              {transitionRadius < Math.min(thickness1, thickness2) * 0.5 && (
                 <circle cx={cx} cy={y1Top > y2Top ? y1Top : y2Top} r={15} fill="#FF4444" opacity="0.6" filter="blur(4px)" />
              )}
            </svg>
          </div>
        </div>
      </div>
    
      <WidgetExplanation title="Wall Thickness" howToUse="Adjust the nominal wall thickness and observe the impact on fillability, cooling, and strength." interpretation="Die casting thrives on thin, uniform walls (typically 2-3mm for aluminum). Thinner walls cool faster, have finer grain structure (higher strength), and reduce material cost." />
    </div>
  );
}

