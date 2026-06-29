import React, { useState } from 'react';
import { materials } from '../data/materials';
import { Search, Database, FileText } from 'lucide-react';

export function MaterialDatabase() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMaterials = materials.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.alloy.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 animate-in fade-in duration-500">
      <header className="mb-8">
        <h1 className="text-3xl font-light text-[#E0E0E0] tracking-tight mb-2">Material Database</h1>
        <p className="text-[#8E9299] text-sm">Specifications, compositions, and properties of common structural HPDC aluminium alloys.</p>
      </header>

      <div className="relative mb-8 max-w-xl">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-[#8E9299]" />
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-3 py-2 border border-[#2D3139] rounded-none leading-5 bg-[#0F1115] text-[#E0E0E0] placeholder-[#8E9299] focus:outline-none focus:ring-1 focus:ring-[#F27D26] focus:border-[#F27D26] sm:text-sm transition-shadow font-mono"
          placeholder="Search alloy (e.g. 'Silafont', 'AlSi9Cu3')..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {filteredMaterials.map((material) => (
          <div key={material.id} className="bg-[#16191E] border border-[#2D3139] flex flex-col">
            <div className="p-4 border-b border-[#2D3139] flex justify-between items-start bg-[#1A1D23]">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Database className="w-4 h-4 text-[#F27D26]" />
                  <h2 className="text-lg font-light text-[#E0E0E0] tracking-tight">{material.name}</h2>
                </div>
                <p className="text-xs font-mono text-[#F27D26]">{material.alloy}</p>
              </div>
              <button className="text-[#8E9299] hover:text-[#F27D26] transition-colors" title="Export Datasheet">
                <FileText className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-4 flex-1 flex flex-col">
              <p className="text-sm text-[#8E9299] mb-6 flex-1 leading-relaxed">
                {material.description}
              </p>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-[#0F1115] p-3 border border-[#2D3139]">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Yield Strength (Rp0.2)</div>
                  <div className="font-mono text-[#E0E0E0]">{material.properties.yieldStrength}</div>
                </div>
                <div className="bg-[#0F1115] p-3 border border-[#2D3139]">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Tensile Strength (Rm)</div>
                  <div className="font-mono text-[#E0E0E0]">{material.properties.tensileStrength}</div>
                </div>
                <div className="bg-[#0F1115] p-3 border border-[#2D3139]">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Elongation (A5)</div>
                  <div className="font-mono text-[#E0E0E0]">{material.properties.elongation}</div>
                </div>
                <div className="bg-[#0F1115] p-3 border border-[#2D3139]">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Thermal Cond.</div>
                  <div className="font-mono text-[#E0E0E0]">{material.properties.thermalConductivity}</div>
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Chemical Composition (%)</div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(material.composition).map(([element, value]) => (
                    <div key={element} className="inline-flex items-center text-xs border border-[#2D3139]">
                      <span className="bg-[#2D3139] px-2 py-1 font-mono text-[#E0E0E0]">{element}</span>
                      <span className="bg-[#0F1115] px-2 py-1 font-mono text-[#8E9299]">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredMaterials.length === 0 && (
          <div className="col-span-full text-center py-12 text-[#8E9299] font-mono text-sm">
            No materials found matching "{searchTerm}".
          </div>
        )}
      </div>
    </div>
  );
}
