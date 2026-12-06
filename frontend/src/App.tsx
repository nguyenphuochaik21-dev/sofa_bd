import { Loader2 } from 'lucide-react';
import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CustomerHomePage } from './pages/CustomerHomePage';

const LazyAtelierCanvas = lazy(() => import('./three/AtelierCanvas'));
const LazyAdminPortal = lazy(() => import('./features/admin/AdminPortal'));

export function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route
          path="/"
          element={
            <CustomerHomePage
              render3dCanvas={(props) => (
                <Suspense
                  fallback={
                    <div className="flex h-full min-h-[440px] sm:min-h-[540px] flex-col items-center justify-center gap-3 bg-atelier-bg text-atelier-muted">
                      <Loader2 className="h-7 w-7 animate-spin text-atelier-brass" />
                      <span className="text-xs font-medium">
                        Đang dựng mô hình ghế 3D &amp; ánh sáng phòng chụp...
                      </span>
                    </div>
                  }
                >
                  <LazyAtelierCanvas {...props} />
                </Suspense>
              )}
            />
          }
        />
        <Route
          path="/admin/*"
          element={
            <Suspense
              fallback={
                <div className="flex min-h-screen items-center justify-center bg-atelier-bg text-atelier-ivory">
                  <Loader2 className="h-7 w-7 animate-spin text-atelier-brass mr-3" />
                  <span className="text-sm">Đang mở cổng quản trị xưởng...</span>
                </div>
              }
            >
              <LazyAdminPortal />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
