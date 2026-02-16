import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getCart, updateCartItem, removeCartItem, clearCart } from '../services/cartService';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import EmptyState from '../components/ui/EmptyState';
import './Cart.css';

const Cart = () => {
    const navigate = useNavigate();
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchCart(); }, []);

    const fetchCart = async () => {
        try {
            const { data } = await getCart();
            setCart(data.data || data.cart || data);
        } catch {
            setCart(null);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateQty = async (itemId, newQty) => {
        if (newQty < 1) return;
        try {
            await updateCartItem(itemId, { quantity: newQty });
            fetchCart();
        } catch (err) {
            toast.error(err.message || 'Failed to update');
        }
    };

    const handleRemove = async (itemId) => {
        try {
            await removeCartItem(itemId);
            toast.success('Item removed');
            fetchCart();
        } catch (err) {
            toast.error(err.message || 'Failed to remove');
        }
    };

    const handleClear = async () => {
        try {
            await clearCart();
            toast.success('Cart cleared');
            fetchCart();
        } catch (err) {
            toast.error(err.message || 'Failed to clear cart');
        }
    };

    if (loading) return <div className="page-loader"><Loader size="lg" text="Loading cart..." /></div>;

    const items = cart?.items || [];
    const total = items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);

    return (
        <div className="cart-page container">
            <h1 className="cart-title">Shopping Cart</h1>

            {items.length === 0 ? (
                <EmptyState
                    icon={FiShoppingBag}
                    title="Your Cart is Empty"
                    message="Browse our products and add items to your cart."
                    action={
                        <Link to="/products">
                            <Button variant="primary">Browse Products</Button>
                        </Link>
                    }
                />
            ) : (
                <div className="cart-layout">
                    <div className="cart-items">
                        {items.map((item, i) => (
                            <motion.div
                                key={item._id || i}
                                className="cart-item glass-card"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <div className="cart-item-img">
                                    <FiShoppingBag />
                                </div>
                                <div className="cart-item-info">
                                    <Link to={`/products/${item.product?._id || item.product}`} className="cart-item-name">
                                        {item.product?.name || item.name || 'Product'}
                                    </Link>
                                    <p className="cart-item-price">${(item.price || 0).toFixed(2)}</p>
                                </div>
                                <div className="cart-item-qty">
                                    <button onClick={() => handleUpdateQty(item._id, item.quantity - 1)}>
                                        <FiMinus />
                                    </button>
                                    <span>{item.quantity}</span>
                                    <button onClick={() => handleUpdateQty(item._id, item.quantity + 1)}>
                                        <FiPlus />
                                    </button>
                                </div>
                                <p className="cart-item-total">${((item.price || 0) * (item.quantity || 0)).toFixed(2)}</p>
                                <button className="cart-item-remove" onClick={() => handleRemove(item._id)}>
                                    <FiTrash2 />
                                </button>
                            </motion.div>
                        ))}

                        <div className="cart-actions-row">
                            <Button variant="ghost" onClick={handleClear} icon={<FiTrash2 />}>
                                Clear Cart
                            </Button>
                        </div>
                    </div>

                    <div className="cart-summary glass-card">
                        <h3>Order Summary</h3>
                        <div className="summary-row">
                            <span>Items ({items.length})</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                        <div className="summary-row">
                            <span>Shipping</span>
                            <span className="free-shipping">Free</span>
                        </div>
                        <div className="summary-divider" />
                        <div className="summary-row total">
                            <span>Total</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                        <Button
                            variant="primary"
                            size="lg"
                            fullWidth
                            icon={<FiArrowRight />}
                            onClick={() => navigate('/checkout')}
                        >
                            Proceed to Checkout
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Cart;
