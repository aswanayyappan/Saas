import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPackage, FiEye } from 'react-icons/fi';
import { getMyOrders } from '../services/orderService';
import Badge from '../components/ui/Badge';
import Loader from '../components/ui/Loader';
import EmptyState from '../components/ui/EmptyState';
import './Orders.css';

const statusVariant = {
    pending: 'warning',
    processing: 'info',
    shipped: 'primary',
    delivered: 'success',
    cancelled: 'danger',
};

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState(null);

    useEffect(() => {
        getMyOrders()
            .then(({ data }) => setOrders(data.data || data.orders || []))
            .catch(() => setOrders([]))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="page-loader"><Loader size="lg" text="Loading orders..." /></div>;

    return (
        <div className="orders-page container">
            <h1 className="orders-title">My Orders</h1>

            {orders.length === 0 ? (
                <EmptyState
                    icon={FiPackage}
                    title="No Orders Yet"
                    message="Start shopping to see your orders here."
                    action={<Link to="/products"><button className="btn btn-primary btn-md">Browse Products</button></Link>}
                />
            ) : (
                <div className="orders-list">
                    {orders.map((order, i) => (
                        <motion.div
                            key={order._id || i}
                            className="order-card glass-card"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                        >
                            <div className="order-header" onClick={() => setExpanded(expanded === order._id ? null : order._id)}>
                                <div className="order-id">
                                    <span className="order-label">Order</span>
                                    <span className="order-number">#{order._id?.slice(-8)}</span>
                                </div>
                                <div className="order-header-right">
                                    <Badge variant={statusVariant[order.status] || 'default'} dot>
                                        {order.status}
                                    </Badge>
                                    <span className="order-total">${order.totalAmount?.toFixed(2)}</span>
                                    <FiEye className={`expand-icon ${expanded === order._id ? 'active' : ''}`} />
                                </div>
                            </div>

                            {expanded === order._id && (
                                <motion.div
                                    className="order-details"
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <div className="order-items">
                                        {(order.items || []).map((item, j) => (
                                            <div key={j} className="order-item">
                                                <span className="order-item-name">{item.product?.name || item.name || 'Product'}</span>
                                                <span className="order-item-qty">×{item.quantity}</span>
                                                <span className="order-item-price">${((item.price || 0) * (item.quantity || 0)).toFixed(2)}</span>
                                            </div>
                                        ))}
                                    </div>
                                    {order.shippingAddress && (
                                        <div className="order-shipping">
                                            <p className="shipping-label">Shipping to:</p>
                                            <p>{order.shippingAddress.street}, {order.shippingAddress.city}</p>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Orders;
