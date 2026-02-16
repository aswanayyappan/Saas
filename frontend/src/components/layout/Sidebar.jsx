import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiGrid, FiPackage, FiShoppingBag, FiUsers, FiBarChart2, FiSettings, FiChevronLeft } from 'react-icons/fi';
import './Sidebar.css';

const Sidebar = ({ type = 'seller', collapsed, onToggle }) => {
    const sellerLinks = [
        { path: '/seller/dashboard', label: 'Dashboard', icon: <FiGrid /> },
        { path: '/seller/products', label: 'My Products', icon: <FiPackage /> },
        { path: '/seller/orders', label: 'Orders', icon: <FiShoppingBag /> },
    ];

    const adminLinks = [
        { path: '/admin/dashboard', label: 'Dashboard', icon: <FiBarChart2 /> },
        { path: '/admin/users', label: 'Users', icon: <FiUsers /> },
        { path: '/admin/products', label: 'Products', icon: <FiPackage /> },
        { path: '/admin/settings', label: 'Settings', icon: <FiSettings /> },
    ];

    const links = type === 'admin' ? adminLinks : sellerLinks;

    return (
        <motion.aside
            className={`sidebar glass ${collapsed ? 'collapsed' : ''}`}
            animate={{ width: collapsed ? 70 : 260 }}
            transition={{ duration: 0.2 }}
        >
            <button className="sidebar-toggle" onClick={onToggle}>
                <FiChevronLeft className={collapsed ? 'rotated' : ''} />
            </button>

            <nav className="sidebar-nav">
                {links.map((link) => (
                    <NavLink
                        key={link.path}
                        to={link.path}
                        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    >
                        <span className="sidebar-icon">{link.icon}</span>
                        {!collapsed && <span className="sidebar-label">{link.label}</span>}
                    </NavLink>
                ))}
            </nav>
        </motion.aside>
    );
};

export default Sidebar;
