import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { DensityProvider } from './DensityProvider';
import { PreferencesProvider } from './PreferencesProvider';
import { AppRouter } from './router';

const queryClient = new QueryClient();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <PreferencesProvider>
          <DensityProvider>
            <AppRouter />
          </DensityProvider>
        </PreferencesProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
