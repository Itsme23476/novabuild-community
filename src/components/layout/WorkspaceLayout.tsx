import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { ChatPanel } from '../chat/ChatPanel';
import { PreviewPanel } from '../preview/PreviewPanel';
import { LandingPrompt } from '../onboarding/LandingPrompt';
import { SettingsModal } from '../settings/SettingsModal';
import { useChatStore } from '../../lib/store/chatStore';

const TOPBAR_HEIGHT = 48;

export function WorkspaceLayout() {
  const hasStarted = useChatStore((s) => s.hasStarted);

  return (
    <div
      className="flex bg-bg-base text-text-primary font-sans"
      style={{ width: '100vw', height: '100dvh', overflow: 'hidden' }}
    >
      {/* Sidebar — slim icon-only */}
      <Sidebar />

      {/* Main column */}
      <div
        className="flex flex-col"
        style={{ flex: 1, minWidth: 0, height: '100dvh', overflow: 'hidden' }}
      >
        {/* TopBar — only shown after a project is started */}
        {hasStarted && (
          <div style={{ flexShrink: 0, height: TOPBAR_HEIGHT }}>
            <TopBar />
          </div>
        )}

        {/* Content */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            overflow: 'hidden',
            height: hasStarted ? `calc(100dvh - ${TOPBAR_HEIGHT}px)` : '100dvh',
          }}
        >
          {!hasStarted ? (
            <LandingPrompt />
          ) : (
            <PanelGroup orientation="horizontal" style={{ height: '100%', width: '100%' }}>
              <Panel id="chat" defaultSize={50} minSize={20} maxSize={80}>
                <div style={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <ChatPanel />
                </div>
              </Panel>

              <PanelResizeHandle
                className="hover:bg-primary/40 transition-colors duration-150 cursor-col-resize flex flex-col justify-center items-center group relative z-10"
                style={{ width: 12, background: 'transparent', margin: '0 -4px' }}
              >
                <div className="h-full w-[2px] bg-border-default group-hover:bg-primary/60 transition-colors" />
                <div className="absolute w-4 h-8 bg-border-default group-hover:bg-primary/80 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-col-resize shadow-md">
                   <div className="flex gap-[2px]">
                      <div className="w-[2px] h-3 bg-white/60 rounded" />
                      <div className="w-[2px] h-3 bg-white/60 rounded" />
                   </div>
                </div>
              </PanelResizeHandle>

              <Panel id="preview" defaultSize={50} minSize={20} maxSize={80}>
                <div style={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <PreviewPanel />
                </div>
              </Panel>
            </PanelGroup>
          )}
        </div>
      </div>

      <SettingsModal />
    </div>
  );
}
