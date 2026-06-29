import React from 'react';
import { navigationItems } from '../data/navigation';
import { WallThicknessWidget } from './interactive/WallThicknessWidget';
import { DraftAngleWidget } from './interactive/DraftAngleWidget';
import { RibDesignWidget } from './interactive/RibDesignWidget';
import { GussetDesignWidget } from './interactive/GussetDesignWidget';
import { FilletRadiiWidget } from './interactive/FilletRadiiWidget';
import { BossDesignWidget } from './interactive/BossDesignWidget';
import { PartingLineWidget } from './interactive/PartingLineWidget';
import { CoreDesignWidget } from './interactive/CoreDesignWidget';
import { HolesWidget } from './interactive/HolesWidget';
import { UndercutWidget } from './interactive/UndercutWidget';
import { LetteringWidget } from './interactive/LetteringWidget';
import { MachiningAllowanceWidget } from './interactive/MachiningAllowanceWidget';
import { EdgeDistanceWidget } from './interactive/EdgeDistanceWidget';
import { EjectorPinWidget } from './interactive/EjectorPinWidget';
import { ToleranceWidget } from './interactive/ToleranceWidget';
import { SurfaceFinishWidget } from './interactive/SurfaceFinishWidget';
import { ThreadsInsertsWidget } from './interactive/ThreadsInsertsWidget';
import { ShrinkageWidget } from './interactive/ShrinkageWidget';
import { CoolingDesignWidget } from './interactive/CoolingDesignWidget';
import { GateDesignWidget } from './interactive/GateDesignWidget';
import { ClampingForceWidget } from './interactive/ClampingForceWidget';
import { ThermalExpansionWidget } from './interactive/ThermalExpansionWidget';
import { ChvorinovRuleWidget } from './interactive/ChvorinovRuleWidget';
import { ThermalModulusWidget } from './interactive/ThermalModulusWidget';
import { CoolingTimeWidget } from './interactive/CoolingTimeWidget';
import { FillTimeWidget } from './interactive/FillTimeWidget';
import { ProjectedAreaWidget } from './interactive/ProjectedAreaWidget';
import { CastingYieldWidget } from './interactive/CastingYieldWidget';
import { VentingWidget } from './interactive/VentingWidget';
import { PorosityWidget } from './interactive/PorosityWidget';
import { WeightSavingWidget } from './interactive/WeightSavingWidget';
import { SectionModulusWidget } from './interactive/SectionModulusWidget';
import { MomentOfInertiaWidget } from './interactive/MomentOfInertiaWidget';
import { FlatnessRiskWidget } from './interactive/FlatnessRiskWidget';
import { WallIntersectionsWidget } from './interactive/WallIntersectionsWidget';
import { ReliefCoringWidget } from './interactive/ReliefCoringWidget';
import { DatumsWidget } from './interactive/DatumsWidget';
import { ReferenceStandardsWidget } from './interactive/ReferenceStandardsWidget';
import { MaterialsWidget } from './interactive/MaterialsWidget';
import { DefectsWidget } from './interactive/DefectsWidget';
import { PlaceholderWidget } from './interactive/PlaceholderWidget';

interface ModuleViewerProps {
  moduleId: string;
}

export function ModuleViewer({ moduleId }: ModuleViewerProps) {
  const navItem = navigationItems.find(item => item.id === moduleId);
  
  let number = '??';
  let title = 'Unknown Module';
  let description = navItem?.description || '';

  if (navItem) {
    const match = navItem.title.match(/^(\d+)\.\s+(.*)$/);
    if (match) {
      number = match[1];
      title = match[2];
    } else {
      title = navItem.title;
    }
  }

  const renderWidget = () => {
    switch (moduleId) {
      case 'draft-angle': return <DraftAngleWidget />;
      case 'ribs': return <RibDesignWidget />;
      case 'gussets': return <GussetDesignWidget />;
      case 'bosses': return <BossDesignWidget />;
      case 'fillets-radii': return <FilletRadiiWidget />;
      case 'wall-thickness': return <WallThicknessWidget />;
      case 'wall-intersections': return <WallIntersectionsWidget />;
      case 'relief-coring': return <ReliefCoringWidget />;
      case 'cores': return <CoreDesignWidget />;
      case 'holes': return <HolesWidget />;
      case 'parting-line': return <PartingLineWidget />;
      case 'undercuts': return <UndercutWidget />;
      case 'lettering': return <LetteringWidget />;
      case 'machining-allowance': return <MachiningAllowanceWidget />;
      case 'datums': return <DatumsWidget />;
      case 'edge-distance': return <EdgeDistanceWidget />;
      case 'ejector-pins': return <EjectorPinWidget />;
      case 'tolerances': return <ToleranceWidget />;
      case 'surface-finish': return <SurfaceFinishWidget />;
      case 'threads-inserts': return <ThreadsInsertsWidget />;
      case 'thermal-expansion': return <ThermalExpansionWidget />;
      case 'shrinkage': return <ShrinkageWidget />;
      case 'chvorinov': return <ChvorinovRuleWidget />;
      case 'thermal-modulus': return <ThermalModulusWidget />;
      case 'heat-transfer': return <CoolingDesignWidget />;
      case 'cooling-time': return <CoolingTimeWidget />;
      case 'gate-velocity': return <GateDesignWidget />;
      case 'fill-time': return <FillTimeWidget />;
      case 'projected-area': return <ProjectedAreaWidget />;
      case 'clamping-force': return <ClampingForceWidget />;
      case 'casting-yield': return <CastingYieldWidget />;
      case 'venting': return <VentingWidget />;
      case 'porosity': return <PorosityWidget />;
      case 'weight-saving': return <WeightSavingWidget />;
      case 'section-modulus': return <SectionModulusWidget />;
      case 'moment-inertia': return <MomentOfInertiaWidget />;
      case 'flatness-risk': return <FlatnessRiskWidget />;
      case 'materials': return <MaterialsWidget />;
      case 'defects': return <DefectsWidget />;
      case 'reference-standards': return <ReferenceStandardsWidget />;
      default: return <PlaceholderWidget title="Unknown Module" description="This module is not recognized or has not been implemented yet." />;
    }
  };

  return <ModuleLayout title={title} number={number} description={description} widget={renderWidget()} />;
}

// A layout wrapper to give existing widgets the updated UI structure
function ModuleLayout({ title, number, description, widget }: { title: string, number: string, description?: string, widget: React.ReactNode }) {
  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      <header className="mb-8 border-b border-[#2D3139] pb-6 flex flex-col items-start">
        <div className="w-full">
          {number !== '??' && (
            <div className="text-[11px] text-[#F27D26] font-mono tracking-widest uppercase mb-1">Module {number}</div>
          )}
          <h1 className="text-3xl font-light text-[#E0E0E0] tracking-tight mb-3">{title}</h1>
          {description && (
            <p className="text-[#8E9299] text-sm max-w-3xl leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </header>

      <section className="mb-10">
        {widget}
      </section>
    </div>
  );
}
