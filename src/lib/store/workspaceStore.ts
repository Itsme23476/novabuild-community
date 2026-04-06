import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Message } from '../../types';
import { supabase } from '../supabase';

export interface ProjectSession {
  id: string;
  name: string;
  messages: Message[];
  files: Record<string, string>;
  updatedAt: number;
}

interface WorkspaceStore {
  projects: Record<string, ProjectSession>;
  currentProjectId: string | null;

  // Actions
  createProject: (id?: string) => string;
  loadProject: (id: string) => void;
  deleteProject: (id: string) => void;
  updateCurrentProject: (data: Partial<Omit<ProjectSession, 'id'>>) => void;
  clearAll: () => void;
  seedProjects: (projects: Record<string, ProjectSession>) => void;
}

async function persistProjectToSupabase(userId: string, project: ProjectSession) {
  // Upsert project row
  await supabase.from('projects').upsert({
    id: project.id,
    user_id: userId,
    name: project.name,
    updated_at: new Date(project.updatedAt).toISOString(),
  });

  // Upsert file snapshots
  if (Object.keys(project.files).length > 0) {
    const fileRows = Object.entries(project.files).map(([path, content]) => ({
      project_id: project.id,
      file_path: path,
      content,
      updated_at: new Date().toISOString(),
    }));
    await supabase.from('project_files').upsert(fileRows, { onConflict: 'project_id,file_path' });
  }
}

async function persistMessageToSupabase(userId: string, projectId: string, message: Message) {
  await supabase.from('messages').upsert({
    id: message.id,
    project_id: projectId,
    user_id: userId,
    role: message.role,
    content: message.content,
    files: message.files ?? null,
    created_at: new Date(message.timestamp).toISOString(),
  });
}

function getCurrentUserId(): string | null {
  // Dynamically import to avoid circular deps
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { useAuthStore } = require('./authStore');
    return useAuthStore.getState().user?.id ?? null;
  } catch {
    return null;
  }
}

export const useWorkspaceStore = create<WorkspaceStore>()(
  persist(
    (set) => ({
      projects: {},
      currentProjectId: null,

      seedProjects: (projects) => {
        const firstId = Object.keys(projects)[0] ?? null;
        set({ projects, currentProjectId: firstId });
      },

      createProject: (id) => {
        const newId = id || crypto.randomUUID();
        const newProject: ProjectSession = {
          id: newId,
          name: 'Untitled Project',
          messages: [],
          files: {},
          updatedAt: Date.now(),
        };
        set((state) => ({
          projects: { ...state.projects, [newId]: newProject },
          currentProjectId: newId,
        }));

        // Persist to Supabase
        const userId = getCurrentUserId();
        if (userId) persistProjectToSupabase(userId, newProject);

        return newId;
      },

      loadProject: (id) => {
        set({ currentProjectId: id });
      },

      deleteProject: (id) => {
        set((state) => {
          const newProjects = { ...state.projects };
          delete newProjects[id];
          let nextCurrent = state.currentProjectId;
          if (state.currentProjectId === id) {
            const remainingIds = Object.keys(newProjects);
            nextCurrent = remainingIds.length > 0 ? remainingIds[0] : null;
          }
          return { projects: newProjects, currentProjectId: nextCurrent };
        });

        // Delete from Supabase
        supabase.from('projects').delete().eq('id', id);
      },

      updateCurrentProject: (data) => {
        set((state) => {
          const id = state.currentProjectId;
          if (!id || !state.projects[id]) return state;

          const titleContent = data.messages?.find((m) => m.role === 'user')?.content;
          const generatedName = titleContent
            ? titleContent.slice(0, 30).trim() + (titleContent.length > 30 ? '...' : '')
            : state.projects[id].name;

          const updated: ProjectSession = {
            ...state.projects[id],
            ...data,
            name: state.projects[id].name === 'Untitled Project' && titleContent
              ? generatedName
              : data.name || state.projects[id].name,
            updatedAt: Date.now(),
          };

          // Persist to Supabase
          const userId = getCurrentUserId();
          if (userId) {
            persistProjectToSupabase(userId, updated);

            // Persist new messages
            if (data.messages) {
              const existingIds = new Set(state.projects[id].messages.map((m) => m.id));
              const newMessages = data.messages.filter((m) => !existingIds.has(m.id));
              newMessages.forEach((m) => persistMessageToSupabase(userId, id, m));
            }
          }

          return {
            projects: { ...state.projects, [id]: updated },
          };
        });
      },

      clearAll: () => {
        set({ projects: {}, currentProjectId: null });
      },
    }),
    { name: 'novabuild-workspace' }
  )
);
