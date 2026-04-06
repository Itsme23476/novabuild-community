import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AIProvider } from '../../types';
import { DEFAULT_MODELS } from '../../types';

interface SettingsStore {
  apiKey: string;
  provider: AIProvider;
  model: string;
  showSettings: boolean;
  setApiKey: (key: string) => void;
  setProvider: (provider: AIProvider) => void;
  setModel: (model: string) => void;
  setShowSettings: (show: boolean) => void;
  isConfigured: () => boolean;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      apiKey: '',
      provider: 'openai',
      model: DEFAULT_MODELS.openai,
      showSettings: false,
      setApiKey: (apiKey) => set({ apiKey }),
      setProvider: (provider) =>
        set({ provider, model: DEFAULT_MODELS[provider] }),
      setModel: (model) => set({ model }),
      setShowSettings: (showSettings) => set({ showSettings }),
      isConfigured: () => get().apiKey.length > 0,
    }),
    {
      name: 'novabuild-settings',
    }
  )
);
