import { User, Sparkles, FileCode2 } from 'lucide-react';
import type { Message } from '../../types';
import { stripCodeBlocks } from '../../lib/ai/parser';
import ReactMarkdown from 'react-markdown';

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const displayContent = isUser ? message.content : stripCodeBlocks(message.content);

  return (
    <div
      className="animate-fade-in"
      style={{ padding: '12px 16px', background: isUser ? 'transparent' : 'rgba(19, 17, 28, 0.5)' }}
    >
      {/* Avatar + name row */}
      <div className="flex items-center gap-2 mb-1.5">
        <div
          className={`flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center ${
            isUser
              ? 'bg-bg-elevated border border-border-default'
              : 'gradient-bg'
          }`}
        >
          {isUser ? (
            <User size={12} className="text-text-secondary" />
          ) : (
            <Sparkles size={12} className="text-white" />
          )}
        </div>
        <span className="text-xs font-semibold text-text-secondary">
          {isUser ? 'You' : 'NovaBuild'}
        </span>
      </div>

      {/* Content — no max-width, word-wrap safe */}
      <div
        className="text-sm text-text-primary leading-relaxed"
        style={{ paddingLeft: 32, wordBreak: 'break-word', overflowWrap: 'anywhere' }}
      >
        <ReactMarkdown
          components={{
            code: ({ className, children, ...props }) => {
              const isInline = !className;
              if (isInline) {
                return (
                  <code
                    className="px-1 py-0.5 rounded bg-bg-elevated border border-border-default text-primary-light font-mono text-xs"
                    {...props}
                  >
                    {children}
                  </code>
                );
              }
              return (
                <code className={`font-mono text-xs ${className}`} {...props}>
                  {children}
                </code>
              );
            },
            pre: ({ children }) => (
              <pre
                className="bg-bg-base border border-border-default rounded-xl my-2 text-xs"
                style={{ padding: 12, overflowX: 'auto' }}
              >
                {children}
              </pre>
            ),
            p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
            strong: ({ children }) => (
              <strong className="font-semibold text-text-primary">{children}</strong>
            ),
            ul: ({ children }) => <ul className="list-disc list-inside mb-1.5 space-y-0.5">{children}</ul>,
            ol: ({ children }) => <ol className="list-decimal list-inside mb-1.5 space-y-0.5">{children}</ol>,
          }}
        >
          {displayContent}
        </ReactMarkdown>
      </div>

      {/* File badges */}
      {message.files && message.files.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2" style={{ paddingLeft: 32 }}>
          {message.files.map((file) => (
            <div
              key={file.path}
              className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary-faint border border-primary/20 text-[11px] text-primary-light"
            >
              <FileCode2 size={10} />
              <span style={{ wordBreak: 'break-all' }}>{file.path}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface StreamingMessageProps {
  content: string;
}

export function StreamingMessage({ content }: StreamingMessageProps) {
  const displayContent = stripCodeBlocks(content);

  if (!displayContent.trim()) return null;

  return (
    <div className="animate-fade-in" style={{ padding: '12px 16px', background: 'rgba(19, 17, 28, 0.5)' }}>
      <div className="flex items-center gap-2 mb-1.5">
        <div className="flex-shrink-0 w-6 h-6 rounded-lg gradient-bg flex items-center justify-center animate-pulse-glow">
          <Sparkles size={12} className="text-white" />
        </div>
        <span className="text-xs font-semibold text-text-secondary">NovaBuild</span>
      </div>
      <div
        className="text-sm text-text-primary leading-relaxed"
        style={{ paddingLeft: 32, wordBreak: 'break-word', overflowWrap: 'anywhere' }}
      >
        <ReactMarkdown>{displayContent}</ReactMarkdown>
      </div>
    </div>
  );
}
