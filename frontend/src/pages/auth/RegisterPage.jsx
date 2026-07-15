import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '@/validators/auth.schema';
import { useAppDispatch, useAuth } from '@/hooks/redux';
import { register as registerUser } from '@/store/slices/authSlice';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants';
import notify from '@/helpers/notify';

const RegisterPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values) => {
    const { confirmPassword: _c, ...payload } = values;
    const result = await dispatch(registerUser(payload));
    if (registerUser.fulfilled.match(result)) {
      notify.success('Check your email to verify your account');
      navigate(ROUTES.VERIFY_PENDING);
    } else {
      notify.error(result.payload || 'Registration failed');
    }
  };

  return (
    <div className="auth-card">
      <h1 className="h3 mb-1">Create account</h1>
      <p className="mb-4" style={{ color: 'var(--color-text-muted)' }}>
        Start with a secure foundation — auth, theming, and app shell included.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="8+ chars with upper, lower, number, special"
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" variant="brand" className="w-100" loading={status === 'loading'}>
          Create account
        </Button>
      </form>
      <p className="text-center mt-4 mb-0 small" style={{ color: 'var(--color-text-muted)' }}>
        Already have an account? <Link to={ROUTES.LOGIN}>Sign in</Link>
      </p>
    </div>
  );
};

export default RegisterPage;
