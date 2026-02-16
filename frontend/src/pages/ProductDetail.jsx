import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiShoppingCart, FiMinus, FiPlus, FiArrowLeft, FiShoppingBag } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getProduct } from '../services/productService';
import { addToCart } from '../services/cartService';
import { getProductReviews, addReview } from '../services/reviewService';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Rating from '../components/ui/Rating';
import Loader from '../components/ui/Loader';
import './ProductDetail.css';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, isCustomer } = useAuth();
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [addingToCart, setAddingToCart] = useState(false);
    const [reviewRating, setReviewRating] = useState(0);
    const [reviewComment, setReviewComment] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);

    useEffect(() => {
        fetchProduct();
        fetchReviews();
    }, [id]);

    const fetchProduct = async () => {
        setLoading(true);
        try {
            const { data } = await getProduct(id);
            setProduct(data.data || data.product || data);
        } catch {
            toast.error('Product not found');
            navigate('/products');
        } finally {
            setLoading(false);
        }
    };

    const fetchReviews = async () => {
        try {
            const { data } = await getProductReviews(id);
            setReviews(data.data || data.reviews || []);
        } catch {
            setReviews([]);
        }
    };

    const handleAddToCart = async () => {
        if (!isAuthenticated) {
            toast.error('Please login to add items to cart');
            navigate('/login');
            return;
        }
        setAddingToCart(true);
        try {
            await addToCart({ productId: product._id, quantity });
            toast.success('Added to cart!');
        } catch (err) {
            toast.error(err.message || 'Failed to add to cart');
        } finally {
            setAddingToCart(false);
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!reviewRating) return toast.error('Please select a rating');
        setSubmittingReview(true);
        try {
            await addReview(id, { rating: reviewRating, comment: reviewComment });
            toast.success('Review submitted!');
            setReviewRating(0);
            setReviewComment('');
            fetchReviews();
        } catch (err) {
            toast.error(err.message || 'Failed to submit review');
        } finally {
            setSubmittingReview(false);
        }
    };

    if (loading) return <div className="page-loader"><Loader size="lg" text="Loading product..." /></div>;
    if (!product) return null;

    return (
        <div className="product-detail container">
            <Link to="/products" className="back-link">
                <FiArrowLeft /> Back to Products
            </Link>

            <div className="detail-grid">
                {/* Image */}
                <motion.div
                    className="detail-image glass-card"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="detail-img-placeholder">
                        <FiShoppingBag />
                    </div>
                </motion.div>

                {/* Info */}
                <motion.div
                    className="detail-info"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <h1 className="detail-name">{product.name}</h1>
                    <div className="detail-rating-row">
                        <Rating value={product.rating || 0} readonly />
                        <span className="detail-reviews-count">
                            ({reviews.length} review{reviews.length !== 1 ? 's' : ''})
                        </span>
                    </div>
                    <p className="detail-price">${product.price?.toFixed(2)}</p>
                    <p className="detail-desc">{product.description}</p>

                    {product.stock > 0 ? (
                        <p className="detail-stock in-stock">In Stock ({product.stock} available)</p>
                    ) : (
                        <p className="detail-stock out-of-stock">Out of Stock</p>
                    )}

                    {/* Quantity & Add to Cart */}
                    <div className="detail-actions">
                        <div className="quantity-control">
                            <button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1}>
                                <FiMinus />
                            </button>
                            <span>{quantity}</span>
                            <button onClick={() => setQuantity(Math.min(product.stock || 10, quantity + 1))}>
                                <FiPlus />
                            </button>
                        </div>
                        <Button
                            variant="primary"
                            size="lg"
                            icon={<FiShoppingCart />}
                            onClick={handleAddToCart}
                            loading={addingToCart}
                            disabled={product.stock <= 0}
                        >
                            Add to Cart
                        </Button>
                    </div>

                    {product.category && (
                        <p className="detail-category">
                            Category: <Link to={`/products?category=${product.category._id || product.category}`}>
                                {product.category.name || product.category}
                            </Link>
                        </p>
                    )}
                </motion.div>
            </div>

            {/* Reviews Section */}
            <section className="reviews-section">
                <h2 className="reviews-title">Customer Reviews</h2>

                {isCustomer && (
                    <form className="review-form glass-card" onSubmit={handleReviewSubmit}>
                        <h3>Write a Review</h3>
                        <div className="review-rating-input">
                            <span>Your Rating:</span>
                            <Rating value={reviewRating} onChange={setReviewRating} size="lg" />
                        </div>
                        <textarea
                            placeholder="Share your thoughts about this product..."
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            className="review-textarea"
                            rows={3}
                        />
                        <Button type="submit" variant="primary" loading={submittingReview}>
                            Submit Review
                        </Button>
                    </form>
                )}

                <div className="reviews-list">
                    {reviews.length === 0 ? (
                        <p className="no-reviews">No reviews yet. Be the first!</p>
                    ) : (
                        reviews.map((review, i) => (
                            <div key={review._id || i} className="review-card glass-card">
                                <div className="review-header">
                                    <div className="review-avatar">
                                        {review.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                    </div>
                                    <div>
                                        <p className="review-author">{review.user?.name || 'Anonymous'}</p>
                                        <Rating value={review.rating} readonly size="sm" />
                                    </div>
                                </div>
                                <p className="review-comment">{review.comment}</p>
                            </div>
                        ))
                    )}
                </div>
            </section>
        </div>
    );
};

export default ProductDetail;
