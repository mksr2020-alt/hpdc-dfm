import React from 'react';
import { navigationItems } from '../data/navigation';
import * as Icons from 'lucide-react';

interface SidebarProps {
  activeModuleId: string;
  setActiveModuleId: (id: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export function Sidebar({ activeModuleId, setActiveModuleId, isOpen, setIsOpen }: SidebarProps) {
  const categories = Array.from(new Set(navigationItems.map(item => item.category)));

  return (
    <aside className={`fixed inset-y-0 left-0 z-50 w-60 bg-[#16191E] border-r border-[#2D3139] transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto ${isOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col shrink-0 overflow-y-auto custom-scrollbar`}>
      <button onClick={() => setIsOpen(false)} className="lg:hidden absolute top-4 right-4 text-[#8E9299] hover:text-[#E0E0E0] z-10">
        <Icons.X className="w-5 h-5" />
      </button>

      <div className="flex-1 p-4 flex flex-col">
        {categories.map(category => (
          <div key={category} className="mb-6">
            <div className="text-[10px] text-[#8E9299] uppercase tracking-widest mb-4">
              {category}
            </div>
            <ul className="space-y-1 text-xs font-medium">
              {navigationItems.filter(item => item.category === category).map(item => {
                const IconComponent = Icons[item.icon as keyof typeof Icons] as React.ElementType;
                const isActive = activeModuleId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => {
                        setActiveModuleId(item.id);
                        if (window.innerWidth < 1024) setIsOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 transition-colors ${
                        isActive 
                          ? 'bg-[#F27D26] text-black' 
                          : 'text-[#8E9299] hover:bg-[#1A1D23] hover:text-[#E0E0E0]'
                      }`}
                    >
                      {IconComponent && <IconComponent className={`w-4 h-4 ${isActive ? 'text-black' : 'text-[#8E9299]'}`} />}
                      <span className="truncate">{item.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        
        <div className="mt-auto p-4 border border-dashed border-[#2D3139] rounded bg-[#1A1D23]">
          <div className="text-[10px] text-[#F27D26] mb-1 tracking-widest uppercase">PROJECT STATUS</div>
          <div className="text-sm font-bold">EV_STATOR_H02</div>
          <div className="text-[10px] text-gray-500 mt-2 font-mono">EN AC-46000 | 4.2kg</div>
        </div>
      </div>
    </aside>
  );
}
