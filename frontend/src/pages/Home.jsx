import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiArrowRight, 
  FiStar, 
  FiShield, 
  FiTruck, 
  FiAward, 
  FiHeart, 
  FiChevronLeft, 
  FiChevronRight,
  FiClock
} from 'react-icons/fi';
import { GiSolidLeaf, GiHoneycomb, GiPlantSeed } from 'react-icons/gi';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import StarRating from '../components/StarRating';
import { getFeatured, getBestsellers, getNewArrivals, getTrending, getCategories, formatImageUrl } from '../services/api';

const fadeUp = { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6 } };

const STATIC_REVIEWS = [
  { name: 'Priya K.', location: 'Chennai', rating: 5, text: 'The Raw Forest Honey is absolutely pure and delicious! I can taste the difference from store-bought brand honey. Will definitely order again.' },
  { name: 'Rajan M.', location: 'Coimbatore', rating: 5, text: 'The Brahmi hair oil is fantastic. My hair fall reduced significantly in just 3 weeks. Very highly recommend!' },
  { name: 'Sundari V.', location: 'Madurai', rating: 5, text: 'Authentic mango pickle just like my grandmother used to make. The flavour is perfect and the packaging is great.' },
  { name: 'Karthik R.', location: 'Salem', rating: 5, text: 'Cold pressed groundnut oil has amazing aroma. My family loved cooking with it. Very happy with the quality.' },
];

const WHY_CHOOSE = [
  { icon: <GiSolidLeaf size={32} />, title: '100% Natural', desc: 'No artificial colours, flavours, or preservatives. Pure natural goodness in every product.' },
  { icon: <GiHoneycomb size={32} />, title: 'Homemade Quality', desc: 'Made in small batches by local artisans using traditional recipes passed down through generations.' },
  { icon: <FiTruck size={32} />, title: 'Only for Tamil Nadu', desc: 'Fast and safe delivery to your doorstep across all districts of Tamil Nadu.' },
  { icon: <FiShield size={32} />, title: 'Quality Assured', desc: 'Every product is carefully inspected and packed hygienically before dispatch.' },
  { icon: <FiAward size={32} />, title: 'Best Value', desc: 'Direct from makers to you — no middlemen, which means better prices and fresher products.' },
  { icon: <FiHeart size={32} />, title: 'Made with Love', desc: 'Each product carries the warmth and care of Tamil Nadu\'s rich culinary heritage.' },
];

const STATIC_FALLBACK_SLIDES = [
  {
    title: "Pure Raw Forest Honey",
    highlight: "Freshly Harvested",
    description: "100% unheated, unfiltered wild honey collected from pristine forest beehives in the hills of Tamil Nadu.",
    image: "https://images.unsplash.com/photo-1587049352851-8d4e89133924?w=800",
    link: "/category/natural-honey",
    tag: "100% Pure • 10% OFF",
    cta: "Shop Honey"
  },
  {
    title: "Traditional Homemade Pickles",
    highlight: "Grandma's Secret Recipe",
    description: "Sun-matured raw mango and garlic pickles prepared with wood-pressed pure gingelly oil and aromatic spices.",
    image: "https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=800",
    link: "/category/homemade-pickles",
    tag: "Wood-Pressed Oil • 100% Preservative-Free",
    cta: "Explore Pickles"
  },
  {
    title: "Wood Pressed Healthy Oils",
    highlight: "Pure Nutrient Extracts",
    description: "Cold-pressed wood-churned (chekku) groundnut, coconut, and sesame oils retaining raw nutritional goodness.",
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800",
    link: "/category/cold-pressed-oils",
    tag: "Heart Healthy • Fresh Sun-Dried Seeds",
    cta: "Browse Oils"
  },
  {
    title: "Organic Salem Turmeric",
    highlight: "High Curcumin Content",
    description: "Sun-dried and stone-ground organic turmeric powder with maximum natural healing and antiseptic properties.",
    image: "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=800",
    link: "/category/organic-turmeric",
    tag: "100% Organic • Farm Direct",
    cta: "Shop Turmeric"
  }
];

