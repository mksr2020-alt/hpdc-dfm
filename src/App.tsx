import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ModuleViewer } from './components/ModuleViewer';
import { DefectDatabase } from './components/DefectDatabase';
import { MaterialDatabase } from './components/MaterialDatabase';
import { CostEstimator } from './components/CostEstimator';
import { navigationItems } from './data/navigation';
import { Search } from 'lucide-react';

export default function App() {
  const [activeModuleId, setActiveModuleId] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<typeof navigationItems>([]);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      const path = hash.split('?')[0];
      if (path) {
        // If it matches a navigation item or is dashboard
        if (path === 'dashboard' || navigationItems.some(i => i.id === path)) {
          setActiveModuleId(path);
        }
      }
    };
    
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const q = searchQuery.toLowerCase();
      const results = navigationItems.filter(item => 
        item.title.toLowerCase().includes(q) || 
        (item.description && item.description.toLowerCase().includes(q))
      );
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const activeModule = navigationItems.find(item => item.id === activeModuleId);

  const renderContent = () => {
    if (!activeModule) return <Dashboard setActiveModuleId={setActiveModuleId} />;
    
    switch (activeModule.type) {
      case 'dashboard':
        return <Dashboard setActiveModuleId={setActiveModuleId} />;
      case 'content':
        return <ModuleViewer moduleId={activeModule.id} />;
      case 'database':
        if (activeModule.id === 'defects') return <DefectDatabase />;
        if (activeModule.id === 'materials') return <MaterialDatabase />;
        return <ModuleViewer moduleId={activeModule.id} />; // Fallback
      case 'calculator':
        if (activeModule.id === 'cost-estimator') return <CostEstimator />;
        return <ModuleViewer moduleId={activeModule.id} />; // Fallback
      default:
        return <ModuleViewer moduleId={activeModule.id} />; // Fallback checklist etc
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0F1115] text-[#E0E0E0] font-sans overflow-hidden">
      {/* Top Navbar */}
      <header className="h-14 border-b border-[#2D3139] bg-[#16191E] flex items-center justify-between px-6 shrink-0 z-20">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-[#F27D26] flex items-center justify-center font-bold text-black text-xs">HP</div>
          <h1 className="text-lg font-semibold tracking-tight uppercase cursor-pointer" onClick={() => setActiveModuleId('dashboard')}>
            HPDC DFM
          </h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative hidden md:block z-50">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-3 h-3 text-gray-500" />
            </div>
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Rules, Materials, Defects..." 
              className="bg-[#1A1D23] border border-[#2D3139] text-xs rounded py-1.5 pl-9 pr-4 w-64 focus:outline-none focus:border-[#F27D26] text-[#E0E0E0]"
            />
            {searchResults.length > 0 && (
              <div className="absolute top-full mt-2 w-full bg-[#1A1D23] border border-[#2D3139] shadow-xl max-h-64 overflow-y-auto z-50">
                {searchResults.map(result => (
                  <div 
                    key={result.id}
                    className="p-3 border-b border-[#2D3139] hover:bg-[#2D3139] cursor-pointer"
                    onClick={() => {
                      setActiveModuleId(result.id);
                      setSearchQuery('');
                    }}
                  >
                    <div className="text-[10px] text-[#F27D26] uppercase tracking-widest font-bold mb-1">{result.category}</div>
                    <div className="text-xs text-[#E0E0E0] truncate">{result.title}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile Sidebar Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-[#0F1115]/80 z-40 lg:hidden backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <Sidebar 
          activeModuleId={activeModuleId} 
          setActiveModuleId={setActiveModuleId}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
        />

        <main className="flex-1 flex flex-col p-4 md:p-6 overflow-y-auto custom-scrollbar bg-[#0F1115]">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
