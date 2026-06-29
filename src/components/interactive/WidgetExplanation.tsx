import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

export function WidgetExplanation({ title, howToUse, interpretation }: { title?: string, howToUse: string, interpretation: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mt-8 border-t border-[#2D3139] pt-6">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full text-left focus:outline-none group"
      >
        <div className="flex items-center gap-2 text-[#E0E0E0] group-hover:text-white transition-colors">
          <BookOpen className="w-4 h-4 text-[#44FF44]" />
          <h4 className="text-sm font-bold uppercase tracking-widest">
            {title ? `${title} Guide` : 'How to Use & Interpret'}
          </h4>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-[#8E9299] group-hover:text-white transition-colors" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#8E9299] group-hover:text-white transition-colors" />
        )}
      </button>

      {isOpen && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#8E9299]">
          <div className="bg-[#16191E] p-4 rounded border border-[#2D3139]">
            <h5 className="text-[#E0E0E0] font-semibold mb-2 uppercase tracking-wide text-xs">How to Use</h5>
            <div className="space-y-2 leading-relaxed" dangerouslySetInnerHTML={{ __html: howToUse }} />
          </div>
          <div className="bg-[#16191E] p-4 rounded border border-[#2D3139]">
            <h5 className="text-[#E0E0E0] font-semibold mb-2 uppercase tracking-wide text-xs">Interpretation</h5>
            <div className="space-y-2 leading-relaxed" dangerouslySetInnerHTML={{ __html: interpretation }} />
          </div>
        </div>
      )}
    </div>
  );
}
