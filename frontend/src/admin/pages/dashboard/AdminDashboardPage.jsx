import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { adminDashboardApi } from '@/admin/api';
import StatCard from '@/admin/components/StatCard';
import AdminChart from '@/admin/components/AdminChart';
import StatusBadge from '@/admin/components/StatusBadge';
import notify from '@/helpers/notify';

const AdminDashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [registrations, setRegistrations] = useState(null);
  const [byRole, setByRole] = useState(null);
  const [byStatus, setByStatus] = useState(null);
  const [activity, setActivity] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        const [
          statsRes,
          registrationsRes,
          roleRes,
          statusRes,
          activityRes,
          recentRes,
        ] = await Promise.all([
          adminDashboardApi.getStats(),
          adminDashboardApi.getRegistrationChart({ days: 30 }),
          adminDashboardApi.getUsersByRoleChart(),
          adminDashboardApi.getUsersByStatusChart(),
          adminDashboardApi.getActivityChart({ days: 14 }),
          adminDashboardApi.getRecentRegistrations({ limit: 8 }),
        ]);

        if (!mounted) return;

        setStats(statsRes.data.data.stats);
        setRegistrations(registrationsRes.data.data.chart);
        setByRole(roleRes.data.data.chart);
        setByStatus(statusRes.data.data.chart);
        setActivity(activityRes.data.data.chart);
        setRecent(recentRes.data.data.users || []);
      } catch (error) {
        notify.error(error, 'Failed to load dashboard');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-secondary" />
        <p className="mt-3 text-muted mb-0">Loading dashboard…</p>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Platform overview and system activity.</p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard label="Total Users" value={stats?.totalUsers ?? 0} icon="people" hint="All registered accounts" />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard label="Active Users" value={stats?.activeUsers ?? 0} icon="person-check" hint="Currently active" />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            label="New Users (7d)"
            value={stats?.newUsersLast7Days ?? 0}
            icon="person-plus"
            hint={`${stats?.newUsersToday ?? 0} today`}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            label="Revenue"
            value={`$${(stats?.revenue ?? 0).toLocaleString()}`}
            icon="currency-dollar"
            hint="Placeholder metric"
          />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard label="Total Orders" value={stats?.totalOrders ?? 0} icon="bag" hint="Placeholder metric" />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            label="Verified Users"
            value={stats?.verifiedUsers ?? 0}
            icon="envelope-check"
            hint="Email verified"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            label="New Users (30d)"
            value={stats?.newUsersLast30Days ?? 0}
            icon="graph-up"
            hint="Last 30 days"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            label="System Memory"
            value={`${stats?.system?.memoryUsageMb ?? 0} MB`}
            icon="cpu"
            hint={`Uptime ${Math.floor((stats?.system?.uptimeSeconds || 0) / 60)} min`}
          />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-xl-8">
          {registrations && (
            <AdminChart
              type="line"
              title="User Registrations (30 days)"
              labels={registrations.labels}
              values={registrations.values}
            />
          )}
        </div>
        <div className="col-12 col-md-6 col-xl-4">
          {byRole && (
            <AdminChart type="doughnut" title="Users by Role" labels={byRole.labels} values={byRole.values} />
          )}
        </div>
        <div className="col-12 col-md-6 col-xl-4">
          {byStatus && (
            <AdminChart type="pie" title="Users by Status" labels={byStatus.labels} values={byStatus.values} />
          )}
        </div>
        <div className="col-12 col-xl-8">
          {activity && (
            <AdminChart
              type="bar"
              title="Activity Overview (14 days)"
              labels={activity.labels}
              datasets={activity.datasets}
            />
          )}
        </div>
      </div>

      <div className="admin-card">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h6 mb-0">Recent Registrations</h2>
        </div>
        {recent.length === 0 ? (
          <div className="admin-empty py-4">
            <i className="bi bi-inbox" />
            <p className="mb-0">No recent registrations.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((user) => (
                  <tr key={user.id}>
                    <td className="fw-semibold">{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <StatusBadge label={user.role} />
                    </td>
                    <td>
                      <StatusBadge active={user.isActive} />
                    </td>
                    <td className="text-muted small">
                      {user.createdAt ? format(new Date(user.createdAt), 'MMM d, yyyy') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
