import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@/validators/auth.schema';
import { useAppDispatch, useAuth } from '@/hooks/redux';
import { login } from '@/store/slices/authSlice';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants';
import notify from '@/helpers/notify';

const LoginPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status } = useAuth();
  const from = location.state?.from?.pathname || ROUTES.DASHBOARD;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    const result = await dispatch(login(values));
    if (login.fulfilled.match(result)) {
      const verified = result.payload?.user?.isEmailVerified;
      notify.success(verified ? 'Welcome back' : 'Please verify your email to continue');
      navigate(verified ? from : ROUTES.VERIFY_PENDING, { replace: true });
    } else {
      notify.error(result.payload || 'Login failed');
    }
  };

  return (
    <div className="auth-card">
      <h1 className="h3 mb-1">Sign in</h1>
      <p className="mb-4" style={{ color: 'var(--color-text-muted)' }}>
        Access your dashboard with your account credentials.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="d-flex justify-content-end mb-3">
          <Link to={ROUTES.FORGOT_PASSWORD} className="small">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" variant="brand" className="w-100" loading={status === 'loading'}>
          Sign in
        </Button>
      </form>
      <p className="text-center mt-4 mb-0 small" style={{ color: 'var(--color-text-muted)' }}>
        No account? <Link to={ROUTES.REGISTER}>Create one</Link>
      </p>
    </div>
  );
};

export default LoginPage;
