import { useCallback, useState } from 'react';
import { format } from 'date-fns';
import { adminUsersApi } from '@/admin/api';
import DataTable from '@/admin/components/DataTable';
import StatusBadge from '@/admin/components/StatusBadge';
import ConfirmDialog from '@/admin/components/ConfirmDialog';
import notify from '@/helpers/notify';

const UsersPage = () => {
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((value) => value + 1), []);

  const fetchData = useCallback(
    async (params) => {
      const { data } = await adminUsersApi.list(params);
      return data.data;
    },
    [tick]
  );

  const runBulk = async (ids, action) => {
    setBusy(true);
    try {
      const { data } = await adminUsersApi.bulk({ ids, action });
      notify.success(`Bulk ${action} completed (${data.data.affected} affected)`);
      refresh();
    } catch (error) {
      notify.error(error, 'Bulk action failed');
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const runDelete = async (id) => {
    setBusy(true);
    try {
      await adminUsersApi.remove(id);
      notify.success('User deleted');
      refresh();
    } catch (error) {
      notify.error(error, 'Delete failed');
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const toggleStatus = async (user) => {
    setBusy(true);
    try {
      await adminUsersApi.update(user.id, { isActive: !user.isActive });
      notify.success(user.isActive ? 'User deactivated' : 'User activated');
      refresh();
    } catch (error) {
      notify.error(error, 'Update failed');
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.name}</div>
          <div className="small text-muted">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (row) => <StatusBadge label={row.role} />,
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => <StatusBadge active={row.isActive} />,
    },
    {
      key: 'isEmailVerified',
      label: 'Email',
      render: (row) => <StatusBadge label={row.isEmailVerified ? 'verified' : 'unverified'} />,
    },
    {
      key: 'createdAt',
      label: 'Joined',
      sortable: true,
      render: (row) => (
        <span className="small text-muted">
          {row.createdAt ? format(new Date(row.createdAt), 'MMM d, yyyy') : '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      width: 180,
      render: (row) => (
        <div className="d-flex gap-1">
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => setConfirm({ type: 'status', user: row })}
          >
            {row.isActive ? 'Deactivate' : 'Activate'}
          </button>
          {row.role !== 'super_admin' && (
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => setConfirm({ type: 'delete', user: row })}
            >
              Delete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Users</h1>
          <p>Search, filter, and manage platform users.</p>
        </div>
      </div>

      <DataTable
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Search by name or email…"
        filters={[
          {
            key: 'role',
            label: 'All roles',
            options: [
              { value: 'user', label: 'User' },
              { value: 'admin', label: 'Admin' },
            ],
          },
          {
            key: 'isActive',
            label: 'All statuses',
            parse: (value) => value === 'true',
            options: [
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' },
            ],
          },
        ]}
        bulkActions={[
          {
            key: 'activate',
            label: 'Activate',
            variant: 'btn-outline-success',
            onClick: (ids) => setConfirm({ type: 'bulk', action: 'activate', ids }),
          },
          {
            key: 'deactivate',
            label: 'Deactivate',
            variant: 'btn-outline-warning',
            onClick: (ids) => setConfirm({ type: 'bulk', action: 'deactivate', ids }),
          },
          {
            key: 'delete',
            label: 'Delete',
            variant: 'btn-outline-danger',
            onClick: (ids) => setConfirm({ type: 'bulk', action: 'delete', ids }),
          },
        ]}
      />

      <ConfirmDialog
        open={Boolean(confirm)}
        loading={busy}
        title={
          confirm?.type === 'delete'
            ? 'Delete user'
            : confirm?.type === 'bulk'
              ? `Bulk ${confirm.action}`
              : 'Update user status'
        }
        message={
          confirm?.type === 'delete'
            ? `Delete ${confirm.user?.name}? This cannot be undone.`
            : confirm?.type === 'bulk'
              ? `Apply “${confirm.action}” to ${confirm.ids?.length} selected users?`
              : `${confirm?.user?.isActive ? 'Deactivate' : 'Activate'} ${confirm?.user?.name}?`
        }
        confirmLabel={confirm?.type === 'delete' || confirm?.action === 'delete' ? 'Delete' : 'Confirm'}
        variant={confirm?.type === 'delete' || confirm?.action === 'delete' ? 'danger' : 'primary'}
        onClose={() => !busy && setConfirm(null)}
        onConfirm={() => {
          if (!confirm) return;
          if (confirm.type === 'delete') runDelete(confirm.user.id);
          else if (confirm.type === 'bulk') runBulk(confirm.ids, confirm.action);
          else if (confirm.type === 'status') toggleStatus(confirm.user);
        }}
      />
    </div>
  );
};

export default UsersPage;
