import { NavItem } from '../types';

export const navigationItems: NavItem[] = [
  { id: 'dashboard', title: 'Dashboard', icon: 'LayoutDashboard', type: 'dashboard', category: 'General' },
  
  // Geometric Design
  { id: 'draft-angle', title: '01. Draft Angle Calculator', description: 'Calculates the minimum required draft angle on vertical walls to ensure smooth ejection from the die cavity, preventing drag marks and tool wear.', icon: 'TriangleRight', type: 'content', category: 'Geometric Design' },
  { id: 'ribs', title: '02. Rib Design Calculator', description: 'Optimizes rib thickness, height, and spacing to improve structural stiffness without causing sink marks or excessive thermal mass.', icon: 'AlignVerticalSpaceAround', type: 'content', category: 'Geometric Design' },
  { id: 'gussets', title: '03. Gusset Design Calculator', description: 'Analyzes gusset dimensions to provide structural reinforcement to tall walls and bosses while maintaining uniform cooling.', icon: 'Triangle', type: 'content', category: 'Geometric Design' },
  { id: 'bosses', title: '04. Boss Design Calculator', description: 'Evaluates boss outer diameter, hole size, and root radius to prevent sink marks and ensure proper fastener engagement.', icon: 'Cylinder', type: 'content', category: 'Geometric Design' },
  { id: 'fillets-radii', title: '05. Radius & Fillet Calculator', description: 'Determines optimal inner and outer radii at corners to reduce stress concentrations and improve metal flow during injection.', icon: 'Circle', type: 'content', category: 'Geometric Design' },
  { id: 'wall-thickness', title: '06. Wall Thickness Analysis', description: 'Checks for optimal nominal wall thickness to balance structural integrity with fast cooling times and minimal porosity.', icon: 'Ruler', type: 'content', category: 'Geometric Design' },
  { id: 'wall-intersections', title: '07. Wall Intersections', description: 'Evaluates T, Y, and cross junctions for mass accumulation to minimize localized heavy sections that lead to shrinkage defects.', icon: 'Crosshair', type: 'content', category: 'Geometric Design' },
  { id: 'relief-coring', title: '08. Relief Coring', description: 'Designs core-outs in thick sections to reduce thermal mass, ensuring uniform wall thickness and reducing material usage.', icon: 'MinusSquare', type: 'content', category: 'Geometric Design' },
  { id: 'cores', title: '09. Core Design Calculator', description: 'Evaluates core pin aspect ratios to prevent bending or deflection under high injection pressures.', icon: 'Cylinder', type: 'content', category: 'Geometric Design' },
  { id: 'holes', title: '10. Hole Design Calculator', description: 'Analyzes hole spacing and proximity to edges to prevent cracking and ensure structural stability around cast-in holes.', icon: 'CircleDot', type: 'content', category: 'Geometric Design' },
  { id: 'parting-line', title: '11. Parting Line Risk', description: 'Assesses part geometry to locate the optimal parting line, minimizing flash, cosmetic defects, and complex die construction.', icon: 'SplitSquareHorizontal', type: 'content', category: 'Geometric Design' },
  { id: 'undercuts', title: '12. Undercuts & Sliders', description: 'Identifies geometric undercuts that require side-actions or sliders, which increase tooling cost and complexity.', icon: 'MoveHorizontal', type: 'content', category: 'Geometric Design' },
  { id: 'lettering', title: '13. Lettering & Logos', description: 'Provides guidelines for raised vs. depressed lettering, minimum stroke widths, and draft requirements for clean text casting.', icon: 'Type', type: 'content', category: 'Geometric Design' },
  { id: 'machining-allowance', title: '14. Machining Allowance', description: 'Calculates the necessary extra material to be left on surfaces requiring secondary machining operations for tight tolerances.', icon: 'Scissors', type: 'content', category: 'Geometric Design' },
  { id: 'datums', title: '15. Datums & Locating Features', description: 'Establishes primary, secondary, and tertiary datums for stable fixturing during CNC machining and accurate dimensional inspection.', icon: 'Target', type: 'content', category: 'Geometric Design' },
  { id: 'edge-distance', title: '16. Minimum Edge Distance', description: 'Determines the minimum distance from features to the part edge to prevent breakouts or thin conditions.', icon: 'Ruler', type: 'content', category: 'Geometric Design' },
  { id: 'ejector-pins', title: '17. Ejector Pin Design', description: 'Optimizes ejector pin size and placement to prevent part distortion and visible witness marks on cosmetic surfaces.', icon: 'ArrowUpToLine', type: 'content', category: 'Geometric Design' },
  { id: 'tolerances', title: '18. Dimensional Tolerances', description: 'Estimates achievable tolerances based on standards (e.g., NADCA, ISO) taking into account thermal shrinkage and process variation.', icon: 'Target', type: 'content', category: 'Geometric Design' },
  { id: 'surface-finish', title: '19. Surface Finish & Texture', description: 'Relates standard surface finishes (VDI/SPI) to additional draft angle requirements to prevent drag marks during part ejection.', icon: 'Sparkles', type: 'content', category: 'Geometric Design' },
  { id: 'threads-inserts', title: '20. Threads & Inserts', description: 'Guides the design of threaded features, comparing direct tapping versus cast-in or press-in inserts for optimal strength.', icon: 'Settings', type: 'content', category: 'Geometric Design' },

  // Thermal & Solidification
  { id: 'thermal-expansion', title: '21. Thermal Expansion', icon: 'Thermometer', type: 'content', category: 'Thermal & Solidification' },
  { id: 'shrinkage', title: '22. Shrinkage Calculator', icon: 'Maximize2', type: 'content', category: 'Thermal & Solidification' },
  { id: 'chvorinov', title: '23. Chvorinov Rule', icon: 'Timer', type: 'content', category: 'Thermal & Solidification' },
  { id: 'thermal-modulus', title: '24. Thermal Modulus', icon: 'Layers', type: 'content', category: 'Thermal & Solidification' },
  { id: 'heat-transfer', title: '25. Heat Transfer', icon: 'Flame', type: 'content', category: 'Thermal & Solidification' },
  { id: 'cooling-time', title: '26. Cooling Time', icon: 'ThermometerSnowflake', type: 'content', category: 'Thermal & Solidification' },

  // Process & Tooling
  { id: 'gate-velocity', title: '27. Gate Velocity', icon: 'ArrowRightToLine', type: 'content', category: 'Process & Tooling' },
  { id: 'fill-time', title: '28. Fill Time', icon: 'Hourglass', type: 'content', category: 'Process & Tooling' },
  { id: 'projected-area', title: '29. Projected Area', icon: 'Maximize', type: 'content', category: 'Process & Tooling' },
  { id: 'clamping-force', title: '30. Clamping Force', icon: 'Hammer', type: 'content', category: 'Process & Tooling' },
  { id: 'casting-yield', title: '31. Casting Yield', icon: 'Percent', type: 'content', category: 'Process & Tooling' },
  { id: 'venting', title: '32. Venting & Overflows', icon: 'Wind', type: 'content', category: 'Process & Tooling' },

  // Structural & Quality
  { id: 'porosity', title: '33. Porosity Prediction', icon: 'Droplets', type: 'content', category: 'Structural & Quality' },
  { id: 'weight-saving', title: '34. Weight Saving', icon: 'Scale', type: 'content', category: 'Structural & Quality' },
  { id: 'section-modulus', title: '35. Section Modulus', icon: 'Hexagon', type: 'content', category: 'Structural & Quality' },
  { id: 'moment-inertia', title: '36. Moment of Inertia', icon: 'RotateCw', type: 'content', category: 'Structural & Quality' },
  { id: 'flatness-risk', title: '37. Flatness Risk', icon: 'Square', type: 'content', category: 'Structural & Quality' },

  // Cost & Scoring
  // Databases & Tools
  { id: 'materials', title: 'Material Database', icon: 'Database', type: 'database', category: 'Resources' },
  { id: 'defects', title: 'Defect Database', icon: 'Bug', type: 'database', category: 'Resources' },
  { id: 'reference-standards', title: 'Reference Standards', icon: 'BookOpen', type: 'content', category: 'Resources', description: 'Comprehensive guide to die casting standards (NADCA, ISO, ASTM) and design best practices.' }
];
