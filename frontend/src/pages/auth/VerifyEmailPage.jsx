import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import authApi from '@/api/auth.api';
import Loader from '@/components/ui/Loader';
import { useAppDispatch, useAuth } from '@/hooks/redux';
import { fetchMe } from '@/store/slices/authSlice';
import { ROUTES, STORAGE_KEYS } from '@/constants';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { storage } from '@/utils/storage';

const VerifyEmailPage = () => {
  const [params] = useSearchParams();
  const token = params.get('token');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const run = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Verification token is missing.');
        return;
      }
      try {
        const { data } = await authApi.verifyEmail(token);
        const verifiedUser = data?.data?.user;
        if (verifiedUser && isAuthenticated) {
          storage.set(STORAGE_KEYS.USER, verifiedUser);
          await dispatch(fetchMe());
        } else if (verifiedUser) {
          // Persist verified user hint for next login display
          storage.set(STORAGE_KEYS.USER, verifiedUser);
        }
        setStatus('success');
        setMessage('Your email has been verified. You can continue to your dashboard.');
        if (isAuthenticated) {
          window.setTimeout(() => navigate(ROUTES.DASHBOARD, { replace: true }), 1200);
        }
      } catch (error) {
        setStatus('error');
        setMessage(getApiErrorMessage(error, 'Verification failed.'));
      }
    };
    run();
  }, [token, dispatch, isAuthenticated, navigate]);

  return (
    <div className="auth-card text-center">
      <h1 className="h3 mb-3">Email verification</h1>
      {status === 'loading' && <Loader />}
      {status !== 'loading' && (
        <>
          <p style={{ color: status === 'success' ? 'var(--color-success)' : 'var(--color-danger)' }}>{message}</p>
          {status === 'success' ? (
            <Link to={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.LOGIN} className="btn btn-brand mt-2">
              {isAuthenticated ? 'Go to dashboard' : 'Continue to sign in'}
            </Link>
          ) : (
            <div className="d-flex flex-column gap-2 mt-2">
              <Link to={ROUTES.VERIFY_PENDING} className="btn btn-brand">
                Resend verification
              </Link>
              <Link to={ROUTES.LOGIN} className="btn btn-ghost">
                Back to sign in
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default VerifyEmailPage;
