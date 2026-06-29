import React, { useState } from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts';
import { Calculator, AlertTriangle, TrendingUp } from 'lucide-react';

export function CostEstimator() {
  const [weight, setWeight] = useState(2.5); // kg
  const [sliders, setSliders] = useState(0);
  const [cores, setCores] = useState(2);
  const [machining, setMachining] = useState(30); // % of surfaces

  // Basic estimation logic
  const baseToolCost = 150000;
  const sliderCost = sliders * 25000;
  const coreCost = cores * 5000;
  const totalToolCost = baseToolCost + sliderCost + coreCost;

  const materialCost = weight * 3.5; // per kg
  const cycleTimeEstimate = 45 + (weight * 10) + (sliders * 5); // seconds
  const pressSize = weight < 1 ? 400 : weight < 3 ? 800 : weight < 5 ? 1200 : 2500;
  const pressRate = pressSize * 0.15; // hourly rate heuristic
  const manufacturingCost = (cycleTimeEstimate / 3600) * pressRate;
  const machiningCost = (machining / 100) * 15; // heuristic
  const piecePrice = materialCost + manufacturingCost + machiningCost;

  // Radar chart data for complexity
  const radarData = [
    { subject: 'Tool Complexity', A: Math.min(100, (sliders + cores) * 15), fullMark: 100 },
    { subject: 'Material Cost', A: Math.min(100, (weight / 10) * 100), fullMark: 100 },
    { subject: 'Cycle Time', A: Math.min(100, (cycleTimeEstimate / 180) * 100), fullMark: 100 },
    { subject: 'Machining', A: machining, fullMark: 100 },
    { subject: 'Press Size', A: Math.min(100, (pressSize / 3000) * 100), fullMark: 100 },
  ];

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 animate-in fade-in duration-500">
      <header className="mb-8">
        <h1 className="text-3xl font-light text-[#E0E0E0] tracking-tight mb-2">Manufacturing Cost & Complexity Estimator</h1>
        <p className="text-[#8E9299] text-sm">Estimate relative tooling costs, piece price, and manufacturing complexity based on high-level design parameters.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Parameters */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#16191E] p-6 border border-[#2D3139]">
            <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest mb-6 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#F27D26]" /> Component Parameters
            </h3>

            <div className="space-y-5">
              <div>
                <label className="flex justify-between text-[10px] font-bold uppercase text-[#8E9299] mb-2">
                  <span>Part Weight (Aluminium)</span>
                  <span className="font-mono text-[#F27D26]">{weight.toFixed(1)} kg</span>
                </label>
                <input
                  type="range" min="0.1" max="15.0" step="0.1" value={weight}
                  onChange={(e) => setWeight(parseFloat(e.target.value))}
                  className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
                />
              </div>

              <div>
                <label className="flex justify-between text-[10px] font-bold uppercase text-[#8E9299] mb-2">
                  <span>Number of Sliders (Undercuts)</span>
                  <span className="font-mono text-[#F27D26]">{sliders}</span>
                </label>
                <input
                  type="range" min="0" max="6" step="1" value={sliders}
                  onChange={(e) => setSliders(parseInt(e.target.value))}
                  className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
                />
                {sliders > 2 && <p className="text-[10px] text-[#FF4444] mt-2 flex items-center gap-1 uppercase tracking-widest"><AlertTriangle className="w-3 h-3"/> High tool complexity</p>}
              </div>

              <div>
                <label className="flex justify-between text-[10px] font-bold uppercase text-[#8E9299] mb-2">
                  <span>Number of Deep Cores</span>
                  <span className="font-mono text-[#F27D26]">{cores}</span>
                </label>
                <input
                  type="range" min="0" max="10" step="1" value={cores}
                  onChange={(e) => setCores(parseInt(e.target.value))}
                  className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
                />
              </div>

              <div>
                <label className="flex justify-between text-[10px] font-bold uppercase text-[#8E9299] mb-2">
                  <span>Machined Surfaces (%)</span>
                  <span className="font-mono text-[#F27D26]">{machining}%</span>
                </label>
                <input
                  type="range" min="0" max="100" step="5" value={machining}
                  onChange={(e) => setMachining(parseInt(e.target.value))}
                  className="w-full h-1 bg-[#2D3139] rounded-none appearance-none cursor-pointer accent-[#F27D26]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Results Dashboard */}
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#F27D26] text-black p-5 border border-[#F27D26]">
              <div className="text-black/70 text-[10px] font-bold uppercase tracking-widest mb-1">Est. Piece Price</div>
              <div className="text-3xl font-bold font-mono">€{piecePrice.toFixed(2)}</div>
              <div className="text-black/70 text-[10px] mt-2 flex items-center gap-1 uppercase">
                <TrendingUp className="w-3 h-3" /> Excludes logistics/packaging
              </div>
            </div>
            <div className="bg-[#16191E] text-[#E0E0E0] p-5 border border-[#2D3139]">
              <div className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Est. Tooling Cost</div>
              <div className="text-3xl font-bold font-mono">€{(totalToolCost / 1000).toFixed(0)}k</div>
              <div className="text-gray-500 text-[10px] mt-2 uppercase tracking-widest">1 Cavity Die</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#16191E] p-4 border border-[#2D3139] flex flex-col justify-center">
              <div className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Req. Press Tonnage</div>
              <div className="text-xl font-bold text-[#E0E0E0] font-mono">{pressSize} t</div>
            </div>
            <div className="bg-[#16191E] p-4 border border-[#2D3139] flex flex-col justify-center">
              <div className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Est. Cycle Time</div>
              <div className="text-xl font-bold text-[#E0E0E0] font-mono">{cycleTimeEstimate.toFixed(0)} s</div>
            </div>
          </div>

          <div className="bg-[#16191E] p-6 border border-[#2D3139] h-[320px] flex flex-col">
            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Complexity Profile</h3>
            <div className="flex-1 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                  <PolarGrid stroke="#2D3139" strokeDasharray="3 3" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#8E9299', fontSize: 10, textTransform: 'uppercase' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="Complexity" dataKey="A" stroke="#F27D26" fill="#F27D26" fillOpacity={0.2} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1A1D23', border: '1px solid #2D3139', borderRadius: '0', color: '#E0E0E0' }}
                    itemStyle={{ color: '#F27D26' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
