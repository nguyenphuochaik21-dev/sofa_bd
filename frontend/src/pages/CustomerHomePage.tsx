import { useEffect, useState } from 'react';
import { FloatingContactDock } from '../components/conversion/FloatingContactDock';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { HeroAtelier } from '../features/home/HeroAtelier';
import { TrustAndWorkflowSection } from '../features/home/TrustAndWorkflowSection';
import { MaterialExplorerSection } from '../features/materials/MaterialExplorerSection';
import { BeforeAfterSection } from '../features/portfolio/BeforeAfterSection';
import { PortfolioGallerySection } from '../features/portfolio/PortfolioGallerySection';
import { QuoteBookingSection } from '../features/quote/QuoteBookingSection';
import { ServicesShowcase } from '../features/services/ServicesShowcase';
import { useCatalogData } from '../hooks/useCatalogData';
import { AtelierShowcaseSection } from '../three/AtelierShowcaseSection';
import type {
  CustomizerSelection,
  MaterialItem,
  Model3dPreset,
  PortfolioProject,
  ServiceCategory,
  SwatchOption,
} from '../types/domain';

interface CustomerHomePageProps {
  render3dCanvas?: (props: {
    preset: Model3dPreset;
    material: MaterialItem;
    swatch: SwatchOption;
    stitchingContrast: boolean;
  }) => React.ReactNode;
}

export function CustomerHomePage({ render3dCanvas }: CustomerHomePageProps) {
  const { settings, services, materials, projects } = useCatalogData();

  const [activePreset, setActivePreset] = useState<Model3dPreset>('sofa');
  const [activeMaterialId, setActiveMaterialId] = useState<string>('');
  const [activeSwatch, setActiveSwatch] = useState<SwatchOption | null>(null);
  const [stitchingContrast, setStitchingContrast] = useState<boolean>(true);
  const [preselectedServiceId, setPreselectedServiceId] = useState<string>('');
  const [customizerSelection, setCustomizerSelection] = useState<CustomizerSelection | null>(null);

  const resolvedMaterial =
    materials.find((m) => m.id === activeMaterialId) ?? materials[0];

  const resolvedSwatch: SwatchOption =
    activeSwatch ??
    resolvedMaterial?.swatches_json?.[0] ?? {
      name_vi: resolvedMaterial?.color_name_vi ?? 'Nâu Da Bò Cognac',
      hex: resolvedMaterial?.color_hex ?? '#9E5A34',
      code: resolvedMaterial?.code ?? 'IT-COWHIDE-COGNAC',
    };

  useEffect(() => {
    if (materials[0] && !activeMaterialId) {
      setActiveMaterialId(materials[0].id);
      setActiveSwatch(materials[0].swatches_json?.[0] ?? null);
    }
  }, [materials, activeMaterialId]);

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectMaterial = (mat: MaterialItem, swatch?: SwatchOption) => {
    setActiveMaterialId(mat.id);
    setActiveSwatch(
      swatch ??
        mat.swatches_json?.[0] ?? {
          name_vi: mat.color_name_vi,
          hex: mat.color_hex,
          code: mat.code,
        }
    );
  };

  const handleLaunch3dWithMaterial = (mat: MaterialItem, swatch?: SwatchOption) => {
    handleSelectMaterial(mat, swatch);
    scrollToId('phong-thu-3d');
  };

  const handleInspectProjectIn3d = (project: PortfolioProject) => {
    const preset =
      project.model_3d_config?.preset ??
      project.service_category?.model_3d_preset ??
      'sofa';
    setActivePreset(preset);
    if (project.material_id) {
      const foundMat = materials.find((m) => m.id === project.material_id);
      if (foundMat) handleSelectMaterial(foundMat);
    }
    scrollToId('phong-thu-3d');
  };

  const handleSelectServiceForQuote = (svc: ServiceCategory) => {
    setPreselectedServiceId(svc.id);
    scrollToId('bao-gia');
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-atelier-bg text-atelier-ivory">
      <Navbar settings={settings} onOpen3dStudio={() => scrollToId('phong-thu-3d')} />

      <main>
        <HeroAtelier
          settings={settings}
          featuredMaterials={materials}
          onLaunch3dWithMaterial={(mat) => handleLaunch3dWithMaterial(mat)}
        />

        <TrustAndWorkflowSection settings={settings} />

        <ServicesShowcase
          services={services}
          onSelectServiceForQuote={handleSelectServiceForQuote}
          onOpen3dPreset={(preset) => {
            setActivePreset(preset === 'office_chair' ? 'executive_chair' : preset);
            scrollToId('phong-thu-3d');
          }}
        />

        <BeforeAfterSection
          projects={projects}
          onInspectIn3d={handleInspectProjectIn3d}
        />

        <MaterialExplorerSection
          materials={materials}
          onPreviewMaterialIn3d={(mat, sw) => handleLaunch3dWithMaterial(mat, sw)}
          onSelectMaterialForQuote={(mat, sw) => {
            setCustomizerSelection({
              preset: activePreset,
              presetLabelVi: 'Tư vấn theo mẫu chất liệu đã chọn',
              materialId: mat.id,
              materialCode: mat.code,
              materialNameVi: mat.name_vi,
              colorNameVi: sw.name_vi,
              colorHex: sw.hex,
              stitchingContrast,
            });
            scrollToId('bao-gia');
          }}
        />

        {resolvedMaterial && (
          <AtelierShowcaseSection
            materials={materials}
            activePreset={activePreset}
            activeMaterial={resolvedMaterial}
            activeSwatch={resolvedSwatch}
            stitchingContrast={stitchingContrast}
            onChangePreset={setActivePreset}
            onChangeMaterial={(mat) => handleSelectMaterial(mat)}
            onChangeSwatch={(sw) => setActiveSwatch(sw)}
            onToggleStitchingContrast={() => setStitchingContrast((prev) => !prev)}
            onApplySelectionToQuote={(selection) => {
              setCustomizerSelection(selection);
              scrollToId('bao-gia');
            }}
            canvasSlot={
              render3dCanvas
                ? render3dCanvas({
                    preset: activePreset,
                    material: resolvedMaterial,
                    swatch: resolvedSwatch,
                    stitchingContrast,
                  })
                : undefined
            }
          />
        )}

        <PortfolioGallerySection
          projects={projects}
          services={services}
          onInspectIn3d={handleInspectProjectIn3d}
        />

        <QuoteBookingSection
          settings={settings}
          services={services}
          materials={materials}
          preselectedServiceId={preselectedServiceId}
          customizerSelection={customizerSelection}
          onClearCustomizerSelection={() => setCustomizerSelection(null)}
        />
      </main>

      <Footer settings={settings} />
      <FloatingContactDock settings={settings} />
    </div>
  );
}
