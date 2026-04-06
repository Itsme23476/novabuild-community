import { useState, useMemo } from 'react';
import {
  SandpackProvider,
  SandpackPreview,
  SandpackCodeEditor,
  SandpackFileExplorer,
  SandpackLayout,
} from '@codesandbox/sandpack-react';
import { Eye, Code2, FolderTree, Monitor, Tablet, Smartphone, RotateCcw } from 'lucide-react';
import { useProjectStore } from '../../lib/store/projectStore';
import { useBackendStore } from '../../lib/store/backendStore';

type Tab = 'preview' | 'code' | 'files';
type Viewport = 'desktop' | 'tablet' | 'mobile';

const VIEWPORT_WIDTHS: Record<Viewport, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
};

const customTheme = {
  colors: {
    surface1: '#13111c',
    surface2: '#1a1726',
    surface3: '#2a2440',
    clickable: '#9b8ec4',
    base: '#f0eef5',
    disabled: '#5b4d7a',
    hover: '#a855f7',
    accent: '#7c3aed',
    error: '#ef4444',
    errorSurface: '#ef444420',
  },
  syntax: {
    plain: '#f0eef5',
    comment: { color: '#5b4d7a', fontStyle: 'italic' as const },
    keyword: '#c084fc',
    tag: '#a855f7',
    punctuation: '#9b8ec4',
    definition: '#7dd3fc',
    property: '#7dd3fc',
    static: '#f59e0b',
    string: '#22c55e',
  },
  font: {
    body: "'Inter', system-ui, sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', monospace",
    size: '13px',
    lineHeight: '1.6',
  },
};

export function PreviewPanel() {
  const [activeTab, setActiveTab] = useState<Tab>('preview');
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [refreshKey, setRefreshKey] = useState(0);
  const files = useProjectStore((s) => s.files);
  const { supabaseUrl, supabaseAnonKey } = useBackendStore();

  const hasFiles = Object.keys(files).length > 0;

  // Transform files for Sandpack format
  const sandpackFiles = useMemo(() => {
    const result: Record<string, string> = {
      '/index.tsx': `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

if (!document.getElementById('tailwind-cdn')) {
  const script = document.createElement('script');
  script.id = 'tailwind-cdn';
  script.src = 'https://cdn.tailwindcss.com';
  document.head.appendChild(script);
}

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
`
    };
    if (supabaseUrl && supabaseAnonKey) {
      result['.env'] = `VITE_SUPABASE_URL=${supabaseUrl}\nVITE_SUPABASE_ANON_KEY=${supabaseAnonKey}`;
    }
    for (const [path, content] of Object.entries(files)) {
      // Filter out config files that break the Sandpack bundler
      if (
        path === '/package.json' ||
        path === '/tsconfig.json' ||
        path === '/vite.config.ts' ||
        path === '/index.tsx' ||
        path === '/index.js'
      ) {
        continue;
      }
      result[path] = content;
    }
    return result;
  }, [files]);

  const tabs: Array<{ id: Tab; label: string; icon: typeof Eye }> = [
    { id: 'preview', label: 'Preview', icon: Eye },
    { id: 'code', label: 'Code', icon: Code2 },
    { id: 'files', label: 'Files', icon: FolderTree },
  ];

  const viewports: Array<{ id: Viewport; icon: typeof Monitor }> = [
    { id: 'desktop', icon: Monitor },
    { id: 'tablet', icon: Tablet },
    { id: 'mobile', icon: Smartphone },
  ];

  if (!hasFiles) {
    return (
      <div
        className="flex items-center justify-center"
        style={{
          height: '100%',
          background: 'linear-gradient(160deg, var(--color-bg-base) 0%, rgba(26,23,38,0.4) 50%, var(--color-bg-base) 100%)',
        }}
      >
        <div className="text-center animate-fade-in-up" style={{ maxWidth: 300 }}>
          <div className="w-14 h-14 rounded-2xl bg-primary/8 flex items-center justify-center mx-auto mb-5">
            <Eye size={24} className="text-text-muted" />
          </div>
          <h3 className="text-base font-medium text-text-secondary mb-2">
            No preview yet
          </h3>
          <p className="text-sm text-text-muted leading-relaxed">
            Describe your app in the chat panel and NovaBuild will generate a live preview here
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="bg-bg-base"
      style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between px-3 h-11 border-b border-border-default bg-bg-surface/50">
        {/* Tabs */}
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-primary/15 text-primary-light border border-primary/25'
                  : 'text-text-muted hover:text-text-secondary hover:bg-bg-elevated/50'
              }`}
            >
              <tab.icon size={13} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Viewport + Refresh */}
        <div className="flex items-center gap-1">
          {activeTab === 'preview' &&
            viewports.map((vp) => (
              <button
                key={vp.id}
                onClick={() => setViewport(vp.id)}
                className={`p-1.5 rounded-lg transition-all ${
                  viewport === vp.id
                    ? 'text-primary-light bg-primary/15'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                <vp.icon size={14} />
              </button>
            ))}
          <button
            onClick={() => setRefreshKey((k) => k + 1)}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-secondary hover:bg-bg-elevated/50 transition-all ml-1"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Sandpack */}
      <div className="flex-1 overflow-hidden">
        <SandpackProvider
          key={refreshKey}
          template="react-ts"
          theme={customTheme}
          files={sandpackFiles}
          options={{
            activeFile: '/App.tsx',
            visibleFiles: Object.keys(sandpackFiles),
          }}
        >
          <div className="h-full" style={{ display: activeTab === 'preview' ? 'flex' : 'none', justifyContent: 'center', background: '#111' }}>
            <div style={{ width: VIEWPORT_WIDTHS[viewport], maxWidth: '100%', height: '100%', transition: 'width 0.3s ease' }}>
              <SandpackLayout style={{ height: '100%', border: 'none', borderRadius: 0 }}>
                <SandpackPreview
                  showNavigator={false}
                  showRefreshButton={false}
                  style={{ height: '100%' }}
                />
              </SandpackLayout>
            </div>
          </div>
          <div style={{ display: activeTab === 'code' ? 'block' : 'none', height: '100%' }}>
            <SandpackLayout style={{ height: '100%', border: 'none', borderRadius: 0 }}>
              <SandpackCodeEditor
                showTabs
                showLineNumbers
                showInlineErrors
                wrapContent
                closableTabs
                style={{ height: '100%' }}
              />
            </SandpackLayout>
          </div>
          <div style={{ display: activeTab === 'files' ? 'flex' : 'none', height: '100%' }}>
            <SandpackLayout style={{ height: '100%', width: '100%', border: 'none', borderRadius: 0 }}>
              <SandpackFileExplorer style={{ width: '200px', height: '100%' }} />
              <SandpackCodeEditor
                showTabs
                showLineNumbers
                showInlineErrors
                wrapContent
                style={{ flex: 1, height: '100%' }}
              />
            </SandpackLayout>
          </div>
        </SandpackProvider>
      </div>
    </div>
  );
}
