export type ModuleType = 'content' | 'database' | 'calculator' | 'checklist' | 'dashboard';

export interface NavItem {
  id: string;
  title: string;
  description?: string;
  icon: string;
  type: ModuleType;
  category: string;
}

export interface Defect {
  id: string;
  name: string;
  cause: string;
  mechanism: string;
  solutions: string[];
  designPrevention: string;
  processPrevention: string;
}

export interface Material {
  id: string;
  name: string;
  alloy: string;
  description: string;
  properties: {
    yieldStrength: string;
    tensileStrength: string;
    elongation: string;
    thermalConductivity: string;
  };
  composition: Record<string, string>;
}

export interface ChecklistItem {
  id: string;
  category: string;
  question: string;
  status: 'pass' | 'warning' | 'fail' | 'untested';
  notes: string;
}
