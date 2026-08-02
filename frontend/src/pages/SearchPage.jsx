import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import SEO from '../components/SEO';
import { searchProducts } from '../services/api';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';

  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (!q) { setResults([]); setSearched(false); return; }
    setLoading(true);
    searchProducts(q)
      .then(({ data }) => { setResults(data.products || []); setSearched(true); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [q]);

  return (
    <div className="section-padding py-10">
      <SEO
        title={q ? `Search for "${q}" – Home Nest` : 'Search Products – Home Nest'}
        description={`Search results for ${q} on Home Nest. 100% natural homemade products.`}
        canonicalPath="/search"
        noindex={true}
      />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <FiSearch className="text-primary" size={24} />
          <h1 className="section-title">Search Results</h1>
        </div>
        {q && <p className="text-gray-500">Showing results for: <strong className="text-dark">"{q}"</strong> — {results.length} products found</p>}
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : !searched ? (
        <div className="text-center py-24">
          <FiSearch size={64} className="text-gray-300 mx-auto mb-4" />
          <p className="text-xl font-semibold text-dark mb-2">Start Searching</p>
          <p className="text-gray-500">Use the search bar in the navigation to find products.</p>
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-4xl mb-4">🌿</p>
          <p className="text-xl font-semibold text-dark mb-2">No results found</p>
          <p className="text-gray-500">Try different keywords or browse our categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {results.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </div>
  );
}


