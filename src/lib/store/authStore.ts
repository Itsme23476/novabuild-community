import { create } from 'zustand';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../supabase';
import { useSettingsStore } from './settingsStore';
import { useWorkspaceStore } from './workspaceStore';

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isInitialized: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  initialize: () => Promise<void>;
}

async function fetchAndSetApiKey() {
  const { data, error } = await supabase
    .from('platform_config')
    .select('key, value')
    .in('key', ['ai_api_key', 'ai_provider', 'ai_model']);

  if (error || !data) return;

  const cfg: Record<string, string> = {};
  data.forEach((row) => { cfg[row.key] = row.value; });

  const apiKey = cfg['ai_api_key'];
  const provider = cfg['ai_provider'] as import('../../types').AIProvider | undefined;
  const model = cfg['ai_model'];

  if (apiKey && apiKey !== 'PLACEHOLDER_REPLACE_ME') {
    useSettingsStore.getState().setApiKey(apiKey);
  }
  if (provider) {
    useSettingsStore.getState().setProvider(provider);
  }
  if (model) {
    useSettingsStore.getState().setModel(model);
  }
}

async function loadUserProjects(userId: string) {
  const { data: projects } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (!projects || projects.length === 0) return;

  const workspaceState = useWorkspaceStore.getState();
  const projectSessions: Record<string, Parameters<typeof workspaceState.seedProjects>[0][string]> = {};

  for (const p of projects) {
    const { data: messages } = await supabase
      .from('messages')
      .select('*')
      .eq('project_id', p.id)
      .order('created_at', { ascending: true });

    const { data: files } = await supabase
      .from('project_files')
      .select('file_path, content')
      .eq('project_id', p.id);

    const fileMap: Record<string, string> = {};
    (files || []).forEach((f) => { fileMap[f.file_path] = f.content; });

    projectSessions[p.id] = {
      id: p.id,
      name: p.name,
      messages: (messages || []).map((m) => ({
        id: m.id,
        role: m.role as 'user' | 'assistant',
        content: m.content,
        timestamp: new Date(m.created_at).getTime(),
        files: m.files as never,
      })),
      files: fileMap,
      updatedAt: new Date(p.updated_at).getTime(),
    };
  }

  workspaceState.seedProjects(projectSessions);
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  session: null,
  isLoading: false,
  isInitialized: false,

  initialize: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      set({ user: session.user, session, isInitialized: true });
      await fetchAndSetApiKey();
      await loadUserProjects(session.user.id);
    } else {
      set({ isInitialized: true });
    }

    // Listen for auth changes
    supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        set({ user: session.user, session });
        await fetchAndSetApiKey();
        await loadUserProjects(session.user.id);
      } else {
        set({ user: null, session: null });
        useSettingsStore.getState().setApiKey('');
        useWorkspaceStore.getState().clearAll();
      }
    });
  },

  signUp: async (email, password, fullName) => {
    set({ isLoading: true });
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  signIn: async (email, password) => {
    set({ isLoading: true });
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, session: null });
    useSettingsStore.getState().setApiKey('');
    useWorkspaceStore.getState().clearAll();
  },
}));
