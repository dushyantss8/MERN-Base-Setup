import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Camera, Trash2, Upload } from 'lucide-react';
import { useAppDispatch, useAuth } from '@/hooks/redux';
import { fetchMe } from '@/store/slices/authSlice';
import authApi from '@/api/auth.api';
import { Avatar, Breadcrumb, Button, Input } from '@/components/ui';
import { ROUTES } from '@/constants';
import notify from '@/helpers/notify';
import { resolveAssetUrl } from '@/utils/resolveAssetUrl';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 5 * 1024 * 1024;

const ProfilePage = () => {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: { name: user?.name || '' },
  });

  useEffect(() => {
    reset({ name: user?.name || '' });
  }, [user?.name, reset]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      await authApi.updateMe({ name: values.name });
      await dispatch(fetchMe());
      notify.success('Profile updated');
    } catch (error) {
      notify.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      notify.error('Please choose a JPEG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      notify.error('Image must be 5MB or smaller.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      await authApi.uploadAvatar(formData);
      await dispatch(fetchMe());
      notify.success('Profile picture updated');
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    } catch (error) {
      notify.error(error, 'Failed to upload profile picture');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setRemoving(true);
    try {
      await authApi.updateMe({ avatar: null });
      await dispatch(fetchMe());
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      notify.success('Profile picture removed');
    } catch (error) {
      notify.error(error);
    } finally {
      setRemoving(false);
    }
  };

  const displaySrc = previewUrl || resolveAssetUrl(user?.avatar);

  return (
    <div>
      <div className="app-page__header">
        <Breadcrumb items={[{ label: 'App', to: ROUTES.DASHBOARD }, { label: 'Profile' }]} />
        <h2 className="app-page__title h3">Profile</h2>
        <p className="app-page__desc">Update your public details and profile picture.</p>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="app-panel h-100">
            <h3 className="app-panel__title">Photo</h3>
            <p className="app-panel__desc">Shown in the workspace top bar and overview.</p>

            <div className="app-avatar-upload">
              <div className="app-avatar-upload__preview">
                <Avatar src={displaySrc} name={user?.name} size="xl" />
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_TYPES.join(',')}
                className="d-none"
                onChange={handleFileChange}
              />

              <div className="app-avatar-upload__actions">
                <Button
                  type="button"
                  variant="brand"
                  size="sm"
                  loading={uploading}
                  className="d-inline-flex align-items-center gap-2"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={15} />
                  {user?.avatar || previewUrl ? 'Change photo' : 'Upload photo'}
                </Button>
                {(user?.avatar || previewUrl) && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    loading={removing}
                    className="d-inline-flex align-items-center gap-2"
                    onClick={handleRemoveAvatar}
                  >
                    <Trash2 size={15} />
                    Remove
                  </Button>
                )}
              </div>
              <p className="app-avatar-upload__hint">
                <Camera size={12} className="me-1" style={{ verticalAlign: '-1px' }} />
                JPEG, PNG, WebP or GIF · max 5MB
              </p>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="app-panel">
            <h3 className="app-panel__title">Account details</h3>
            <p className="app-panel__desc">Your email is managed by authentication and cannot be changed here.</p>

            <form onSubmit={handleSubmit(onSubmit)}>
              <Input
                label="Full name"
                error={errors.name?.message}
                {...register('name', {
                  required: 'Name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' },
                })}
              />
              <Input label="Email" value={user?.email || ''} disabled readOnly />

              <div className="mb-4">
                <label className="form-label fw-semibold" htmlFor="role-display">
                  Role
                </label>
                <div>
                  <span
                    id="role-display"
                    className="badge rounded-pill px-3 py-2 text-capitalize"
                    style={{
                      background: 'var(--color-primary-soft)',
                      color: 'var(--color-primary)',
                      fontWeight: 600,
                    }}
                  >
                    {user?.role || 'user'}
                  </span>
                </div>
              </div>

              <Button type="submit" variant="brand" loading={loading} disabled={!isDirty}>
                Save changes
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
