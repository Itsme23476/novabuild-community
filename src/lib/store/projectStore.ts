import { create } from 'zustand';
import { useWorkspaceStore } from './workspaceStore';

interface ProjectStore {
  files: Record<string, string>;
  projectName: string;
  activeFile: string | null;
  setProjectName: (name: string) => void;
  setActiveFile: (path: string | null) => void;
  updateFile: (path: string, content: string) => void;
  updateFiles: (files: Record<string, string>) => void;
  deleteFile: (path: string) => void;
  resetFiles: () => void;
  getFileList: () => string[];
  setFiles: (files: Record<string, string>) => void;
}

const DEFAULT_FILES: Record<string, string> = {};

export const useProjectStore = create<ProjectStore>()((set, get) => ({
  files: { ...DEFAULT_FILES },
  projectName: 'Untitled Project',
  activeFile: null,
  setProjectName: (projectName) => set({ projectName }),
  setActiveFile: (activeFile) => set({ activeFile }),
  updateFile: (path, content) => {
    set((state) => {
      const files = { ...state.files, [path]: content };
      useWorkspaceStore.getState().updateCurrentProject({ files });
      return { files };
    });
  },
  updateFiles: (newFiles) => {
    set((state) => {
      const files = { ...state.files, ...newFiles };
      useWorkspaceStore.getState().updateCurrentProject({ files });
      return { files };
    });
  },
  deleteFile: (path) => {
    set((state) => {
      const files = { ...state.files };
      delete files[path];
      useWorkspaceStore.getState().updateCurrentProject({ files });
      return { files };
    });
  },
  resetFiles: () => set({ files: { ...DEFAULT_FILES }, projectName: 'Untitled Project' }),
  getFileList: () => Object.keys(get().files).sort(),
  setFiles: (files) => set({ files }),
}));
