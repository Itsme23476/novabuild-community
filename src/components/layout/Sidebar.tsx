import { useState } from 'react';
import {
  MessageSquarePlus,
  Settings,
  Trash2,
  MessageSquareDiff,
  PanelLeftClose,
  PanelLeftOpen,
  Database,
  LogOut
} from 'lucide-react';
import { Logo } from '../shared/Logo';
import { useChatStore } from '../../lib/store/chatStore';
import { useProjectStore } from '../../lib/store/projectStore';
import { useSettingsStore } from '../../lib/store/settingsStore';
import { useWorkspaceStore } from '../../lib/store/workspaceStore';
import { useAuthStore } from '../../lib/store/authStore';
import { BackendModal } from '../settings/BackendModal';

export function Sidebar() {
  const [expanded, setExpanded] = useState(false);
  const [showBackendModal, setShowBackendModal] = useState(false);
  const clearMessages = useChatStore((s) => s.clearMessages);
  const resetFiles = useProjectStore((s) => s.resetFiles);
  const setMessages = useChatStore((s) => s.setMessages);
  const setFiles = useProjectStore((s) => s.setFiles);
  const setProjectName = useProjectStore((s) => s.setProjectName);
  const setShowSettings = useSettingsStore((s) => s.setShowSettings);
  const isConfigured = useSettingsStore((s) => s.isConfigured);
  const { user, signOut } = useAuthStore();
  const userInitial = user?.email?.[0]?.toUpperCase() ?? '?';

  const { projects, currentProjectId, createProject, loadProject, deleteProject, clearAll } = useWorkspaceStore();

  const handleNewProject = () => {
    createProject();
    clearMessages();
    resetFiles();
  };

  const handleLoadProject = (id: string) => {
    loadProject(id);
    const p = projects[id];
    if (p) {
      setMessages(p.messages || []);
      setFiles(p.files || {});
      setProjectName(p.name);
    }
  };

  const handleDeleteProject = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteProject(id);
    
    // If we deleted the active project, clear the view
    if (currentProjectId === id) {
      clearMessages();
      resetFiles();
    }
  };

  const handleClearAll = () => {
    clearAll();
    clearMessages();
    resetFiles();
  };

  const sortedProjects = Object.values(projects).sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <div
      className={`flex flex-col bg-bg-base border-r border-border-subtle transition-all duration-300 ${
        expanded ? 'w-64' : 'w-12 items-center'
      }`}
      style={{ height: '100%', flexShrink: 0, overflow: 'hidden' }}
    >
      {/* Top area */}
      <div className={`flex-shrink-0 flex items-center justify-between py-3 ${expanded ? 'px-4' : 'px-1.5 flex-col gap-2'}`}>
        <Logo collapsed={!expanded} />
        
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-colors"
          title={expanded ? "Close sidebar" : "Open sidebar"}
        >
          {expanded ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
        </button>
      </div>

      {/* New Project Button */}
      <div className={`flex-shrink-0 mb-3 ${expanded ? 'px-3' : 'px-1.5'}`}>
        <button
          onClick={handleNewProject}
          className={`h-9 rounded-xl gradient-bg flex items-center text-white hover:opacity-90 active:scale-95 transition-all shadow-md shadow-primary-glow/20 ${
            expanded ? 'w-full justify-start px-3 gap-2 font-medium text-sm' : 'w-9 justify-center'
          }`}
          title="New Project"
        >
          <MessageSquarePlus size={16} />
          {expanded && <span>New chat</span>}
        </button>
      </div>

      {/* Project History List */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar px-2 space-y-0.5">
        {expanded && sortedProjects.length > 0 && (
          <div className="px-2 py-1.5 text-[10px] font-semibold text-text-muted uppercase tracking-wider">
            Recent Projects
          </div>
        )}
        
        {sortedProjects.map((p) => {
          const isActive = currentProjectId === p.id;
          
          if (!expanded) {
            return (
              <button
                key={p.id}
                onClick={() => handleLoadProject(p.id)}
                title={p.name}
                className={`w-8 h-8 mx-auto rounded-lg flex items-center justify-center transition-colors ${
                  isActive ? 'bg-bg-elevated text-primary-light' : 'text-text-muted hover:bg-bg-elevated/50'
                }`}
              >
                <MessageSquareDiff size={14} />
              </button>
            );
          }

          return (
            <div
              key={p.id}
              onClick={() => handleLoadProject(p.id)}
              className={`group flex items-center justify-between px-3 py-2 rounded-xl text-sm cursor-pointer transition-colors ${
                isActive 
                  ? 'bg-primary/10 text-primary-light font-medium' 
                  : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                <MessageSquareDiff size={14} className={isActive ? "text-primary-light" : "text-text-muted"} />
                <span className="truncate">{p.name || 'Untitled Project'}</span>
              </div>
              
              {/* Delete button appears on hover */}
              <button
                onClick={(e) => handleDeleteProject(e, p.id)}
                className="opacity-0 group-hover:opacity-100 p-1 text-text-muted hover:text-error hover:bg-error/10 rounded transition-all"
                title="Delete project"
              >
                <Trash2 size={12} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Bottom Actions */}
      <div className={`flex-shrink-0 pb-3 border-t border-border-subtle pt-2 space-y-1 ${expanded ? 'px-2' : 'px-1.5'}`}>
        <button
          onClick={() => setShowSettings(true)}
          className={`h-9 rounded-xl flex items-center transition-all ${
            expanded 
              ? 'w-full px-3 gap-2.5 text-sm text-text-secondary hover:text-text-primary hover:bg-bg-elevated' 
              : 'w-9 justify-center text-text-muted hover:text-text-secondary hover:bg-bg-elevated'
          }`}
          title="Settings"
        >
          <Settings size={16} />
          {expanded && <span>Settings</span>}
        </button>

        <button
          onClick={() => setShowBackendModal(true)}
          className={`h-9 rounded-xl flex items-center transition-all ${
            expanded 
              ? 'w-full px-3 gap-2.5 text-sm text-text-secondary hover:text-text-primary hover:bg-bg-elevated' 
              : 'w-9 justify-center text-text-muted hover:text-text-secondary hover:bg-bg-elevated'
          }`}
          title="Backend (Supabase)"
        >
          <Database size={16} />
          {expanded && <span>Backend Settings</span>}
        </button>

        {sortedProjects.length > 0 && (
          <button
            onClick={handleClearAll}
            className={`h-9 rounded-xl flex items-center text-text-muted hover:text-error hover:bg-error/10 transition-all ${
              expanded ? 'w-full px-3 gap-2.5 text-sm' : 'w-9 justify-center'
            }`}
            title="Clear all history"
          >
            <Trash2 size={16} />
            {expanded && <span>Clear all history</span>}
          </button>
        )}

        <div className={`h-9 rounded-xl flex items-center ${expanded ? 'px-3 gap-2.5' : 'justify-center w-9'}`} title={isConfigured() ? 'AI Connected' : 'API Key Required'}>
          <div className={`w-2.5 h-2.5 rounded-full ${isConfigured() ? 'bg-success' : 'bg-warning animate-pulse'}`} />
          {expanded && (
            <span className={`text-xs ${isConfigured() ? 'text-success' : 'text-warning'}`}>
              {isConfigured() ? 'AI Connected' : 'API Key Required'}
            </span>
          )}
        </div>

        {/* User area */}
        <div className={`flex items-center gap-2.5 rounded-xl transition-all ${expanded ? 'px-3 py-1.5' : 'justify-center py-1.5'}`}>
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)' }}
          >
            {userInitial}
          </div>
          {expanded && (
            <span className="text-xs text-text-muted truncate flex-1">{user?.email}</span>
          )}
          <button
            onClick={() => signOut()}
            className="p-1 rounded-lg text-text-muted hover:text-error hover:bg-error/10 transition-all"
            title="Sign Out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>

      {showBackendModal && (
        <BackendModal onClose={() => setShowBackendModal(false)} />
      )}
    </div>
  );
}
