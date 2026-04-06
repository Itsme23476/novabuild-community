import { useState, useRef, type KeyboardEvent } from 'react';
import { ArrowUp, ChevronDown, Settings as SettingsIcon } from 'lucide-react';
import { useChatStore } from '../../lib/store/chatStore';
import { useSettingsStore } from '../../lib/store/settingsStore';



export function LandingPrompt() {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const isConfigured = useSettingsStore((s) => s.isConfigured);
  const setShowSettings = useSettingsStore((s) => s.setShowSettings);

  const handleSubmit = (prompt?: string) => {
    const text = prompt || input.trim();
    if (!text) return;

    if (!isConfigured()) {
      setShowSettings(true);
      return;
    }

    sendMessage(text);
    setInput('');
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = () => {
    const el = inputRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = Math.min(el.scrollHeight, 120) + 'px';
    }
  };

  return (
    <div
      className="relative"
      style={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
    >
      {/* ── Gradient background ── */}
      <div className="absolute inset-0 z-0" style={{ overflow: 'hidden' }}>
        {/* Dark base */}
        <div className="absolute inset-0 bg-bg-base" />

        {/* Top: deep blue/purple aurora */}
        <div
          className="absolute"
          style={{
            top: '-10%',
            left: '5%',
            right: '5%',
            height: '70%',
            background: 'radial-gradient(ellipse 80% 60% at 50% 20%, rgba(59, 30, 150, 0.5) 0%, rgba(30, 15, 90, 0.3) 40%, transparent 70%)',
          }}
        />

        {/* Center: vivid purple */}
        <div
          className="absolute"
          style={{
            top: '20%',
            left: '10%',
            right: '10%',
            height: '50%',
            background: 'radial-gradient(ellipse 70% 50% at 50% 50%, rgba(124, 58, 237, 0.25) 0%, transparent 70%)',
          }}
        />

        {/* Bottom: pink/magenta glow */}
        <div
          className="absolute"
          style={{
            bottom: '-5%',
            left: '0%',
            right: '0%',
            height: '55%',
            background: 'radial-gradient(ellipse 90% 60% at 50% 80%, rgba(219, 39, 119, 0.35) 0%, rgba(168, 85, 247, 0.15) 40%, transparent 70%)',
          }}
        />

        {/* Warm center bloom */}
        <div
          className="absolute"
          style={{
            bottom: '10%',
            left: '25%',
            right: '25%',
            height: '40%',
            background: 'radial-gradient(ellipse 60% 50% at 50% 70%, rgba(244, 63, 94, 0.2) 0%, transparent 60%)',
          }}
        />

        {/* Subtle noise overlay */}
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 0%, transparent 50%, rgba(10,10,15,0.6) 100%)' }} />
      </div>

      {/* ── Main content — vertically centered ── */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6">
        {/* Heading */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-center mb-8 tracking-tight text-white">
          Ready to build,{' '}
          <span className="gradient-text">Software</span>?
        </h1>

        {/* ── Input bar ── Lovable-style sleek single bar ── */}
        <div className="w-full max-w-[640px]">
          <div
            className="relative flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-xl transition-all duration-300 focus-within:border-primary/40 focus-within:bg-white/[0.08]"
            style={{ padding: '10px 12px 10px 16px' }}
          >
            {/* Text input */}
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onInput={handleInput}
              placeholder="Ask NovaBuild to build a web app that..."
              rows={1}
              className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 outline-none resize-none leading-relaxed"
              style={{ maxHeight: 120, minHeight: 24 }}
            />

            {/* Right-side controls */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {/* Build mode dropdown */}
              <button className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white/60 hover:text-white/80 hover:bg-white/10 transition-all">
                Build
                <ChevronDown size={12} />
              </button>

              {/* Settings gear */}
              <button
                onClick={() => setShowSettings(true)}
                className="p-1.5 rounded-lg text-white/40 hover:text-white/70 hover:bg-white/10 transition-all"
                title="Settings"
              >
                <SettingsIcon size={15} />
              </button>

              {/* Send button */}
              <button
                onClick={() => handleSubmit()}
                disabled={!input.trim()}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all disabled:opacity-20 disabled:cursor-not-allowed bg-white/90 hover:bg-white text-black active:scale-95"
              >
                <ArrowUp size={16} strokeWidth={2.5} />
              </button>
            </div>
          </div>

          {/* Quick-start API key warning */}
          {!isConfigured() && (
            <button
              onClick={() => setShowSettings(true)}
              className="mt-3 mx-auto flex items-center gap-1.5 text-xs text-warning/80 hover:text-warning transition-colors"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-warning animate-pulse" />
              Set up your API key to get started
            </button>
          )}
        </div>
      </div>

      {/* ── Bottom bar — project tabs ── */}
      <div
        className="relative z-10 flex-shrink-0 flex items-center justify-between px-6 border-t border-white/[0.06]"
        style={{ height: 48, background: 'rgba(10, 10, 15, 0.6)', backdropFilter: 'blur(12px)' }}
      >
        <div className="flex items-center gap-1">
          {['My projects', 'Recently viewed', 'Templates'].map((tab, i) => (
            <button
              key={tab}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                i === 0
                  ? 'bg-white/10 text-white'
                  : 'text-white/40 hover:text-white/60 hover:bg-white/5'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button
          onClick={() => {}}
          className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white/60 transition-colors"
        >
          Browse all
          <span className="text-white/30">→</span>
        </button>
      </div>
    </div>
  );
}
