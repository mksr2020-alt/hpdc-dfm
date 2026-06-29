import React from 'react';
import { navigationItems } from '../data/navigation';
import * as Icons from 'lucide-react';

interface DashboardProps {
  setActiveModuleId: (id: string) => void;
}

export function Dashboard({ setActiveModuleId }: DashboardProps) {
  const quickLinks = navigationItems.filter(i => i.type !== 'dashboard');

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6">
      <header className="mb-8">
        <h1 className="text-3xl font-light text-[#E0E0E0] tracking-tight mb-2">Engineering Dashboard</h1>
      </header>

      <div className="text-[11px] text-[#F27D26] font-mono tracking-widest uppercase mb-4">Quick Access Modules</div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {quickLinks.map(item => {
          const IconComponent = Icons[item.icon as keyof typeof Icons] as React.ElementType;
          return (
            <button
              key={item.id}
              onClick={() => setActiveModuleId(item.id)}
              className="flex items-center gap-4 p-3 bg-[#16191E] border border-[#2D3139] hover:bg-[#1A1D23] hover:border-[#F27D26] transition-colors text-left group"
            >
              <div className="p-2 border border-[#2D3139] group-hover:border-[#F27D26] bg-[#0F1115] transition-colors">
                {IconComponent && <IconComponent className="w-4 h-4 text-[#8E9299] group-hover:text-[#F27D26]" />}
              </div>
              <div>
                <h4 className="font-medium text-[#E0E0E0] text-sm tracking-tight">{item.title}</h4>
                <p className="text-[10px] text-[#8E9299] mt-0.5 uppercase tracking-widest">{item.category}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