export default function Home() {
  const navigate = useNavigate();
  const [featured,    setFeatured]    = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [trending,    setTrending]    = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [loading,     setLoading]     = useState(true);

  // Carousel State
  const [currentSlide, setCurrentSlide] = useState(0);
  const [failedImages, setFailedImages] = useState({});
  // Countdown State
  const [timeLeft, setTimeLeft] = useState({ hours: 8, minutes: 42, seconds: 15 });

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [f, b, n, t, c] = await Promise.all([
          getFeatured(), 
          getBestsellers(), 
          getNewArrivals(), 
          getTrending(), 
          getCategories()
        ]);
        setFeatured(f.data.products || []);
        setBestsellers(b.data.products || []);
        setNewArrivals(n.data.products || []);
        setTrending(t.data.products || []);
        setCategories(c.data.categories || []);
      } catch (err) { 
        console.error(err); 
      } finally { 
        setLoading(false); 
      }
    };
    loadAll();
  }, []);

  // Dynamically map actual products from database to hero banner slides
  const catalogProducts = featured.length > 0 ? featured : bestsellers;
  const dynamicSlides = catalogProducts.slice(0, 5).map((p) => {
    const sellingPrice = p.selling_price || (p.price - (p.price * (p.discount_percent || 0) / 100)).toFixed(2);
    return {
      id: p.id,
      title: p.name,
      highlight: p.category_name || (p.weight ? `${p.weight}` : 'Native Special'),
      description: p.short_description || p.description || 'Authentic traditional South Indian product made with natural ingredients.',
      image: formatImageUrl(p.image_url),
      link: `/product/${p.id}`,
      tag: p.discount_percent > 0 ? `Special Deal • ${p.discount_percent}% OFF` : '100% Authentic Product',
      cta: `Buy Now — ₹${sellingPrice}`
    };
  });

  const activeSlides = dynamicSlides.length > 0 ? dynamicSlides : STATIC_FALLBACK_SLIDES;

  // Slide rotation timer
  useEffect(() => {
    if (activeSlides.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % activeSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let s = prev.seconds - 1;
        let m = prev.minutes;
        let h = prev.hours;
        if (s < 0) {
          s = 59;
          m -= 1;
        }
        if (m < 0) {
          m = 59;
          h -= 1;
        }
        if (h < 0) {
          h = 23;
          m = 59;
          s = 59;
        }
        return { hours: h, minutes: m, seconds: s };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((currentSlide + 1) % activeSlides.length);
  const prevSlide = () => setCurrentSlide((currentSlide - 1 + activeSlides.length) % activeSlides.length);

  return (
    <div className="bg-[#F8FFF4] min-h-screen">
      
      {/* ===== HERO CAROUSEL BANNER ===== */}
      <section className="relative overflow-hidden h-[60vh] md:h-[70vh] bg-hero-gradient flex items-center">
        
        {/* Navigation Arrows */}
        <button 
          onClick={prevSlide}
          className="absolute left-4 z-20 p-2 md:p-3 rounded-full bg-black/20 text-white hover:bg-black/40 transition-colors hidden md:block"
        >
          <FiChevronLeft size={24} />
        </button>
        <button 
          onClick={nextSlide}
          className="absolute right-4 z-20 p-2 md:p-3 rounded-full bg-black/20 text-white hover:bg-black/40 transition-colors hidden md:block"
        >
          <FiChevronRight size={24} />
        </button>

        {/* Carousel Content */}
        <div className="w-full h-full relative">
          <AnimatePresence mode="wait">
            {activeSlides.map((slide, idx) => (
              idx === currentSlide && (
                <motion.div 
                  key={slide.id || idx}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="absolute inset-0 flex items-center justify-between section-padding py-10 w-full h-full"
                >
                  <div className="max-w-xl z-10 text-white select-none">
                    <span className="inline-block bg-accent/95 text-dark text-xs uppercase px-3 py-1.5 rounded-md font-bold mb-4 tracking-wide shadow-sm animate-pulse">
                      {slide.tag}
                    </span>
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-4">
                      {slide.title} <br />
                      <span className="text-secondary brightness-110">{slide.highlight}</span>
                    </h1>
                    <p className="text-white/85 text-sm md:text-base lg:text-lg mb-8 max-w-lg">
                      {slide.description}
                    </p>
                    <div className="flex gap-4">
                      <Link 
                        to={slide.link}
                        className="btn-accent sm:px-6 px-4 sm:py-3 py-2 rounded-xl font-bold flex items-center gap-2 hover:shadow-glow text-sm sm:text-base"
                      >
                        {slide.cta} <FiArrowRight />
                      </Link>
                      <button 
                        onClick={() => document.getElementById('categories-strip').scrollIntoView({ behavior: 'smooth' })}
                        className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white sm:px-6 px-4 sm:py-3 py-2 rounded-xl font-semibold transition-all text-sm sm:text-base"
                      >
                        All Categories
                      </button>
                    </div>
                  </div>

                  {/* Floating Carousel Image (Desktop only) */}
                  <div className="hidden lg:block relative w-[400px] h-[400px] shrink-0 mr-10 z-10">
                    <div className="w-full h-full rounded-full overflow-hidden border-8 border-white/10 shadow-2xl relative bg-primary-800 flex items-center justify-center">
                      <img 
                        src={failedImages[idx] ? 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800' : slide.image} 
                        alt={slide.title} 
                        onError={() => setFailedImages(prev => ({ ...prev, [idx]: true }))}
                        className="w-full h-full object-cover" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-dark/30 to-transparent pointer-events-none" />
                    </div>
                  </div>
                </motion.div>
              )
            ))}
          </AnimatePresence>
        </div>

        {/* Carousel Indicators */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {activeSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`w-3 h-3 rounded-full transition-all ${i === currentSlide ? 'bg-accent w-6' : 'bg-white/50'}`}
            />
          ))}
        </div>
      </section>

      {/* ===== CIRCULAR CATEGORIES NAV STRIP (Amazon Style) ===== */}
      <section id="categories-strip" className="bg-white py-6 shadow-sm border-b border-gray-100 overflow-x-auto">
        <div className="section-padding flex justify-start lg:justify-center items-center gap-6 md:gap-10 min-w-max mx-auto">
          {loading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="skeleton w-16 h-16 rounded-full" />
                <div className="skeleton h-3 w-16" />
              </div>
            ))
          ) : (
            categories.slice(0, 10).map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="flex flex-col items-center gap-1 group cursor-pointer transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-2 border-gray-100 group-hover:border-primary group-hover:shadow-md transition-all bg-primary-50 flex items-center justify-center">
                  <img 
                    src={formatImageUrl(cat.image_url)} 
                    alt={cat.name} 
                    onError={(e) => { 
                      e.target.onerror = null;
                      e.target.src = 'https://placehold.co/100x100/e6f4ea/2D6A4F?text=' + encodeURIComponent(cat.name.slice(0, 8)); 
                    }}
                    className="w-full h-full object-cover" 
                  />
                </div>
                <span className="text-[11px] md:text-xs font-bold text-gray-700 group-hover:text-primary transition-colors text-center max-w-[80px]">
                  {cat.name.replace('Homemade ', '').replace('Organic ', '').replace('Cold Pressed ', '').replace('Handmade ', '')}
                </span>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* ===== DEAL OF THE DAY COUNTDOWN BANNER (High Conversion) ===== */}
      <section className="py-12 bg-gradient-to-r from-amber-50 to-orange-100 section-padding">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-3">
            <span className="bg-red-600 text-white font-extrabold text-[10px] md:text-xs uppercase px-2.5 py-1.5 rounded shadow-sm tracking-wider animate-pulse flex items-center gap-1">
              <FiClock /> Deal of the Day
            </span>
            <h2 className="text-xl md:text-2xl font-black text-dark">Saver Special Deals</h2>
          </div>
          {/* Countdown Clock */}
          <div className="flex items-center gap-2.5">
            <span className="text-xs md:text-sm font-semibold text-gray-600">Offer ends in:</span>
            <div className="flex gap-1.5 font-bold text-xs md:text-sm">
              <span className="bg-dark text-white px-2 py-1 rounded min-w-[28px] text-center shadow">
                {String(timeLeft.hours).padStart(2, '0')}
              </span>
              <span className="text-dark font-black text-sm">:</span>
              <span className="bg-dark text-white px-2 py-1 rounded min-w-[28px] text-center shadow">
                {String(timeLeft.minutes).padStart(2, '0')}
              </span>
              <span className="text-dark font-black text-sm">:</span>
              <span className="bg-dark text-white px-2 py-1 rounded min-w-[28px] text-center shadow">
                {String(timeLeft.seconds).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {loading
            ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
            : bestsellers.slice(0, 4).map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))
          }
        </div>
      </section>

      {/* ===== BESTSELLERS ===== */}
      <ProductSection
        id="bestsellers-section"
        label="Top Seller Choices"
        title="Bestselling Natural Foods"
        desc="Our most popular traditional products loved by hundreds of families."
        products={bestsellers}
        loading={loading}
        linkTo="/products?sort=popular"
      />

      {/* ===== NEW ARRIVALS ===== */}
      <ProductSection
        id="new-arrivals-section"
        label="Just Added"
        title="Fresh New Additions"
        desc="Explore our newly launched homemade health products and snacks."
        products={newArrivals}
        loading={loading}
        linkTo="/products?sort=latest"
        bg="bg-primary-50"
      />

      {/* ===== TRENDING ===== */}
      <ProductSection
        id="trending-section"
        label="Hot Trends"
        title="Trending This Week"
        desc="High demand native products currently flying off our kitchen shelves."
        products={trending}
        loading={loading}
        linkTo="/products"
      />

      {/* ===== WHY CHOOSE US ===== */}
      <section className="py-20 section-padding bg-primary relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.05),transparent)] pointer-events-none" />
        <motion.div {...fadeUp} className="text-center mb-12">
          <p className="text-secondary font-bold mb-2">Our Pure Promise</p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">Why Choose Eco Heaven?</h2>
          <p className="text-white/70 max-w-xl mx-auto text-sm md:text-base">We bridge local organic artisans directly with your home. 100% natural, hygienic, and traditional.</p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
          {WHY_CHOOSE.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-6 text-white hover:bg-white/20 transition-all hover:shadow-lg"
            >
              <div className="text-accent mb-4">{item.icon}</div>
              <h3 className="font-extrabold text-lg mb-2">{item.title}</h3>
              <p className="text-white/75 text-sm leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>



      {/* ===== CTA BANNER ===== */}
      <section className="section-padding pb-20">
        <motion.div {...fadeUp} className="bg-hero-gradient rounded-3xl p-10 md:p-16 text-center relative overflow-hidden shadow-xl">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-5 left-10 w-40 h-40 bg-secondary rounded-full blur-2xl" />
            <div className="absolute bottom-5 right-10 w-60 h-60 bg-primary-700 rounded-full blur-2xl" />
          </div>
          <div className="relative z-10">
            <GiSolidLeaf className="text-secondary mx-auto mb-4" size={48} />
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">Start Your Natural Journey Today</h2>
            <p className="text-white/80 mb-8 max-w-lg mx-auto text-sm md:text-base">Swap chemically processed products with healthy native homemade foods.</p>
            <button
              id="cta-shop-now"
              onClick={() => navigate('/products')}
              className="bg-accent text-white px-10 py-4 rounded-xl font-bold hover:bg-accent-dark transition-colors inline-flex items-center gap-2 text-lg shadow-md"
            >
              Shop All Products <FiArrowRight />
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

// Reusable product section component
function ProductSection({ id, label, title, desc, products, loading, linkTo, bg = '' }) {
  return (
    <section id={id} className={`py-16 section-padding ${bg}`}>
      <motion.div {...fadeUp} className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <p className="text-primary-500 text-xs font-bold uppercase tracking-wider mb-1.5">{label}</p>
          <h2 className="section-title mb-2">{title}</h2>
          <p className="text-gray-500 text-sm max-w-xl">{desc}</p>
        </div>
        <Link to={linkTo} className="btn-secondary shrink-0 text-xs px-4 py-2 font-bold rounded-lg border border-gray-300">
          View All <FiArrowRight className="inline ml-1" />
        </Link>
      </motion.div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {loading
          ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
          : products.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)
        }
      </div>
    </section>
  );
}
