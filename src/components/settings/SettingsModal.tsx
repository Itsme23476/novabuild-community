import { useState } from 'react';
import { X, Key, ExternalLink, ChevronDown, Check } from 'lucide-react';
import { useSettingsStore } from '../../lib/store/settingsStore';
import { Button } from '../shared/Button';
import type { AIProvider } from '../../types';
import { PROVIDER_LABELS } from '../../types';

/* ─── Per-provider model lists ─────────────────────────────── */
const PROVIDER_MODELS: Record<AIProvider, Array<{ id: string; label: string; badge?: string }>> = {
  openai: [
    { id: 'gpt-4o',              label: 'GPT-4o',              badge: 'Recommended' },
    { id: 'gpt-4o-mini',         label: 'GPT-4o Mini',         badge: 'Fast' },
    { id: 'gpt-4.1',             label: 'GPT-4.1',             badge: 'Latest' },
    { id: 'gpt-4.1-mini',        label: 'GPT-4.1 Mini',        badge: 'Fast' },
    { id: 'o3',                  label: 'o3',                  badge: 'Reasoning' },
    { id: 'o4-mini',             label: 'o4-mini',             badge: 'Reasoning' },
  ],
  anthropic: [
    { id: 'claude-sonnet-4-20250514',   label: 'Claude Sonnet 4',   badge: 'Recommended' },
    { id: 'claude-opus-4-20250514',     label: 'Claude Opus 4',     badge: 'Most Capable' },
    { id: 'claude-3-7-sonnet-20250219', label: 'Claude 3.7 Sonnet' },
    { id: 'claude-3-5-sonnet-20241022', label: 'Claude 3.5 Sonnet', badge: 'Fast' },
    { id: 'claude-3-5-haiku-20241022',  label: 'Claude 3.5 Haiku',  badge: 'Cheapest' },
  ],
  google: [
    { id: 'gemini-3.1-pro-preview',         label: 'Gemini 3.1 Pro',        badge: 'Latest' },
    { id: 'gemini-3-flash-preview',          label: 'Gemini 3 Flash',        badge: 'Fast' },
    { id: 'gemini-3.1-flash-lite-preview',   label: 'Gemini 3.1 Flash Lite', badge: 'Cheapest' },
    { id: 'gemini-2.5-pro-preview-06-05',    label: 'Gemini 2.5 Pro',        badge: 'Recommended' },
    { id: 'gemini-2.5-flash-preview-05-20',  label: 'Gemini 2.5 Flash',      badge: 'Fast' },
    { id: 'gemini-2.0-flash',                label: 'Gemini 2.0 Flash' },
  ],
};

const PROVIDERS: Array<{ id: AIProvider; label: string; docsUrl: string }> = [
  { id: 'openai',    label: 'OpenAI',         docsUrl: 'https://platform.openai.com/api-keys' },
  { id: 'anthropic', label: 'Anthropic',      docsUrl: 'https://console.anthropic.com/settings/keys' },
  { id: 'google',    label: 'Google Gemini',  docsUrl: 'https://aistudio.google.com/apikey' },
];

/* ─── Badge colours ─────────────────────────────────────────── */
const BADGE_STYLE: Record<string, string> = {
  'Recommended':   'bg-primary/20 text-primary-light',
  'Latest':        'bg-purple-500/20 text-purple-300',
  'Most Capable':  'bg-indigo-500/20 text-indigo-300',
  'Reasoning':     'bg-blue-500/20 text-blue-300',
  'Fast':          'bg-emerald-500/20 text-emerald-300',
  'Cheapest':      'bg-amber-500/20 text-amber-300',
};

