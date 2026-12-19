import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../api/client";
import type { ClassSummary } from "../types";

interface SiteContextValue {
  settings: Record<string, string>;
  classes: ClassSummary[];
  loading: boolean;
  refresh: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue>({
  settings: {},
  classes: [],
  loading: true,
  refresh: async () => {},
});

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [classes, setClasses] = useState<ClassSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.get<{ settings: Record<string, string>; classes: ClassSummary[] }>(
        "/api/public/bootstrap"
      );
      setSettings(data.settings || {});
      setClasses(data.classes || []);
    } catch {
      // Keep graceful defaults if backend temporarily unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <SiteContext.Provider value={{ settings, classes, loading, refresh }}>
      {children}
    </SiteContext.Provider>
  );
};

export function useSite(): SiteContextValue {
  return useContext(SiteContext);
}
