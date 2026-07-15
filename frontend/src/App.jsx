import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAppSelector } from '@/hooks/redux';
import router from '@/routes';
import Loader from '@/components/ui/Loader';

const App = () => {
  const theme = useAppSelector((s) => s.theme.mode);
  const loader = useAppSelector((s) => s.loader.global);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <>
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: 'var(--color-surface)',
            color: 'var(--color-text)',
            border: '1px solid var(--color-border)',
          },
        }}
      />
      {loader && <Loader fullScreen />}
    </>
  );
};

export default App;
