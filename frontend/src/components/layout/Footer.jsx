import { Link } from 'react-router-dom';
import { FiGithub, FiTwitter, FiInstagram } from 'react-icons/fi';
import './Footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-inner container">
                <div className="footer-grid">
                    <div className="footer-brand">
                        <Link to="/" className="footer-logo">
                            <span>⚡</span>
                            <span className="gradient-text">NovaMart</span>
                        </Link>
                        <p className="footer-desc">
                            Premium marketplace powered by microservices. Shop, sell, and scale with confidence.
                        </p>
                    </div>

                    <div className="footer-links-group">
                        <h4 className="footer-heading">Shop</h4>
                        <Link to="/products" className="footer-link">All Products</Link>
                        <Link to="/products?sort=newest" className="footer-link">New Arrivals</Link>
                        <Link to="/products?sort=popular" className="footer-link">Trending</Link>
                    </div>

                    <div className="footer-links-group">
                        <h4 className="footer-heading">Account</h4>
                        <Link to="/profile" className="footer-link">My Profile</Link>
                        <Link to="/orders" className="footer-link">Orders</Link>
                        <Link to="/cart" className="footer-link">Cart</Link>
                    </div>

                    <div className="footer-links-group">
                        <h4 className="footer-heading">Connect</h4>
                        <div className="footer-socials">
                            <a href="#" className="social-link"><FiGithub /></a>
                            <a href="#" className="social-link"><FiTwitter /></a>
                            <a href="#" className="social-link"><FiInstagram /></a>
                        </div>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} NovaMart. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
