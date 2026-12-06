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
      const [st, sv, mt, pj] = await Promise.all([
        publicApi.getSettings(),
        publicApi.getServices(),
        publicApi.getMaterials(),
        publicApi.getProjects(),
      ]);
      if (st) setSettings(st);
      if (sv && sv.length > 0) setServices(sv);
      if (mt && mt.length > 0) setMaterials(mt);
      if (pj && pj.length > 0) setProjects(pj);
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
