import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface BackendState {
  supabaseUrl: string | null;
  supabaseAnonKey: string | null;
  projectId: string | null;
  orgId: string | null;
  isConnected: boolean;
  setConnection: (url: string, anonKey: string, projectId: string) => void;
  disconnect: () => void;
}

export const useBackendStore = create<BackendState>()(
  persist(
    (set) => ({
      supabaseUrl: null,
      supabaseAnonKey: null,
      projectId: null,
      orgId: null,
      isConnected: false,
      setConnection: (url, anonKey, projectId) =>
        set({
          supabaseUrl: url,
          supabaseAnonKey: anonKey,
          projectId,
          isConnected: true,
        }),
      disconnect: () =>
        set({
          supabaseUrl: null,
          supabaseAnonKey: null,
          projectId: null,
          orgId: null,
          isConnected: false,
        }),
    }),
    {
      name: 'novabuild-backend-storage',
    }
  )
);
