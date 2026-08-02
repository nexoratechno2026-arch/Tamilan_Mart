import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiFilter, FiGrid, FiList, FiChevronDown } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import SEO from '../components/SEO';
import { getProducts, getCategories } from '../services/api';

const SORT_OPTIONS = [
  { value: 'latest',     label: 'Latest' },
  { value: 'popular',    label: 'Most Popular' },
  { value: 'price_asc',  label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products,    setProducts]    = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [total,       setTotal]       = useState(0);
  const [page,        setPage]        = useState(1);
  const [filterOpen,  setFilterOpen]  = useState(false);

  const category = searchParams.get('category') || '';
  const sort     = searchParams.get('sort') || 'latest';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const limit = 12;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getProducts({ page, limit, category, sort, minPrice, maxPrice });
      setProducts(data.products || []);
      setTotal(data.total || 0);
    } catch {} finally { setLoading(false); }
  }, [page, category, sort, minPrice, maxPrice]);

  useEffect(() => {
    setPage(1);
  }, [category, sort, minPrice, maxPrice]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    getCategories().then(({ data }) => setCategories(data.categories || []));
  }, []);

  const setParam = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    setSearchParams(p);
  };

  const pages = Math.ceil(total / limit);

  const pageTitle = category
    ? `${category.charAt(0).toUpperCase() + category.slice(1)} – Pure Homemade Products | Home Nest`
    : 'Shop All Pure Homemade Products | Home Nest';

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': pageTitle,
    'numberOfItems': products.length,
    'itemListElement': products.map((prod, idx) => ({
      '@type': 'ListItem',
      'position': idx + 1,
      'name': prod.name,
      'url': `https://www.home-nest.co.in/product/${prod.id}`
    }))
  };

  return (
    <div className="section-padding py-10">
      <SEO
        title={pageTitle}
        description="Browse our range of pure homemade pickles, forest honey, cold pressed oils, and natural herbal care products collected directly from authentic makers."
        keywords="buy online homemade products, pure honey, authentic pickles, natural cold pressed oil, Tamil Nadu organic, Home Nest"
        canonicalPath="/products"
        jsonLd={itemListSchema}
      />
      <div className="flex flex-col md:flex-row gap-8">
        {/* ===== SIDEBAR ===== */}
        <aside className={`md:w-64 shrink-0 ${filterOpen ? '' : 'hidden md:block'}`}>
          <div className="card p-6 sticky top-24">
            <h2 className="font-bold text-dark text-lg mb-6">Filters</h2>

            {/* Categories */}
            <div className="mb-6">
              <h3 className="font-semibold text-dark mb-3">Category</h3>
              <div className="space-y-2">
                <button
                  onClick={() => setParam('category', '')}
                  className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${!category ? 'bg-primary text-white' : 'hover:bg-primary-50 text-gray-600'}`}
                >
                  All Products
                </button>
                {categories.map(c => (
                  <button
                    key={c.id}
                    id={`filter-cat-${c.slug}`}
                    onClick={() => setParam('category', c.slug)}
                    className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${category === c.slug ? 'bg-primary text-white' : 'hover:bg-primary-50 text-gray-600'}`}
                  >
                    {c.name} <span className="text-xs opacity-60">({c.product_count})</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="mb-6">
              <h3 className="font-semibold text-dark mb-3">Price Range</h3>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={e => setParam('minPrice', e.target.value)}
                  className="input-field text-sm py-2 px-3"
                  id="filter-min-price"
                />
                <span className="text-gray-400">–</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={e => setParam('maxPrice', e.target.value)}
                  className="input-field text-sm py-2 px-3"
                  id="filter-max-price"
                />
              </div>
            </div>

            {/* Clear Filters */}
            <button
              id="clear-filters-btn"
              onClick={() => setSearchParams({})}
              className="btn-secondary w-full py-2 text-sm"
            >
              Clear All Filters
            </button>
          </div>
        </aside>

        {/* ===== PRODUCTS ===== */}
        <div className="flex-1">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <button
                id="mobile-filter-btn"
                onClick={() => setFilterOpen(!filterOpen)}
                className="md:hidden flex items-center gap-2 btn-secondary py-2 px-4 text-sm"
              >
                <FiFilter size={14} /> Filters
              </button>
              <p className="text-gray-500 text-sm">{total} products found</p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-500">Sort:</label>
              <div className="relative">
                <select
                  id="sort-select"
                  value={sort}
                  onChange={e => setParam('sort', e.target.value)}
                  className="input-field py-2 px-3 text-sm pr-8 appearance-none"
                >
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={14} />
              </div>
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24">
              <p className="text-4xl mb-4">🌿</p>
              <p className="text-xl font-semibold text-dark mb-2">No products found</p>
              <p className="text-gray-500">Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: pages }).map((_, i) => (
                <button
                  key={i}
                  id={`page-btn-${i + 1}`}
                  onClick={() => setPage(i + 1)}
                  className={`w-10 h-10 rounded-xl font-semibold text-sm transition-colors ${page === i + 1 ? 'bg-primary text-white' : 'bg-white border border-gray-200 hover:border-primary text-dark'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


