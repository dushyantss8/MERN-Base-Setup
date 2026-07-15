import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import authApi from '@/api/auth.api';
import Button from '@/components/ui/Button';
import { useAppDispatch, useAuth } from '@/hooks/redux';
import { logout } from '@/store/slices/authSlice';
import { ROUTES } from '@/constants';
import notify from '@/helpers/notify';

const RESEND_COOLDOWN_SEC = 60;

const VerifyPendingPage = () => {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [secondsLeft]);

  const handleResend = useCallback(async () => {
    if (secondsLeft > 0 || sending) return;
    setSending(true);
    try {
      await authApi.resendVerification();
      notify.success('Verification email sent — check your inbox');
      setSecondsLeft(RESEND_COOLDOWN_SEC);
    } catch (error) {
      notify.error(error, 'Could not resend email');
    } finally {
      setSending(false);
    }
  }, [secondsLeft, sending]);

  const handleLogout = async () => {
    await dispatch(logout());
  };

  return (
    <div className="auth-card text-center">
      <div
        className="d-inline-flex align-items-center justify-content-center mb-3"
        style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          background: 'var(--color-primary-soft)',
          color: 'var(--color-primary)',
        }}
      >
        <Mail size={26} />
      </div>
      <h1 className="h3 mb-2">Verify your email</h1>
      <p className="mb-1" style={{ color: 'var(--color-text-muted)' }}>
        We sent a welcome email with a verification link to
      </p>
      <p className="fw-semibold mb-4">{user?.email}</p>
      <p className="small mb-4" style={{ color: 'var(--color-text-muted)' }}>
        Open the email and click <strong>Verify email &amp; continue</strong>. Until then, the dashboard stays locked.
        Check spam if you don’t see it.
      </p>

      <Button
        type="button"
        variant="brand"
        className="w-100 mb-2"
        loading={sending}
        disabled={secondsLeft > 0}
        onClick={handleResend}
      >
        {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : 'Resend verification email'}
      </Button>

      <p className="small mb-0 mt-3" style={{ color: 'var(--color-text-muted)' }}>
        Wrong account?{' '}
        <button type="button" className="btn btn-link p-0 align-baseline" onClick={handleLogout}>
          Sign out
        </button>
        {' · '}
        <Link to={ROUTES.HOME}>Back home</Link>
      </p>
    </div>
  );
};

export default VerifyPendingPage;
