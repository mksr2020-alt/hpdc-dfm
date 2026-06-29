import { Material } from '../types';

export const materials: Material[] = [
  {
    id: 'en-ac-46000',
    name: 'EN AC-46000 (A380)',
    alloy: 'AlSi9Cu3(Fe)',
    description: 'Standard automotive HPDC alloy. Good castability, high strength, excellent machinability. Prone to corrosion if not treated. Widely used for engine blocks and transmission cases.',
    properties: {
      yieldStrength: '140 - 240 MPa',
      tensileStrength: '240 - 310 MPa',
      elongation: '1 - 3 %',
      thermalConductivity: '110 - 120 W/mK'
    },
    composition: { Si: '8.0-11.0', Cu: '2.0-4.0', Fe: '0.6-1.1', Mn: '0.55 max', Mg: '0.05-0.55', Zn: '1.2 max' }
  },
  {
    id: 'en-ac-43500',
    name: 'EN AC-43500',
    alloy: 'AlSi10MnMg',
    description: 'Primary structural alloy. Excellent ductility, high energy absorption, highly weldable and suitable for heat treatment.',
    properties: {
      yieldStrength: '120 - 150 MPa',
      tensileStrength: '250 - 290 MPa',
      elongation: '7 - 12 %',
      thermalConductivity: '140 - 160 W/mK'
    },
    composition: { Si: '9.5-11.5', Mn: '0.5-0.8', Mg: '0.1-0.5', Fe: '0.15 max', Cu: '0.03 max' }
  },
  {
    id: 'silafont-36',
    name: 'Silafont-36',
    alloy: 'AlSi9MgMn',
    description: 'High-performance structural alloy often used for crash-relevant components. Excellent castability and very high ductility after heat treatment.',
    properties: {
      yieldStrength: '120 - 160 MPa',
      tensileStrength: '270 - 320 MPa',
      elongation: '10 - 15 %',
      thermalConductivity: '150 W/mK'
    },
    composition: { Si: '9.5-11.5', Mn: '0.5-0.8', Mg: '0.1-0.5', Fe: '0.15 max', Sr: '0.01-0.02' }
  },
  {
    id: 'a360',
    name: 'A360',
    alloy: 'AlSi10Mg',
    description: 'Excellent pressure tightness and fluidity. High corrosion resistance and strength at elevated temperatures.',
    properties: {
      yieldStrength: '170 MPa',
      tensileStrength: '317 MPa',
      elongation: '3 - 5 %',
      thermalConductivity: '113 W/mK'
    },
    composition: { Si: '9.0-10.0', Mg: '0.4-0.6', Fe: '1.3 max', Cu: '0.6 max', Ni: '0.5 max', Zn: '0.5 max' }
  },
  {
    id: 'a413',
    name: 'A413',
    alloy: 'AlSi12',
    description: 'Excellent castability and resistance to hot cracking. Ideal for intricate parts with thin walls.',
    properties: {
      yieldStrength: '130 MPa',
      tensileStrength: '290 MPa',
      elongation: '2 - 3 %',
      thermalConductivity: '121 W/mK'
    },
    composition: { Si: '11.0-13.0', Fe: '1.3 max', Cu: '1.0 max', Mn: '0.35 max', Mg: '0.1 max', Zn: '0.5 max' }
  },
  {
    id: 'a390',
    name: 'A390',
    alloy: 'AlSi17Cu4Mg',
    description: 'Hypereutectic alloy with outstanding wear resistance and high strength. Very poor machinability due to primary silicon.',
    properties: {
      yieldStrength: '250 MPa',
      tensileStrength: '280 MPa',
      elongation: '< 1 %',
      thermalConductivity: '134 W/mK'
    },
    composition: { Si: '16.0-18.0', Cu: '4.0-5.0', Mg: '0.45-0.65', Fe: '1.3 max', Mn: '0.1 max', Zn: '0.1 max' }
  },
  {
    id: 'az91d',
    name: 'AZ91D',
    alloy: 'MgAl9Zn1',
    description: 'The most common magnesium die casting alloy. Excellent strength-to-weight ratio, very good castability, and good corrosion resistance.',
    properties: {
      yieldStrength: '150 - 160 MPa',
      tensileStrength: '230 - 240 MPa',
      elongation: '3 - 5 %',
      thermalConductivity: '72 W/mK'
    },
    composition: { Al: '8.3-9.7', Zn: '0.35-1.0', Mn: '0.15 min', Si: '0.1 max', Cu: '0.03 max', Fe: '0.005 max' }
  },
  {
    id: 'am60b',
    name: 'AM60B',
    alloy: 'MgAl6Mn',
    description: 'Magnesium alloy used when excellent ductility and energy absorbing properties are required (e.g., steering wheels, seat frames).',
    properties: {
      yieldStrength: '130 - 140 MPa',
      tensileStrength: '220 - 230 MPa',
      elongation: '8 - 12 %',
      thermalConductivity: '61 W/mK'
    },
    composition: { Al: '5.5-6.5', Mn: '0.25 min', Zn: '0.22 max', Si: '0.1 max', Cu: '0.01 max', Fe: '0.005 max' }
  },
  {
    id: 'as41b',
    name: 'AS41B',
    alloy: 'MgAl4Si1',
    description: 'Magnesium alloy with improved creep resistance at elevated temperatures compared to AZ91D. Often used in powertrain applications.',
    properties: {
      yieldStrength: '140 MPa',
      tensileStrength: '210 MPa',
      elongation: '4 - 6 %',
      thermalConductivity: '68 W/mK'
    },
    composition: { Al: '3.5-5.0', Si: '0.5-1.5', Mn: '0.35 min', Zn: '0.12 max', Cu: '0.02 max' }
  },
  {
    id: 'zamak-3',
    name: 'Zamak 3',
    alloy: 'ZnAl4',
    description: 'The most widely used zinc die casting alloy. Excellent balance of desirable physical and mechanical properties, castability, and long-term dimensional stability.',
    properties: {
      yieldStrength: '221 MPa',
      tensileStrength: '283 MPa',
      elongation: '10 %',
      thermalConductivity: '113 W/mK'
    },
    composition: { Al: '3.5-4.3', Mg: '0.02-0.05', Cu: '0.25 max', Fe: '0.1 max', Pb: '0.005 max' }
  },
  {
    id: 'zamak-5',
    name: 'Zamak 5',
    alloy: 'ZnAl4Cu1',
    description: 'Similar to Zamak 3 but with 1% copper added. This increases strength and hardness, but reduces ductility.',
    properties: {
      yieldStrength: '270 MPa',
      tensileStrength: '328 MPa',
      elongation: '7 %',
      thermalConductivity: '109 W/mK'
    },
    composition: { Al: '3.5-4.3', Cu: '0.75-1.25', Mg: '0.03-0.08', Fe: '0.1 max', Pb: '0.005 max' }
  },
  {
    id: 'za-8',
    name: 'ZA-8',
    alloy: 'ZnAl8Cu1',
    description: 'A zinc-aluminum alloy with significantly higher strength and creep resistance than Zamak alloys. Can be hot-chamber die cast.',
    properties: {
      yieldStrength: '290 MPa',
      tensileStrength: '374 MPa',
      elongation: '6 - 10 %',
      thermalConductivity: '115 W/mK'
    },
    composition: { Al: '8.0-8.8', Cu: '0.8-1.3', Mg: '0.01-0.03', Fe: '0.075 max', Pb: '0.006 max' }
  }
];
