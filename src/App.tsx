import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Sidebar } from './components/Sidebar';
import { ImportView } from './views/ImportView';
import { DashboardView } from './views/DashboardView';
import { PrintView } from './views/PrintView';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div style={{ display: 'flex', minHeight: '100vh' }} className="signal-grid">
          <Sidebar />
          {/*
            Desktop: push content right by sidebar width (18rem = w-72)
            Mobile: no left margin, but add top padding for the mobile topbar (3.5rem ≈ 56px)
          */}
          <main
            className="flex-1 md:ml-72 mt-14 md:mt-0"
            style={{ padding: '1.5rem', minHeight: '100vh' }}
          >
            {/* Wider padding on larger screens */}
            <div className="md:p-8" style={{ maxWidth: '100%' }}>
              <Routes>
                <Route path="/" element={<ImportView />} />
                <Route path="/socios" element={<DashboardView />} />
                <Route path="/imprimir" element={<PrintView />} />
              </Routes>
            </div>
          </main>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
