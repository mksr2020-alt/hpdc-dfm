import React from 'react';
import { WidgetExplanation } from './WidgetExplanation';
import { BookOpen, FileText, CheckCircle, Scale, Beaker, Shield } from 'lucide-react';

export function ReferenceStandardsWidget() {
  return (
    <div className="space-y-8">
      <div className="bg-[#1A1D23] p-6 md:p-8 border border-[#2D3139]">
        <div className="flex items-center gap-3 mb-6">
          <BookOpen className="w-6 h-6 text-[#F27D26]" />
          <h2 className="text-xl font-light text-[#E0E0E0]">Die Casting Reference Standards & Formulas</h2>
        </div>
        <p className="text-[#8E9299] text-sm mb-8 leading-relaxed">
          This module documents the comprehensive engineering standards, empirical formulas, and Design for Manufacturability (DFM) guidelines utilized throughout this tool. These rules ensure that all calculations for structural integrity, mold flow, cooling, and geometric feasibility align with global die casting best practices.
        </p>

        <div className="space-y-6">
          
          {/* NADCA Standards */}
          <div className="border border-[#2D3139] bg-[#0F1115] overflow-hidden rounded-sm">
            <div className="bg-[#16191E] px-6 py-4 border-b border-[#2D3139] flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#F27D26]" />
              <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">NADCA Standards (Tolerances & Geometry)</h3>
            </div>
            <div className="p-6">
              <ul className="space-y-6">
                <li>
                  <strong className="text-[#E0E0E0] block text-sm mb-2">NADCA S-4A-1-22 & S-4A-2-22 (Linear & Parting Line Tolerances)</strong>
                  <p className="text-[#8E9299] text-sm leading-relaxed mb-2">Standard and Precision tolerances used in the Tolerance widget. Standard tolerances add ±0.05 mm per 25 mm after the first 25 mm. Precision tolerances restrict this to ±0.025 mm per 25 mm.</p>
                  <div className="bg-[#1A1D23] p-3 text-[11px] font-mono text-[#F27D26] border border-[#2D3139] rounded-sm">
                    T_std = ±(0.25 + 0.002 * (L - 25)) mm<br/>
                    T_prec = ±(0.05 + 0.001 * (L - 25)) mm
                  </div>
                </li>
                <li>
                  <strong className="text-[#E0E0E0] block text-sm mb-2">NADCA G-6 (Draft Angles)</strong>
                  <p className="text-[#8E9299] text-sm leading-relaxed mb-2">Dictates the minimum draft required for ejection. Inside walls require double the draft of outside walls due to material shrinkage onto the mold core during cooling.</p>
                  <div className="bg-[#1A1D23] p-3 text-[11px] font-mono text-[#F27D26] border border-[#2D3139] rounded-sm">
                    θ_min_outside ≈ 1.0° (Aluminum), 0.75° (Zinc)<br/>
                    θ_min_inside = 2 * θ_min_outside
                  </div>
                </li>
                <li>
                  <strong className="text-[#E0E0E0] block text-sm mb-2">Wall Thickness Uniformity (NADCA Design Guidelines)</strong>
                  <p className="text-[#8E9299] text-sm leading-relaxed">Optimal nominal wall thickness ranges from 1.5mm to 3.0mm for Aluminum. The tool flags variations &gt;25% from nominal as high risk for porosity and sinks.</p>
                </li>
              </ul>
            </div>
          </div>

          {/* Thermodynamics & Fluid Dynamics */}
          <div className="border border-[#2D3139] bg-[#0F1115] overflow-hidden rounded-sm">
            <div className="bg-[#16191E] px-6 py-4 border-b border-[#2D3139] flex items-center gap-2">
              <Beaker className="w-4 h-4 text-[#2196F3]" />
              <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Thermodynamics & Mold Flow Formulas</h3>
            </div>
            <div className="p-6">
              <ul className="space-y-6">
                <li>
                  <strong className="text-[#E0E0E0] block text-sm mb-2">Chvorinov's Rule (Cooling Time)</strong>
                  <p className="text-[#8E9299] text-sm leading-relaxed mb-2">Used to estimate solidification time based on the volume-to-surface-area ratio (Modulus). Sections with higher modulus cool slower, risking shrinkage porosity.</p>
                  <div className="bg-[#1A1D23] p-3 text-[11px] font-mono text-[#2196F3] border border-[#2D3139] rounded-sm">
                    t_solidification = B * (V / A)^n<br/>
                    where n ≈ 2 for die casting, B is a mold constant (sec/mm²)
                  </div>
                </li>
                <li>
                  <strong className="text-[#E0E0E0] block text-sm mb-2">Thermal Expansion (CTE)</strong>
                  <p className="text-[#8E9299] text-sm leading-relaxed mb-2">Used to calculate thermal shrinkage after ejection. Aluminum shrinks ~0.6-0.7%, Zinc ~0.5%. Tooling cavities must be oversized by the shrinkage factor.</p>
                  <div className="bg-[#1A1D23] p-3 text-[11px] font-mono text-[#2196F3] border border-[#2D3139] rounded-sm">
                    ΔL = L_initial * α * (T_eject - T_room)<br/>
                    Oversize Factor = 1 / (1 - Shrinkage_Rate)
                  </div>
                </li>
                <li>
                  <strong className="text-[#E0E0E0] block text-sm mb-2">PQ² Diagram & Fill Time</strong>
                  <p className="text-[#8E9299] text-sm leading-relaxed">Optimal fill time ensures the cavity fills before premature solidification. The tool aims for 10–40 milliseconds depending on average wall thickness (NADCA PQ² guidelines).</p>
                </li>
              </ul>
            </div>
          </div>

          {/* Structural & Mechanical */}
          <div className="border border-[#2D3139] bg-[#0F1115] overflow-hidden rounded-sm">
            <div className="bg-[#16191E] px-6 py-4 border-b border-[#2D3139] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#44FF44]" />
              <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Structural Engineering (Ribs & Modulus)</h3>
            </div>
            <div className="p-6">
              <ul className="space-y-6">
                <li>
                  <strong className="text-[#E0E0E0] block text-sm mb-2">Rib Design Guidelines</strong>
                  <p className="text-[#8E9299] text-sm leading-relaxed mb-2">To prevent sink marks on the aesthetic (A-side) surface, rib base thickness should not exceed a percentage of the adjoining nominal wall.</p>
                  <div className="bg-[#1A1D23] p-3 text-[11px] font-mono text-[#44FF44] border border-[#2D3139] rounded-sm">
                    T_rib_base ≤ 0.6 * T_nominal (Aluminum)<br/>
                    T_rib_base ≤ 0.7 * T_nominal (Magnesium)
                  </div>
                </li>
                <li>
                  <strong className="text-[#E0E0E0] block text-sm mb-2">Section Modulus (Z) & Area Moment of Inertia (I)</strong>
                  <p className="text-[#8E9299] text-sm leading-relaxed mb-2">Used in the structural widgets to determine beam stiffness. Hollow and I-sections maximize the Z/Area ratio, providing maximum bending resistance per gram of metal.</p>
                  <div className="bg-[#1A1D23] p-3 text-[11px] font-mono text-[#44FF44] border border-[#2D3139] rounded-sm">
                    σ_max = M_max / Z (Maximum Bending Stress)<br/>
                    δ_max = (F * L³) / (48 * E * I) (Point Load Deflection)
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Machine & Production */}
          <div className="border border-[#2D3139] bg-[#0F1115] overflow-hidden rounded-sm">
            <div className="bg-[#16191E] px-6 py-4 border-b border-[#2D3139] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#9C27B0]" />
              <h3 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-widest">Machine Setup Standards</h3>
            </div>
            <div className="p-6">
              <ul className="space-y-6">
                <li>
                  <strong className="text-[#E0E0E0] block text-sm mb-2">Clamping Force (Tonnage)</strong>
                  <p className="text-[#8E9299] text-sm leading-relaxed mb-2">Calculated by multiplying the total projected area (part + runner system) by the specific cavity pressure. A 20% safety factor is strictly applied to prevent die flashing.</p>
                  <div className="bg-[#1A1D23] p-3 text-[11px] font-mono text-[#9C27B0] border border-[#2D3139] rounded-sm">
                    F_clamp (Tons) = (A_projected * P_cavity) / 2000 * 1.2
                  </div>
                </li>
                <li>
                  <strong className="text-[#E0E0E0] block text-sm mb-2">ISO & ASTM Material Specs</strong>
                  <p className="text-[#8E9299] text-sm leading-relaxed">The Material Database references ASTM B85 (Aluminum), ASTM B94 (Magnesium), and ASTM B86 (Zinc) for standard chemical compositions and mechanical limits (Yield, UTS, Hardness).</p>
                </li>
              </ul>
            </div>
          </div>
          
        </div>
      </div>
    
      <WidgetExplanation 
        title="Reference Standards Documentation" 
        howToUse="Review this section to understand the engineering mathematics and industry standards driving the real-time calculations in other widgets." 
        interpretation="By adhering to NADCA, ISO, and standard physical laws (like Chvorinov's), the tool ensures your digital designs will successfully transition into physical tooling and production." 
      />
    </div>
  );
}

