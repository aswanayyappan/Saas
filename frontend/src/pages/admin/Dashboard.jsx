import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUsers, FiPackage, FiDollarSign, FiBarChart2, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getAllUsers, changeUserRole, deleteUser, getDashboard } from '../../services/adminService';
import Sidebar from '../../components/layout/Sidebar';
import Badge from '../../components/ui/Badge';
import Loader from '../../components/ui/Loader';
import './Dashboard.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState({ users: 0, products: 0, orders: 0, revenue: 0 });
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [dashRes, usersRes] = await Promise.allSettled([getDashboard(), getAllUsers()]);
            if (dashRes.status === 'fulfilled') {
                const d = dashRes.value.data.data || dashRes.value.data;
                setStats({
                    users: d.totalUsers || d.users || 0,
                    products: d.totalProducts || d.products || 0,
                    orders: d.totalOrders || d.orders || 0,
                    revenue: d.totalRevenue || d.revenue || 0,
                });
            }
            if (usersRes.status === 'fulfilled') setUsers(usersRes.value.data.data || usersRes.value.data.users || []);
        } catch { } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        try {
            await changeUserRole(userId, { role: newRole });
            toast.success('Role updated');
            fetchData();
        } catch (err) {
            toast.error(err.message || 'Failed to update role');
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Delete this user?')) return;
        try {
            await deleteUser(userId);
            toast.success('User deleted');
            fetchData();
        } catch (err) {
            toast.error(err.message || 'Failed to delete');
        }
    };

    if (loading) return <div className="page-loader"><Loader size="lg" text="Loading admin panel..." /></div>;

    const statCards = [
        { icon: <FiUsers />, value: stats.users, label: 'Users', color: 'violet' },
        { icon: <FiPackage />, value: stats.products, label: 'Products', color: 'cyan' },
        { icon: <FiBarChart2 />, value: stats.orders, label: 'Orders', color: 'amber' },
        { icon: <FiDollarSign />, value: `$${stats.revenue.toFixed(2)}`, label: 'Revenue', color: 'emerald' },
    ];

    const roleVariant = { customer: 'default', seller: 'primary', admin: 'danger' };

    return (
        <div className="dashboard-layout">
            <Sidebar type="admin" collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />

            <div className="dashboard-main">
                <div className="dashboard-header">
                    <h1>Admin Dashboard</h1>
                </div>

                {/* Stats */}
                <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                    {statCards.map((s, i) => (
                        <motion.div
                            key={i}
                            className="stat-card glass-card"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.08 }}
                        >
                            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
                            <div>
                                <p className="stat-value">{s.value}</p>
                                <p className="stat-label">{s.label}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Users Table */}
                <div className="dashboard-section glass-card">
                    <h2>Manage Users</h2>
                    <div className="table-wrap">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Change Role</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => (
                                    <tr key={u._id}>
                                        <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{u.name}</td>
                                        <td>{u.email}</td>
                                        <td>
                                            <Badge variant={roleVariant[u.role] || 'default'}>{u.role}</Badge>
                                        </td>
                                        <td>
                                            <select
                                                className="status-select"
                                                value={u.role}
                                                onChange={(e) => handleRoleChange(u._id, e.target.value)}
                                            >
                                                <option value="customer">Customer</option>
                                                <option value="seller">Seller</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </td>
                                        <td>
                                            <button className="icon-btn danger" onClick={() => handleDeleteUser(u._id)}>
                                                <FiTrash2 />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
