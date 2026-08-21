import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { DensityProvider } from './DensityProvider';
import { AppRouter } from './router';

const queryClient = new QueryClient();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <DensityProvider>
          <AppRouter />
        </DensityProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
