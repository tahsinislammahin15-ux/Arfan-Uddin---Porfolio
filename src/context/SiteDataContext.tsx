import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { fallbackSiteData } from '../data/fallbackData';
import { fetchSiteData, isSupabaseConfigured } from '../lib/supabase';
import type { DataSourceMode, PortfolioProject, SiteData } from '../types/cms';

interface SiteDataContextValue {
  data: SiteData;
  isLoading: boolean;
  dataSource: DataSourceMode;
  isSupabaseReady: boolean;
  refreshData: () => Promise<void>;
  updateDataLocally: (updater: (prev: SiteData) => SiteData) => void;
  getProjectBySlug: (slug: string | undefined) => PortfolioProject | undefined;
}

const SiteDataContext = createContext<SiteDataContextValue | undefined>(undefined);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>(fallbackSiteData);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [dataSource, setDataSource] = useState<DataSourceMode>('fallback');

  const refreshData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setData((prev) => prev || fallbackSiteData);
      setDataSource('fallback');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const result = await fetchSiteData();
    setData(result.data);
    setDataSource(result.source);
    setIsLoading(false);
  }, []);

  const updateDataLocally = useCallback((updater: (prev: SiteData) => SiteData) => {
    setData((prev) => updater(prev));
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const getProjectBySlug = useCallback(
    (slug: string | undefined) => {
      if (!slug) return undefined;
      return data.projects.find((project) => project.slug === slug || project.id === slug);
    },
    [data.projects]
  );

  return (
    <SiteDataContext.Provider
      value={{
        data,
        isLoading,
        dataSource,
        isSupabaseReady: isSupabaseConfigured,
        refreshData,
        updateDataLocally,
        getProjectBySlug,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  const context = useContext(SiteDataContext);
  if (!context) {
    throw new Error('useSiteData must be used within a SiteDataProvider');
  }
  return context;
}
