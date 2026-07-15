import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resetPasswordSchema } from '@/validators/auth.schema';
import authApi from '@/api/auth.api';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants';
import notify from '@/helpers/notify';

const ResetPasswordPage = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = async (values) => {
    if (!token) {
      notify.error('Reset token is missing');
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword({ token, password: values.password });
      notify.success('Password updated');
      navigate(ROUTES.LOGIN);
    } catch (error) {
      notify.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h1 className="h3 mb-1">Choose a new password</h1>
      <p className="mb-4" style={{ color: 'var(--color-text-muted)' }}>
        Use a strong password you have not used elsewhere.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input label="New password" type="password" error={errors.password?.message} {...register('password')} />
        <Input
          label="Confirm password"
          type="password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" variant="brand" className="w-100" loading={loading}>
          Update password
        </Button>
      </form>
      <p className="text-center mt-4 mb-0 small">
        <Link to={ROUTES.LOGIN}>Back to sign in</Link>
      </p>
    </div>
  );
};

export default ResetPasswordPage;
