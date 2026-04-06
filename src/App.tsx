import { useEffect } from 'react';
import { WorkspaceLayout } from './components/layout/WorkspaceLayout';
import { AuthModal } from './components/auth/AuthModal';
import { useAuthStore } from './lib/store/authStore';

function App() {
  const { initialize, isInitialized, user } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (!isInitialized) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-bg-base">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthModal />;
  }

  return <WorkspaceLayout />;
}

export default App;
