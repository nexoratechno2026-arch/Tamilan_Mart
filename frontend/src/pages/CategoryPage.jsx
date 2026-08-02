import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import SEO from '../components/SEO';
import { getProducts, getCategoryBySlug } from '../services/api';

export default function CategoryPage() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([getCategoryBySlug(slug), getProducts({ category: slug, limit: 50 })])
      .then(([c, p]) => {
        setCategory(c.data.category);
        setProducts(p.data.products || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  const catTitle = category ? `${category.name} – Pure Homemade Products | Home Nest` : `${slug.charAt(0).toUpperCase() + slug.slice(1)} – Home Nest`;
  const catDesc = category?.description || `Explore our range of authentic pure homemade ${slug} products delivered across Tamil Nadu.`;

  const categoryJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'Home',
        'item': 'https://www.home-nest.co.in/'
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': 'Products',
        'item': 'https://www.home-nest.co.in/products'
      },
      {
        '@type': 'ListItem',
        'position': 3,
        'name': category?.name || slug,
        'item': `https://www.home-nest.co.in/category/${slug}`
      }
    ]
  };

  return (
    <div className="section-padding py-10">
      <SEO
        title={catTitle}
        description={catDesc}
        keywords={`${category?.name || slug}, homemade ${category?.name || slug}, Tamil Nadu natural products, Home Nest`}
        canonicalPath={`/category/${slug}`}
        jsonLd={categoryJsonLd}
      />
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-400 mb-6">
        <Link to="/" className="hover:text-primary">Home</Link> &rsaquo; <Link to="/products" className="hover:text-primary">Products</Link>
        {category && <> &rsaquo; <span className="text-dark font-medium">{category.name}</span></>}
      </nav>

      {/* Header */}
      {category && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden mb-10">
          <div className="relative h-48 md:h-64 bg-hero-gradient flex items-end p-8">
            <div className="absolute inset-0 opacity-20">
              <img src={category.image_url} alt={category.name} className="w-full h-full object-cover" />
            </div>
            <div className="relative z-10">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{category.name}</h1>
              <p className="text-white/80">{category.description}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Products */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {loading
          ? Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)
          : products.length === 0
            ? <div className="col-span-4 text-center py-20 text-gray-500">No products found in this category.</div>
            : products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)
        }
      </div>
    </div>
  );
}