/* ─── Model dropdown ─────────────────────────────────────────── */
function ModelDropdown({
  provider,
  value,
  onChange,
}: {
  provider: AIProvider;
  value: string;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const models = PROVIDER_MODELS[provider];
  const selected = models.find((m) => m.id === value) ?? models[0];

  return (
    <div className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 bg-bg-elevated border border-border-default rounded-xl px-4 py-2.5 text-sm text-text-primary hover:border-primary/40 focus:border-primary/60 focus:ring-1 focus:ring-primary/20 transition-all outline-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate font-medium">{selected.label}</span>
          {selected.badge && (
            <span className={`flex-shrink-0 text-[10px] px-1.5 py-0.5 rounded-md font-medium ${BADGE_STYLE[selected.badge] ?? 'bg-bg-elevated text-text-muted'}`}>
              {selected.badge}
            </span>
          )}
        </div>
        <ChevronDown
          size={14}
          className={`flex-shrink-0 text-text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown — opens UPWARD to avoid clipping at bottom of modal */}
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />

          <div
            className="absolute z-20 w-full rounded-xl shadow-2xl shadow-black/40 overflow-hidden border border-border-default animate-fade-in"
            style={{
              bottom: '100%',
              marginBottom: 6,
              background: 'rgba(26, 23, 38, 0.97)',
              backdropFilter: 'blur(20px)',
              maxHeight: 240,
              overflowY: 'auto',
            }}
          >
            {models.map((model) => {
              const isSelected = model.id === value;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => { onChange(model.id); setOpen(false); }}
                  className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 text-sm transition-all hover:bg-primary/10 text-left ${
                    isSelected ? 'bg-primary/10 text-primary-light' : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="truncate font-medium">{model.label}</span>
                    {model.badge && (
                      <span className={`flex-shrink-0 text-[10px] px-1.5 py-0.5 rounded-md font-medium ${BADGE_STYLE[model.badge] ?? 'bg-bg-elevated text-text-muted'}`}>
                        {model.badge}
                      </span>
                    )}
                  </div>
                  {isSelected && <Check size={14} className="flex-shrink-0 text-primary-light" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* ─── Main modal ─────────────────────────────────────────────── */
export function SettingsModal() {
  const {
    apiKey,
    provider,
    model,
    showSettings,
    setApiKey,
    setProvider,
    setModel,
    setShowSettings,
  } = useSettingsStore();

  const [tempKey,      setTempKey]      = useState(apiKey);
  const [tempProvider, setTempProvider] = useState<AIProvider>(provider);
  const [tempModel,    setTempModel]    = useState(model);

  if (!showSettings) return null;

  const handleSave = () => {
    setApiKey(tempKey);
    setProvider(tempProvider);
    setModel(tempModel);
    setShowSettings(false);
  };

  const handleProviderChange = (p: AIProvider) => {
    setTempProvider(p);
    setTempModel(PROVIDER_MODELS[p][0].id);
  };

  const selectedProviderInfo = PROVIDERS.find((p) => p.id === tempProvider);

  return (
    /* Full-screen overlay with safe centering */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in"
      style={{ background: 'rgba(10, 10, 15, 0.8)', backdropFilter: 'blur(4px)' }}
    >
      {/* Click-away */}
      <div className="absolute inset-0" onClick={() => setShowSettings(false)} />

      {/* Modal card — max-height constrained with auto margin for centering */}
      <div
        className="relative w-full animate-fade-in-up"
        style={{
          maxWidth: 420,
          maxHeight: 'calc(100dvh - 48px)',
          margin: '24px 16px',
          overflow: 'visible',
        }}
      >
        <div
          className="rounded-2xl border border-border-default overflow-hidden"
          style={{
            background: 'rgba(19, 17, 28, 0.95)',
            backdropFilter: 'blur(24px)',
            boxShadow: '0 24px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(124,58,237,0.08)',
          }}
        >
          {/* Purple top accent */}
          <div className="h-0.5 gradient-bg w-full" />

          {/* Content — scrollable if needed */}
          <div
            style={{
              maxHeight: 'calc(100dvh - 100px)',
              overflowY: 'auto',
              padding: '24px',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center shadow-md shadow-primary-glow/20">
                  <Key size={16} className="text-white" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-text-primary">AI Settings</h2>
                  <p className="text-[11px] text-text-muted">Configure your provider & model</p>
                </div>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="p-1.5 rounded-lg hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Provider selector */}
            <div className="mb-4">
              <label className="block text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-2">
                Provider
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {PROVIDERS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleProviderChange(p.id)}
                    className={`py-2 px-2 rounded-lg text-xs font-medium transition-all border ${
                      tempProvider === p.id
                        ? 'border-primary bg-primary/15 text-primary-light'
                        : 'border-border-default bg-bg-elevated text-text-secondary hover:border-primary/30 hover:text-text-primary'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* API Key */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                  API Key
                </label>
                {selectedProviderInfo && (
                  <a
                    href={selectedProviderInfo.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[10px] text-primary-light hover:text-primary transition-colors"
                  >
                    Get key <ExternalLink size={10} />
                  </a>
                )}
              </div>
              <input
                type="password"
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                placeholder={`Paste your ${PROVIDER_LABELS[tempProvider]} API key…`}
                className="w-full bg-bg-elevated border border-border-default rounded-xl px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all font-mono"
              />
            </div>

            {/* Model selector */}
            <div className="mb-5">
              <label className="block text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-2">
                Model
              </label>
              <ModelDropdown
                provider={tempProvider}
                value={tempModel}
                onChange={setTempModel}
              />
            </div>

            {/* Divider */}
            <div className="h-px bg-border-subtle mb-4" />

            {/* Actions */}
            <div className="flex items-center gap-2.5">
              <Button variant="ghost" size="md" className="flex-1" onClick={() => setShowSettings(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                className="flex-1"
                onClick={handleSave}
                disabled={!tempKey.trim()}
              >
                Save Settings
              </Button>
            </div>

            {/* Security note */}
            <p className="text-[10px] text-text-muted text-center mt-3">
              🔒 Your API key is stored locally in your browser only — never sent to our servers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
