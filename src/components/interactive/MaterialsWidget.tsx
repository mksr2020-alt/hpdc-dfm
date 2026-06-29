import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';
import { materials } from '../../data/materials';
import { WidgetExplanation } from './WidgetExplanation';

export function MaterialsWidget() {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredMaterials = materials.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.alloy.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-[#0F1115] p-6 md:p-8 rounded-lg border border-[#2D3139]">
      <h3 className="text-sm font-bold text-[#8E9299] uppercase tracking-widest mb-6">Material Database</h3>
      
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input 
          type="text" 
          placeholder="Search materials (e.g., A380, Zamak)..."
          className="w-full bg-[#16191E] border border-[#2D3139] text-[#E0E0E0] rounded pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#F27D26]"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {filteredMaterials.map(material => (
          <div key={material.id} className="bg-[#16191E] border border-[#2D3139] overflow-hidden">
            <button 
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#2D3139]/50 transition-colors"
              onClick={() => setExpandedId(expandedId === material.id ? null : material.id)}
            >
              <div>
                <h4 className="text-[#F27D26] font-bold text-lg">{material.name}</h4>
                <p className="text-xs text-gray-500 font-mono mt-1">{material.alloy}</p>
              </div>
              {expandedId === material.id ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
            </button>
            
            <AnimatePresence>
              {expandedId === material.id && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-6 pb-6 border-t border-[#2D3139]"
                >
                  <p className="text-sm text-[#E0E0E0] leading-relaxed mt-4 mb-6">{material.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h5 className="text-[10px] uppercase font-bold text-gray-500 tracking-widest mb-3">Mechanical Properties</h5>
                      <div className="space-y-2">
                        <div className="flex justify-between border-b border-[#2D3139] pb-2">
                          <span className="text-xs text-gray-400">Yield Strength</span>
                          <span className="text-xs font-mono text-white">{material.properties.yieldStrength}</span>
                        </div>
                        <div className="flex justify-between border-b border-[#2D3139] pb-2">
                          <span className="text-xs text-gray-400">Tensile Strength</span>
                          <span className="text-xs font-mono text-white">{material.properties.tensileStrength}</span>
                        </div>
                        <div className="flex justify-between border-b border-[#2D3139] pb-2">
                          <span className="text-xs text-gray-400">Elongation</span>
                          <span className="text-xs font-mono text-white">{material.properties.elongation}</span>
                        </div>
                        <div className="flex justify-between border-b border-[#2D3139] pb-2">
                          <span className="text-xs text-gray-400">Thermal Conductivity</span>
                          <span className="text-xs font-mono text-white">{material.properties.thermalConductivity}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h5 className="text-[10px] uppercase font-bold text-gray-500 tracking-widest mb-3">Chemical Composition (%)</h5>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                        {Object.entries(material.composition).map(([element, range]) => (
                          <div key={element} className="flex justify-between border-b border-[#2D3139] pb-2">
                            <span className="text-xs font-bold text-[#F27D26]">{element}</span>
                            <span className="text-xs font-mono text-white">{range}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    
      <WidgetExplanation title="Materials" howToUse="Select different alloy families (Aluminum, Magnesium, Zinc) to compare their mechanical and thermal properties." interpretation="Aluminum offers the best strength-to-weight, Zinc allows for ultra-thin walls and long tool life, and Magnesium is the lightest. Choose based on the specific application requirements." />
    </div>
  );
}
