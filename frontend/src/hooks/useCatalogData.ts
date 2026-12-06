import { useCallback, useEffect, useState } from 'react';
import {
  FALLBACK_MATERIALS,
  FALLBACK_PROJECTS,
  FALLBACK_SERVICES,
  FALLBACK_SITE_SETTINGS,
} from '../data/fallbackCatalog';
import { publicApi } from '../services/apiClient';
import type {
  MaterialItem,
  PortfolioProject,
  ServiceCategory,
  SiteSettings,
} from '../types/domain';

export function useCatalogData() {
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SITE_SETTINGS);
  const [services, setServices] = useState<ServiceCategory[]>(FALLBACK_SERVICES);
  const [materials, setMaterials] = useState<MaterialItem[]>(FALLBACK_MATERIALS);
  const [projects, setProjects] = useState<PortfolioProject[]>(FALLBACK_PROJECTS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(false);

  const reloadCatalog = useCallback(async () => {
    setIsLoading(true);
    try {
      const bundle = await publicApi.getCatalog();
      if (bundle.settings) setSettings(bundle.settings);
      if (bundle.services && bundle.services.length > 0) setServices(bundle.services);
      if (bundle.materials && bundle.materials.length > 0) setMaterials(bundle.materials);
      if (bundle.projects && bundle.projects.length > 0) setProjects(bundle.projects);
      setIsLiveConnected(true);
    } catch {
      // Keeps fallback craftsmanship catalog seamlessly if API is temporarily offline
      setIsLiveConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadCatalog();
  }, [reloadCatalog]);

  return {
    settings,
    services,
    materials,
    projects,
    isLoading,
    isLiveConnected,
    reloadCatalog,
  };
}
