import { Breadcrumb, ThemeToggle } from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { setDenseMode, setLanguage } from '@/store/slices/settingsSlice';
import { ROUTES } from '@/constants';

const SettingsPage = () => {
  const dispatch = useAppDispatch();
  const settings = useAppSelector((s) => s.settings);

  return (
    <div>
      <div className="app-page__header">
        <Breadcrumb items={[{ label: 'App', to: ROUTES.DASHBOARD }, { label: 'Settings' }]} />
        <h2 className="app-page__title h3">Settings</h2>
        <p className="app-page__desc">Control appearance and workspace preferences for your account.</p>
      </div>

      <div className="row g-4" style={{ maxWidth: 720 }}>
        <div className="col-12">
          <div className="app-panel">
            <h3 className="app-panel__title">Appearance</h3>
            <p className="app-panel__desc">Switch between light and dark themes. You can also change this from the account menu.</p>

            <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap">
              <div>
                <p className="fw-semibold mb-0">Theme</p>
                <p className="small mb-0" style={{ color: 'var(--color-text-muted)' }}>
                  Applies across marketing and app pages
                </p>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="app-panel">
            <h3 className="app-panel__title">Preferences</h3>
            <p className="app-panel__desc">Language and density options persist to this browser.</p>

            <div className="mb-4">
              <label className="form-label fw-semibold" htmlFor="language">
                Language
              </label>
              <select
                id="language"
                className="form-select form-control-brand"
                value={settings.language}
                onChange={(e) => dispatch(setLanguage(e.target.value))}
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
              </select>
            </div>

            <div className="form-check form-switch d-flex align-items-center gap-2 ps-0">
              <input
                className="form-check-input ms-0 me-2"
                type="checkbox"
                role="switch"
                id="dense"
                checked={settings.denseMode}
                onChange={(e) => dispatch(setDenseMode(e.target.checked))}
                style={{ width: '2.5rem', height: '1.3rem' }}
              />
              <div>
                <label className="form-check-label fw-semibold" htmlFor="dense">
                  Dense mode
                </label>
                <p className="small mb-0" style={{ color: 'var(--color-text-muted)' }}>
                  Tighten spacing in lists and data-heavy views
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
