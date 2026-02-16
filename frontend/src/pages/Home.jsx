import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiShoppingBag, FiTruck, FiShield, FiStar } from 'react-icons/fi';
import { getProducts } from '../services/productService';
import { getCategories } from '../services/categoryService';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Rating from '../components/ui/Rating';
import './Home.css';

const Home = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [prodRes, catRes] = await Promise.allSettled([
                    getProducts({ limit: 8 }),
                    getCategories(),
                ]);
                if (prodRes.status === 'fulfilled') setProducts(prodRes.value.data.data || prodRes.value.data.products || []);
                if (catRes.status === 'fulfilled') setCategories(catRes.value.data.data || catRes.value.data.categories || []);
            } catch {
                // Silently fail — show empty
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const features = [
        { icon: <FiShoppingBag />, title: 'Curated Selection', desc: 'Hand-picked products from verified sellers' },
        { icon: <FiTruck />, title: 'Fast Delivery', desc: 'Quick and reliable shipping worldwide' },
        { icon: <FiShield />, title: 'Secure Payments', desc: 'Powered by Stripe with buyer protection' },
        { icon: <FiStar />, title: 'Top Rated', desc: 'Community-driven reviews and ratings' },
    ];

    return (
        <div className="home">
            {/* Hero */}
            <section className="hero">
                <div className="hero-bg">
                    <div className="hero-orb hero-orb-1" />
                    <div className="hero-orb hero-orb-2" />
                    <div className="hero-grid-pattern" />
                </div>
                <div className="hero-content container">
                    <motion.div
                        className="hero-text"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="hero-badge">✨ New Platform Launch</span>
                        <h1 className="hero-title">
                            Discover Premium<br />
                            <span className="gradient-text">Products & Sellers</span>
                        </h1>
                        <p className="hero-subtitle">
                            A next-generation marketplace connecting you with the best sellers.
                            Shop with confidence, sell with ease.
                        </p>
                        <div className="hero-actions">
                            <Link to="/products">
                                <Button variant="primary" size="lg" icon={<FiArrowRight />}>
                                    Explore Products
                                </Button>
                            </Link>
                            <Link to="/register">
                                <Button variant="outline" size="lg">
                                    Become a Seller
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Features */}
            <section className="features container">
                <div className="features-grid">
                    {features.map((feat, i) => (
                        <motion.div
                            key={i}
                            className="feature-card glass-card"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <div className="feature-icon">{feat.icon}</div>
                            <h3>{feat.title}</h3>
                            <p>{feat.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Categories */}
            {categories.length > 0 && (
                <section className="section container">
                    <div className="section-header">
                        <h2 className="section-title">Browse <span className="gradient-text">Categories</span></h2>
                        <Link to="/products" className="section-link">View All <FiArrowRight /></Link>
                    </div>
                    <div className="categories-grid">
                        {categories.slice(0, 6).map((cat, i) => (
                            <motion.div
                                key={cat._id || i}
                                initial={{ opacity: 0, scale: 0.95 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <Link to={`/products?category=${cat._id}`} className="category-card glass-card">
                                    <span className="category-emoji">📦</span>
                                    <span className="category-name">{cat.name}</span>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </section>
            )}

            {/* Trending Products */}
            <section className="section container">
                <div className="section-header">
                    <h2 className="section-title">Trending <span className="gradient-text">Products</span></h2>
                    <Link to="/products" className="section-link">View All <FiArrowRight /></Link>
                </div>
                {loading ? (
                    <div className="products-grid">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="product-skeleton glass-card">
                                <div className="skeleton-img animate-shimmer" />
                                <div className="skeleton-text animate-shimmer" />
                                <div className="skeleton-text short animate-shimmer" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="products-grid">
                        {products.slice(0, 8).map((product, i) => (
                            <motion.div
                                key={product._id || i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <Link to={`/products/${product._id}`} className="product-card glass-card">
                                    <div className="product-img-wrap">
                                        <div className="product-img-placeholder">
                                            <FiShoppingBag />
                                        </div>
                                    </div>
                                    <div className="product-info">
                                        <h3 className="product-name">{product.name}</h3>
                                        <div className="product-meta">
                                            <Rating value={product.rating || 0} readonly size="sm" />
                                            <span className="product-price">${product.price?.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                )}
            </section>

            {/* CTA */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-card">
                        <div className="cta-orb" />
                        <h2>Ready to Start Selling?</h2>
                        <p>Join thousands of sellers on NovaMart and reach customers worldwide.</p>
                        <Link to="/register">
                            <Button variant="primary" size="lg">Get Started Free</Button>
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
