import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiFilter, FiShoppingBag, FiChevronDown } from 'react-icons/fi';
import { getProducts } from '../services/productService';
import { getCategories } from '../services/categoryService';
import Rating from '../components/ui/Rating';
import Loader from '../components/ui/Loader';
import EmptyState from '../components/ui/EmptyState';
import './Products.css';

const Products = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtersOpen, setFiltersOpen] = useState(false);

    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const sort = searchParams.get('sort') || '';
    const minPrice = searchParams.get('minPrice') || '';
    const maxPrice = searchParams.get('maxPrice') || '';

    useEffect(() => {
        fetchProducts();
    }, [search, category, sort, minPrice, maxPrice]);

    useEffect(() => {
        getCategories().then((res) => {
            setCategories(res.data.data || res.data.categories || []);
        }).catch(() => { });
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const params = {};
            if (search) params.search = search;
            if (category) params.category = category;
            if (sort) params.sort = sort;
            if (minPrice) params.minPrice = minPrice;
            if (maxPrice) params.maxPrice = maxPrice;
            const { data } = await getProducts(params);
            setProducts(data.data || data.products || []);
        } catch {
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const updateFilter = (key, value) => {
        const params = new URLSearchParams(searchParams);
        if (value) params.set(key, value);
        else params.delete(key);
        setSearchParams(params);
    };

    return (
        <div className="products-page container">
            {/* Header */}
            <div className="products-header">
                <h1 className="products-title">
                    {search ? `Results for "${search}"` : 'All Products'}
                </h1>
                <button className="filter-toggle" onClick={() => setFiltersOpen(!filtersOpen)}>
                    <FiFilter /> Filters <FiChevronDown className={filtersOpen ? 'rotated' : ''} />
                </button>
            </div>

            <div className="products-layout">
                {/* Sidebar Filters */}
                <aside className={`filters-sidebar glass-card ${filtersOpen ? 'open' : ''}`}>
                    <div className="filter-group">
                        <h4 className="filter-label">Search</h4>
                        <div className="filter-search">
                            <FiSearch />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={search}
                                onChange={(e) => updateFilter('search', e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="filter-group">
                        <h4 className="filter-label">Category</h4>
                        <div className="filter-options">
                            <button
                                className={`filter-chip ${!category ? 'active' : ''}`}
                                onClick={() => updateFilter('category', '')}
                            >
                                All
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat._id}
                                    className={`filter-chip ${category === cat._id ? 'active' : ''}`}
                                    onClick={() => updateFilter('category', cat._id)}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="filter-group">
                        <h4 className="filter-label">Price Range</h4>
                        <div className="price-inputs">
                            <input
                                type="number"
                                placeholder="Min"
                                value={minPrice}
                                onChange={(e) => updateFilter('minPrice', e.target.value)}
                                className="price-input"
                            />
                            <span className="price-separator">–</span>
                            <input
                                type="number"
                                placeholder="Max"
                                value={maxPrice}
                                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                                className="price-input"
                            />
                        </div>
                    </div>

                    <div className="filter-group">
                        <h4 className="filter-label">Sort By</h4>
                        <select
                            value={sort}
                            onChange={(e) => updateFilter('sort', e.target.value)}
                            className="filter-select"
                        >
                            <option value="">Default</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                            <option value="newest">Newest First</option>
                            <option value="rating">Top Rated</option>
                        </select>
                    </div>
                </aside>

                {/* Products Grid */}
                <div className="products-main">
                    {loading ? (
                        <div className="products-loader">
                            <Loader size="lg" text="Loading products..." />
                        </div>
                    ) : products.length === 0 ? (
                        <EmptyState
                            icon={FiShoppingBag}
                            title="No Products Found"
                            message="Try adjusting your filters or search terms."
                        />
                    ) : (
                        <div className="products-grid-page">
                            {products.map((product, i) => (
                                <motion.div
                                    key={product._id || i}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.03 }}
                                >
                                    <Link to={`/products/${product._id}`} className="product-card glass-card">
                                        <div className="product-img-wrap">
                                            <div className="product-img-placeholder">
                                                <FiShoppingBag />
                                            </div>
                                        </div>
                                        <div className="product-info">
                                            <h3 className="product-name">{product.name}</h3>
                                            <p className="product-desc">{product.description?.slice(0, 60)}</p>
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
                </div>
            </div>
        </div>
    );
};

export default Products;
