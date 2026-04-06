import { useRef, useEffect } from 'react';
import { useChatStore } from '../../lib/store/chatStore';
import { ChatMessage, StreamingMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { TypingIndicator } from './TypingIndicator';
import { Sparkles } from 'lucide-react';

export function ChatPanel() {
  const messages = useChatStore((s) => s.messages);
  const isGenerating = useChatStore((s) => s.isGenerating);
  const streamingContent = useChatStore((s) => s.streamingContent);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  return (
    <div
      className="bg-bg-surface"
      style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2.5 px-4 border-b border-border-subtle"
        style={{ height: 44, flexShrink: 0 }}
      >
        <div className="w-6 h-6 rounded-lg gradient-bg flex items-center justify-center">
          <Sparkles size={12} className="text-white" />
        </div>
        <span className="text-sm font-medium text-text-primary">Chat</span>
        {isGenerating && (
          <div className="ml-auto flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[11px] text-text-muted">Generating...</span>
          </div>
        )}
      </div>

      {/* Messages area */}
      <div
        ref={scrollRef}
        className="custom-scrollbar"
        style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden' }}
      >
        {messages.length === 0 && (
          <div
            className="flex flex-col items-center justify-center text-center px-6"
            style={{ height: '100%', gap: 12 }}
          >
            <div className="w-12 h-12 rounded-2xl bg-primary/8 flex items-center justify-center">
              <Sparkles size={20} className="text-primary-light" />
            </div>
            <p className="text-sm text-text-muted leading-relaxed" style={{ maxWidth: 240 }}>
              Your conversation will appear here as you build your app
            </p>
          </div>
        )}

        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {isGenerating && streamingContent && (
          <StreamingMessage content={streamingContent} />
        )}

        {isGenerating && !streamingContent && <TypingIndicator />}

        <div style={{ height: 12 }} />
      </div>

      {/* Input */}
      <div style={{ flexShrink: 0 }}>
        <ChatInput />
      </div>
    </div>
  );
}
