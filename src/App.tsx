import { ErrorBoundary } from './components/ErrorBoundary';
import { DirectoryProvider } from './context/DirectoryContext';
import { useAppRoute } from './lib/router';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { DirectoryHomePage } from './pages/DirectoryHomePage';
import { MicrositePage } from './pages/MicrositePage';

function AppRoutes() {
  const { route, navigate } = useAppRoute();

  if (route.view === 'admin') {
    return <AdminDashboardPage onNavigate={navigate} />;
  }

  if (route.view === 'microsite') {
    return <MicrositePage slug={route.slug} onNavigate={navigate} />;
  }

  return <DirectoryHomePage onNavigate={navigate} />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <DirectoryProvider>
        <AppRoutes />
      </DirectoryProvider>
    </ErrorBoundary>
  );
}
