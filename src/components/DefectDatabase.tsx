import React, { useState } from 'react';
import { defects } from '../data/defects';
import { Search, ChevronDown, ChevronUp, AlertTriangle, ShieldCheck, Factory } from 'lucide-react';

export function DefectDatabase() {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(defects[0]?.id || null);

  const filteredDefects = defects.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    d.cause.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 animate-in fade-in duration-500">
      <header className="mb-8">
        <h1 className="text-3xl font-light text-[#E0E0E0] tracking-tight mb-2">Defect Prevention Database</h1>
        <p className="text-[#8E9299] text-sm">Searchable repository of common HPDC defects, causes, and countermeasures.</p>
      </header>

      <div className="relative mb-8">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-[#8E9299]" />
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-3 py-2 border border-[#2D3139] rounded-none leading-5 bg-[#0F1115] text-[#E0E0E0] placeholder-[#8E9299] focus:outline-none focus:ring-1 focus:ring-[#F27D26] focus:border-[#F27D26] sm:text-sm transition-shadow font-mono"
          placeholder="Search by defect name or keyword (e.g. 'porosity', 'velocity')..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {filteredDefects.map((defect) => {
          const isExpanded = expandedId === defect.id;
          return (
            <div key={defect.id} className="bg-[#16191E] border border-[#2D3139] transition-all hover:border-[#F27D26]">
              <button 
                className="w-full px-6 py-4 flex items-center justify-between bg-[#1A1D23] hover:bg-[#2D3139] transition-colors"
                onClick={() => setExpandedId(isExpanded ? null : defect.id)}
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-4 h-4 text-[#F27D26]" />
                  <h3 className="text-lg font-light text-[#E0E0E0]">{defect.name}</h3>
                </div>
                {isExpanded ? <ChevronUp className="w-4 h-4 text-[#8E9299]" /> : <ChevronDown className="w-4 h-4 text-[#8E9299]" />}
              </button>
              
              {isExpanded && (
                <div className="p-6 border-t border-[#2D3139]">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Mechanism</h4>
                      <p className="text-[#8E9299] text-sm leading-relaxed mb-6 bg-[#0F1115] p-4 border border-[#2D3139]">
                        {defect.mechanism}
                      </p>
                      
                      <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Root Causes</h4>
                      <p className="text-[#8E9299] text-sm leading-relaxed mb-6">
                        {defect.cause}
                      </p>
                      
                      <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Quick Solutions</h4>
                      <ul className="list-disc pl-5 space-y-1 text-sm text-[#8E9299] mb-6 md:mb-0">
                        {defect.solutions.map((sol, idx) => (
                          <li key={idx}>{sol}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="space-y-6">
                      <div className="bg-[#0F1115] p-5 border border-[#2D3139]">
                        <div className="flex items-center gap-2 mb-3">
                          <ShieldCheck className="w-4 h-4 text-[#44FF44]" />
                          <h4 className="text-[10px] font-bold text-[#E0E0E0] uppercase tracking-widest">Design Prevention</h4>
                        </div>
                        <p className="text-sm text-[#8E9299] leading-relaxed">
                          {defect.designPrevention}
                        </p>
                      </div>

                      <div className="bg-[#0F1115] p-5 border border-[#2D3139]">
                        <div className="flex items-center gap-2 mb-3">
                          <Factory className="w-4 h-4 text-[#F27D26]" />
                          <h4 className="text-[10px] font-bold text-[#E0E0E0] uppercase tracking-widest">Process Prevention</h4>
                        </div>
                        <p className="text-sm text-[#8E9299] leading-relaxed">
                          {defect.processPrevention}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {filteredDefects.length === 0 && (
          <div className="text-center py-12 text-[#8E9299] font-mono text-sm">
            No defects found matching "{searchTerm}".
          </div>
        )}
      </div>
    </div>
  );
}
