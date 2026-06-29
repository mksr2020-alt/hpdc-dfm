import React from 'react';
import { WidgetExplanation } from './WidgetExplanation';

export function PlaceholderWidget({ title, description }: { title: string, description: string }) {
  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      <header className="mb-8 border-b border-[#2D3139] pb-6 flex justify-between items-start">
        <div>
          <div className="text-[11px] text-[#F27D26] font-mono tracking-widest uppercase mb-1">Module Under Construction</div>
          <h1 className="text-3xl font-light text-[#E0E0E0] tracking-tight">{title}</h1>
          <p className="text-[#8E9299] mt-2 text-sm">{description}</p>
        </div>
      </header>

      <div className="bg-[#1A1D23] border border-[#2D3139] p-12 text-center flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-2 border-dashed border-[#F27D26] rounded-full flex items-center justify-center mb-6">
          <span className="text-[#F27D26] font-mono text-xl">/</span>
        </div>
        <h2 className="text-[#E0E0E0] text-xl mb-2">Interactive Calculator Pending</h2>
        <p className="text-[#8E9299] max-w-md mx-auto">
          This engineering calculator module is currently being developed to support live interactive calculations, industry standards, and defect mapping.
        </p>
      </div>
    
      <WidgetExplanation title="Placeholder" howToUse="This is a placeholder widget." interpretation="Future interactive content will be added here." />
    </div>
  );
}
