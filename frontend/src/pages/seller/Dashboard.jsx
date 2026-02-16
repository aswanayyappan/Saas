import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPackage, FiDollarSign, FiShoppingBag, FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getMyProducts, createProduct, updateProduct, deleteProduct } from '../../services/productService';
import { getSellerOrders, updateOrderStatus } from '../../services/orderService';
import Sidebar from '../../components/layout/Sidebar';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Loader from '../../components/ui/Loader';
import './Dashboard.css';

const SellerDashboard = () => {
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [showProductModal, setShowProductModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [productForm, setProductForm] = useState({ name: '', description: '', price: '', stock: '', category: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [prodRes, ordRes] = await Promise.allSettled([getMyProducts(), getSellerOrders()]);
            if (prodRes.status === 'fulfilled') setProducts(prodRes.value.data.data || prodRes.value.data.products || []);
            if (ordRes.status === 'fulfilled') setOrders(ordRes.value.data.data || ordRes.value.data.orders || []);
        } catch { } finally {
            setLoading(false);
        }
    };

    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    const openCreate = () => {
        setEditingProduct(null);
        setProductForm({ name: '', description: '', price: '', stock: '', category: '' });
        setShowProductModal(true);
    };

    const openEdit = (product) => {
        setEditingProduct(product);
        setProductForm({
            name: product.name,
            description: product.description || '',
            price: product.price?.toString() || '',
            stock: product.stock?.toString() || '',
            category: product.category?._id || product.category || '',
        });
        setShowProductModal(true);
    };

    const handleSaveProduct = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...productForm, price: Number(productForm.price), stock: Number(productForm.stock) };
            if (editingProduct) {
                await updateProduct(editingProduct._id, payload);
                toast.success('Product updated!');
            } else {
                await createProduct(payload);
                toast.success('Product created!');
            }
            setShowProductModal(false);
            fetchData();
        } catch (err) {
            toast.error(err.message || 'Failed to save product');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this product?')) return;
        try {
            await deleteProduct(id);
            toast.success('Product deleted');
            fetchData();
        } catch (err) {
            toast.error(err.message || 'Failed to delete');
        }
    };

    const handleStatusUpdate = async (orderId, status) => {
        try {
            await updateOrderStatus(orderId, { status });
            toast.success('Order status updated');
            fetchData();
        } catch (err) {
            toast.error(err.message || 'Failed to update status');
        }
    };

    if (loading) return <div className="page-loader"><Loader size="lg" text="Loading dashboard..." /></div>;

    return (
        <div className="dashboard-layout">
            <Sidebar type="seller" collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />

            <div className="dashboard-main">
                <div className="dashboard-header">
                    <h1>Seller Dashboard</h1>
                    <Button variant="primary" icon={<FiPlus />} onClick={openCreate}>
                        Add Product
                    </Button>
                </div>

                {/* Stats */}
                <div className="stats-grid">
                    <motion.div className="stat-card glass-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="stat-icon violet"><FiPackage /></div>
                        <div>
                            <p className="stat-value">{products.length}</p>
                            <p className="stat-label">Products</p>
                        </div>
                    </motion.div>
                    <motion.div className="stat-card glass-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <div className="stat-icon cyan"><FiShoppingBag /></div>
                        <div>
                            <p className="stat-value">{orders.length}</p>
                            <p className="stat-label">Orders</p>
                        </div>
                    </motion.div>
                    <motion.div className="stat-card glass-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <div className="stat-icon emerald"><FiDollarSign /></div>
                        <div>
                            <p className="stat-value">${totalRevenue.toFixed(2)}</p>
                            <p className="stat-label">Revenue</p>
                        </div>
                    </motion.div>
                </div>

                {/* Products Table */}
                <div className="dashboard-section glass-card">
                    <h2>My Products</h2>
                    <div className="table-wrap">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map((product) => (
                                    <tr key={product._id}>
                                        <td className="product-name-cell">{product.name}</td>
                                        <td>${product.price?.toFixed(2)}</td>
                                        <td><Badge variant={product.stock > 0 ? 'success' : 'danger'}>{product.stock}</Badge></td>
                                        <td>
                                            <div className="table-actions">
                                                <button className="icon-btn" onClick={() => openEdit(product)}><FiEdit2 /></button>
                                                <button className="icon-btn danger" onClick={() => handleDelete(product._id)}><FiTrash2 /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Orders Table */}
                <div className="dashboard-section glass-card">
                    <h2>Recent Orders</h2>
                    <div className="table-wrap">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.slice(0, 10).map((order) => (
                                    <tr key={order._id}>
                                        <td className="mono">#{order._id?.slice(-8)}</td>
                                        <td>${order.totalAmount?.toFixed(2)}</td>
                                        <td>
                                            <Badge variant={order.status === 'delivered' ? 'success' : order.status === 'cancelled' ? 'danger' : 'warning'} dot>
                                                {order.status}
                                            </Badge>
                                        </td>
                                        <td>
                                            <select
                                                className="status-select"
                                                value={order.status}
                                                onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="processing">Processing</option>
                                                <option value="shipped">Shipped</option>
                                                <option value="delivered">Delivered</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Product Modal */}
            <Modal isOpen={showProductModal} onClose={() => setShowProductModal(false)} title={editingProduct ? 'Edit Product' : 'Create Product'}>
                <form onSubmit={handleSaveProduct}>
                    <Input label="Name" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required />
                    <Input label="Description" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} />
                    <div className="form-row">
                        <Input label="Price ($)" type="number" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required />
                        <Input label="Stock" type="number" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} required />
                    </div>
                    <Input label="Category ID" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} />
                    <Button type="submit" variant="primary" fullWidth loading={saving}>
                        {editingProduct ? 'Update Product' : 'Create Product'}
                    </Button>
                </form>
            </Modal>
        </div>
    );
};

export default SellerDashboard;
