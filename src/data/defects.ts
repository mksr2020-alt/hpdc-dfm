import { Defect } from '../types';

export const defects: Defect[] = [
  {
    id: 'cold-shut',
    name: 'Cold Shut (Cold Lap)',
    cause: 'Two metal streams meet but fail to fuse completely due to low temperature or low velocity.',
    mechanism: 'Premature solidification of the flow front before complete filling and merging.',
    solutions: ['Increase metal temperature', 'Increase die temperature', 'Increase plunger velocity', 'Improve venting'],
    designPrevention: 'Avoid long, thin wall sections. Ensure uniform wall transitions. Add ribs to assist flow.',
    processPrevention: 'Optimize gate velocity and die temperature control. Ensure adequate overflows at the end of fill.'
  },
  {
    id: 'shrinkage-porosity',
    name: 'Shrinkage Porosity',
    cause: 'Volumetric contraction of aluminum during solidification without adequate feed metal.',
    mechanism: 'Isolated pools of liquid metal solidify last. As they shrink, voids are formed because feed paths are frozen.',
    solutions: ['Reduce wall thickness in massive areas', 'Improve cooling in hot spots', 'Increase intensification pressure'],
    designPrevention: 'Maintain uniform wall thickness. Core out heavy bosses. Use radii to avoid sharp thermal gradients.',
    processPrevention: 'Optimize intensification pressure timing. Improve local cooling channel design.'
  },
  {
    id: 'gas-porosity',
    name: 'Gas Porosity',
    cause: 'Entrapment of air, die lube, or gases within the turbulent metal flow.',
    mechanism: 'High-velocity metal flow creates turbulence, folding air into the melt which cannot escape before solidification.',
    solutions: ['Reduce gate velocity', 'Improve venting', 'Apply vacuum system', 'Reduce die spray'],
    designPrevention: 'Design for directional filling. Avoid sharp corners that create turbulence.',
    processPrevention: 'Implement high-vacuum technology. Optimize shot profile to push air towards vents.'
  },
  {
    id: 'die-soldering',
    name: 'Die Soldering',
    cause: 'Chemical reaction and diffusion between molten aluminum and H13 steel die.',
    mechanism: 'Occurs at high metal velocity and high temperature points (gate area, core pins) breaking down the protective die lube barrier.',
    solutions: ['Improve die cooling', 'Increase draft angles', 'Apply specialized coatings (PVD) to cores', 'Adjust gate direction'],
    designPrevention: 'Avoid direct metal impingement on cores. Ensure adequate draft angles (minimum 1.5 deg for internal cores).',
    processPrevention: 'Optimize die spray application. Control die surface temperature below 350°C.'
  }
];
