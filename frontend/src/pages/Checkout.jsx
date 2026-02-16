import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiCreditCard, FiMapPin } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { getCart } from '../services/cartService';
import { createOrder } from '../services/orderService';
import { createCheckoutSession } from '../services/paymentService';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import './Checkout.css';

const Checkout = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [placing, setPlacing] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState(0);

    useEffect(() => {
        getCart()
            .then(({ data }) => setCart(data.data || data.cart || data))
            .catch(() => { toast.error('Failed to load cart'); navigate('/cart'); })
            .finally(() => setLoading(false));
    }, []);

    const items = cart?.items || [];
    const total = items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
    const addresses = user?.addresses || [];

    const handlePlaceOrder = async () => {
        if (addresses.length === 0) {
            toast.error('Please add an address in your profile first');
            return;
        }
        setPlacing(true);
        try {
            const { data } = await createOrder({
                shippingAddress: addresses[selectedAddress],
            });
            const order = data.data || data.order || data;

            // Try Stripe checkout
            try {
                const { data: sessionData } = await createCheckoutSession({ orderId: order._id });
                if (sessionData.url) {
                    window.location.href = sessionData.url;
                    return;
                }
            } catch {
                // Stripe may not be configured; proceed without payment
            }

            toast.success('Order placed successfully!');
            navigate('/orders');
        } catch (err) {
            toast.error(err.message || 'Failed to place order');
        } finally {
            setPlacing(false);
        }
    };

    if (loading) return <div className="page-loader"><Loader size="lg" text="Loading checkout..." /></div>;

    return (
        <div className="checkout-page container">
            <h1 className="checkout-title">Checkout</h1>

            <div className="checkout-layout">
                {/* Shipping */}
                <div className="checkout-section glass-card">
                    <h2><FiMapPin /> Shipping Address</h2>
                    {addresses.length === 0 ? (
                        <p className="no-address">
                            No addresses found. <a href="/profile">Add one in your profile.</a>
                        </p>
                    ) : (
                        <div className="address-list">
                            {addresses.map((addr, i) => (
                                <label key={i} className={`address-option ${selectedAddress === i ? 'selected' : ''}`}>
                                    <input
                                        type="radio"
                                        name="address"
                                        checked={selectedAddress === i}
                                        onChange={() => setSelectedAddress(i)}
                                    />
                                    <div className="address-details">
                                        <p className="address-line">{addr.street}</p>
                                        <p className="address-city">{addr.city}, {addr.state} {addr.zipCode}</p>
                                        <p className="address-country">{addr.country}</p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    )}
                </div>

                {/* Order Summary */}
                <div className="checkout-summary glass-card">
                    <h2>Order Summary</h2>
                    <div className="checkout-items">
                        {items.map((item, i) => (
                            <div key={i} className="checkout-item">
                                <span className="checkout-item-name">
                                    {item.product?.name || item.name} × {item.quantity}
                                </span>
                                <span>${((item.price || 0) * (item.quantity || 0)).toFixed(2)}</span>
                            </div>
                        ))}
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
                        icon={<FiCreditCard />}
                        onClick={handlePlaceOrder}
                        loading={placing}
                        disabled={items.length === 0}
                    >
                        Place Order & Pay
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
