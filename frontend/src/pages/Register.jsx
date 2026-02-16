import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import './Auth.css';

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(form);
            toast.success('Account created!');
            navigate('/');
        } catch (err) {
            setError(err.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-gradient-panel">
                <motion.div
                    className="auth-panel-content"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <h2>Join NovaMart</h2>
                    <p>Create an account to start shopping or selling on our platform.</p>
                    <div className="auth-orb auth-orb-1" />
                    <div className="auth-orb auth-orb-2" />
                </motion.div>
            </div>

            <motion.div
                className="auth-form-panel"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="auth-form-wrap">
                    <h1 className="auth-title">Create Account</h1>
                    <p className="auth-subtitle">Fill in your details to get started</p>

                    {error && <div className="auth-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <Input
                            label="Full Name"
                            type="text"
                            name="name"
                            icon={<FiUser />}
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                        <Input
                            label="Email"
                            type="email"
                            name="email"
                            icon={<FiMail />}
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            required
                        />
                        <Input
                            label="Password"
                            type="password"
                            name="password"
                            icon={<FiLock />}
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            required
                        />

                        <div className="role-selector">
                            <label className="role-label">I want to:</label>
                            <div className="role-options">
                                <button
                                    type="button"
                                    className={`role-option ${form.role === 'customer' ? 'active' : ''}`}
                                    onClick={() => setForm({ ...form, role: 'customer' })}
                                >
                                    🛍️ Shop
                                </button>
                                <button
                                    type="button"
                                    className={`role-option ${form.role === 'seller' ? 'active' : ''}`}
                                    onClick={() => setForm({ ...form, role: 'seller' })}
                                >
                                    🏪 Sell
                                </button>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            fullWidth
                            loading={loading}
                            icon={<FiArrowRight />}
                        >
                            Create Account
                        </Button>
                    </form>

                    <p className="auth-switch">
                        Already have an account? <Link to="/login">Sign In</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
