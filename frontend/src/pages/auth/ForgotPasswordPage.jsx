import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema } from '@/validators/auth.schema';
import authApi from '@/api/auth.api';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants';
import notify from '@/helpers/notify';
import { useState } from 'react';

const ForgotPasswordPage = () => {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async ({ email }) => {
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      notify.success('If that email exists, a reset link was sent');
    } catch (error) {
      notify.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h1 className="h3 mb-1">Reset password</h1>
      <p className="mb-4" style={{ color: 'var(--color-text-muted)' }}>
        Enter your email and we will send a secure reset link.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
        <Button type="submit" variant="brand" className="w-100" loading={loading}>
          Send reset link
        </Button>
      </form>
      <p className="text-center mt-4 mb-0 small">
        <Link to={ROUTES.LOGIN}>Back to sign in</Link>
      </p>
    </div>
  );
};

export default ForgotPasswordPage;
