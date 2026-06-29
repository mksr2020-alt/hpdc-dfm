import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ChevronDown, ChevronUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import { defects } from '../../data/defects';
import { WidgetExplanation } from './WidgetExplanation';

export function DefectsWidget() {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredDefects = defects.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    d.cause.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-6">Defect Troubleshooting Database</h3>
      
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input 
          type="text" 
          placeholder="Search defects (e.g., Porosity, Cold Shut)..."
          className="w-full bg-[#16191E] border border-[#2D3139] text-[#E0E0E0] rounded pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#F27D26]"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {filteredDefects.map(defect => (
          <div key={defect.id} className="bg-[#16191E] border border-[#2D3139] overflow-hidden">
            <button 
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#2D3139]/50 transition-colors"
              onClick={() => setExpandedId(expandedId === defect.id ? null : defect.id)}
            >
              <div>
                <h4 className="text-[#FF4444] font-bold text-lg flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  {defect.name}
                </h4>
              </div>
              {expandedId === defect.id ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
            </button>
            
            <AnimatePresence>
              {expandedId === defect.id && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-6 pb-6 border-t border-[#2D3139]"
                >
                  <div className="mt-4 space-y-6">
                    <div>
                      <h5 className="text-[10px] uppercase font-bold text-gray-500 tracking-widest mb-2">Root Cause & Mechanism</h5>
                      <p className="text-sm text-[#E0E0E0] mb-2"><strong className="text-white font-medium">Cause:</strong> {defect.cause}</p>
                      <p className="text-sm text-[#8E9299]">{defect.mechanism}</p>
                    </div>

                    <div>
                      <h5 className="text-[10px] uppercase font-bold text-gray-500 tracking-widest mb-2 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#44FF44]" /> Immediate Solutions
                      </h5>
                      <div className="flex flex-wrap gap-2">
                        {defect.solutions.map((solution, i) => (
                          <span key={i} className="bg-[#2D3139] text-[#E0E0E0] text-xs px-3 py-1 rounded-full">
                            {solution}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-[#1A1D23] p-4 rounded border border-[#2D3139]">
                        <h5 className="text-[10px] uppercase font-bold text-[#F27D26] tracking-widest mb-2">Design Prevention</h5>
                        <p className="text-xs text-[#8E9299] leading-relaxed">{defect.designPrevention}</p>
                      </div>
                      <div className="bg-[#1A1D23] p-4 rounded border border-[#2D3139]">
                        <h5 className="text-[10px] uppercase font-bold text-[#44FF44] tracking-widest mb-2">Process Prevention</h5>
                        <p className="text-xs text-[#8E9299] leading-relaxed">{defect.processPrevention}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    
      <WidgetExplanation title="Defects" howToUse="Select a defect type (porosity, cold shuts, blisters, etc.) to view causes and remedies." interpretation="Understanding defects helps in troubleshooting. For example, gas porosity often requires better venting, while shrinkage porosity requires thicker gates or design changes to the wall thickness." />
    </div>
  );
}
