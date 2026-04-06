import { create } from 'zustand';
import type { Message } from '../../types';
import { generateCode } from '../ai/provider';
import { parseFileChanges } from '../ai/parser';
import { useProjectStore } from './projectStore';
import { useSettingsStore } from './settingsStore';
import { useWorkspaceStore } from './workspaceStore';

interface ChatStore {
  messages: Message[];
  isGenerating: boolean;
  streamingContent: string;
  hasStarted: boolean;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
  setHasStarted: (started: boolean) => void;
  setMessages: (messages: Message[]) => void;
}

export const useChatStore = create<ChatStore>()((set, get) => ({
  messages: [],
  isGenerating: false,
  streamingContent: '',
  hasStarted: false,

  setHasStarted: (hasStarted) => set({ hasStarted }),
  
  setMessages: (messages) => set({ messages, hasStarted: messages.length > 0 }),

  sendMessage: async (content: string) => {
    const { messages } = get();
    const settings = useSettingsStore.getState();
    const projectFiles = useProjectStore.getState().files;

    if (!settings.apiKey) {
      useSettingsStore.getState().setShowSettings(true);
      return;
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    set({
      messages: [...messages, userMessage],
      isGenerating: true,
      streamingContent: '',
      hasStarted: true,
    });
    
    // Ensure we have an active project in the workspace
    let currentId = useWorkspaceStore.getState().currentProjectId;
    if (!currentId) {
      currentId = useWorkspaceStore.getState().createProject();
    }
    useWorkspaceStore.getState().updateCurrentProject({ messages: get().messages });

    let fullResponse = '';

    try {
      const stream = generateCode(
        content,
        projectFiles,
        [...messages, userMessage],
        {
          provider: settings.provider,
          apiKey: settings.apiKey,
          model: settings.model,
        }
      );

      for await (const chunk of stream) {
        fullResponse += chunk;
        set({ streamingContent: fullResponse });
      }

      // Parse file changes from the response
      const fileChanges = parseFileChanges(fullResponse);

      // Update project files
      if (fileChanges.length > 0) {
        const newFiles: Record<string, string> = {};
        for (const change of fileChanges) {
          if (change.action === 'delete') {
            useProjectStore.getState().deleteFile(change.path);
          } else {
            newFiles[change.path] = change.content;
          }
        }
        useProjectStore.getState().updateFiles(newFiles);
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: fullResponse,
        timestamp: Date.now(),
        files: fileChanges,
      };

      set((state) => ({
        messages: [...state.messages, assistantMessage],
        isGenerating: false,
        streamingContent: '',
      }));
      
      useWorkspaceStore.getState().updateCurrentProject({ messages: get().messages });
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'An error occurred';
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `❌ **Error:** ${errorMsg}\n\nPlease check your API key and try again.`,
        timestamp: Date.now(),
      };

      set((state) => ({
        messages: [...state.messages, errorMessage],
        isGenerating: false,
        streamingContent: '',
      }));
      
      useWorkspaceStore.getState().updateCurrentProject({ messages: get().messages });
    }
  },

  clearMessages: () => set({ messages: [], streamingContent: '', hasStarted: false }),
}));
