import { useState } from 'react';
import { X, Database, Check } from 'lucide-react';
import { useBackendStore } from '../../lib/store/backendStore';
import { Button } from '../shared/Button';

export function BackendModal({ onClose }: { onClose: () => void }) {
  const { setConnection, disconnect, isConnected, supabaseUrl } = useBackendStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    setError(null);
    setIsLoading(true);

    try {
      const connectRes = await fetch('http://localhost:3001/api/mcp/create-backend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await connectRes.json();
      
      if (!connectRes.ok) throw new Error(data.error || 'Failed to create backend');

      if (data.success) {
        setConnection(
          data.supabaseUrl,
          data.supabaseAnonKey,
          data.projectId
        );
      }
    } catch (err: any) {
      setError(err.message || 'Failed to connect');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-md bg-bg-base border border-border-default rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle bg-bg-elevated/50">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-primary/10 text-primary-light">
              <Database size={18} />
            </div>
            <h2 className="text-base font-semibold text-text-primary">Supabase Backend</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {isConnected ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-success/10 border border-success/20 flex items-start gap-4">
                <div className="mt-1 p-1 bg-success/20 rounded-full text-success">
                  <Check size={16} />
                </div>
                <div>
                  <h4 className="font-medium text-success-light">Backend Connected</h4>
                  <p className="text-sm text-text-secondary mt-1">Your Supabase project is active and injected into the preview environment.</p>
                  <p className="text-xs text-text-muted mt-2 font-mono">{supabaseUrl}</p>
                </div>
              </div>
              <Button onClick={disconnect} variant="secondary" className="w-full">
                Disconnect Backend
              </Button>
            </div>
          ) : (
            <div className="space-y-5 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-2 text-primary">
                <Database size={32} />
              </div>
              <div>
                <h3 className="text-lg font-medium text-text-primary">Automatic Provisioning</h3>
                <p className="text-sm text-text-secondary mt-2">
                  Click below to securely spin up a completely isolated Supabase project for this app. We will automatically attach the API keys to your environment!
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-error/10 border border-error/20 text-error-light text-sm text-left">
                  {error}
                </div>
              )}

              <Button onClick={handleConnect} disabled={isLoading} className="w-full">
                {isLoading ? 'Provisioning Backend (This may take up to 2m)...' : '1-Click Create Backend'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
