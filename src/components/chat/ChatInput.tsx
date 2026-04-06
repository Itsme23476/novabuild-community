import { useState, useRef, type KeyboardEvent } from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';
import { useChatStore } from '../../lib/store/chatStore';

export function ChatInput() {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const isGenerating = useChatStore((s) => s.isGenerating);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isGenerating) return;
    sendMessage(trimmed);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = Math.min(el.scrollHeight, 150) + 'px';
    }
  };

  return (
    <div
      className="border-t border-border-subtle"
      style={{ padding: '12px 12px' }}
    >
      {/* Sleek input row */}
      <div
        className="relative flex items-end rounded-xl border border-border-default bg-bg-elevated transition-all focus-within:border-primary/40"
        style={{ padding: '8px 8px 8px 14px' }}
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          placeholder={isGenerating ? 'Generating...' : 'Follow up…'}
          disabled={isGenerating}
          rows={1}
          className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted outline-none resize-none leading-relaxed"
          style={{ minHeight: 24, maxHeight: 150 }}
        />

        <button
          onClick={handleSend}
          disabled={!input.trim() || isGenerating}
          className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-all disabled:opacity-20"
          style={{
            background: input.trim() ? 'var(--color-primary)' : 'var(--color-bg-base)',
            color: input.trim() ? '#fff' : 'var(--color-text-muted)',
          }}
        >
          {isGenerating ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <ArrowUp size={14} strokeWidth={2.5} />
          )}
        </button>
      </div>

      <p className="text-[10px] text-text-muted text-center mt-1.5">
        Press Enter to send · Shift+Enter for new line
      </p>
    </div>
  );
}
