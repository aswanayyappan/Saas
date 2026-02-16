import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiShoppingCart, FiUser, FiSearch, FiMenu, FiX, FiLogOut, FiPackage, FiSettings, FiGrid, FiChevronDown } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, isAuthenticated, logout, isAdmin, isSeller } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchQuery, setSearchQuery] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const profileRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClick = (e) => {
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
        setProfileOpen(false);
    };

    const navLinks = [
        { path: '/', label: 'Home' },
        { path: '/products', label: 'Products' },
    ];

    return (
        <nav className="navbar glass">
            <div className="navbar-inner container">
                {/* Logo */}
                <Link to="/" className="navbar-logo">
                    <span className="logo-icon">⚡</span>
                    <span className="logo-text gradient-text">NovaMart</span>
                </Link>

                {/* Search */}
                <form className="navbar-search" onSubmit={handleSearch}>
                    <FiSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                    />
                </form>

                {/* Nav Links */}
                <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
                    {navLinks.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
                            onClick={() => setMenuOpen(false)}
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>

                {/* Actions */}
                <div className="navbar-actions">
                    {isAuthenticated ? (
                        <>
                            <Link to="/cart" className="nav-icon-btn" title="Cart">
                                <FiShoppingCart />
                            </Link>

                            <div className="profile-dropdown" ref={profileRef}>
                                <button
                                    className="profile-trigger"
                                    onClick={() => setProfileOpen(!profileOpen)}
                                >
                                    <div className="avatar">
                                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                    </div>
                                    <FiChevronDown className={`chevron ${profileOpen ? 'rotated' : ''}`} />
                                </button>

                                <AnimatePresence>
                                    {profileOpen && (
                                        <motion.div
                                            className="dropdown-menu glass"
                                            initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                            transition={{ duration: 0.15 }}
                                        >
                                            <div className="dropdown-header">
                                                <p className="dropdown-name">{user?.name}</p>
                                                <p className="dropdown-email">{user?.email}</p>
                                            </div>
                                            <div className="dropdown-divider" />
                                            <Link to="/profile" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                                                <FiUser /> Profile
                                            </Link>
                                            <Link to="/orders" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                                                <FiPackage /> Orders
                                            </Link>
                                            {isSeller && (
                                                <Link to="/seller/dashboard" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                                                    <FiGrid /> Seller Dashboard
                                                </Link>
                                            )}
                                            {isAdmin && (
                                                <Link to="/admin/dashboard" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                                                    <FiSettings /> Admin Panel
                                                </Link>
                                            )}
                                            <div className="dropdown-divider" />
                                            <button className="dropdown-item logout" onClick={handleLogout}>
                                                <FiLogOut /> Logout
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </>
                    ) : (
                        <div className="auth-buttons">
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="btn-register">Sign Up</Link>
                        </div>
                    )}

                    <button className="mobile-toggle" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <FiX /> : <FiMenu />}
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
