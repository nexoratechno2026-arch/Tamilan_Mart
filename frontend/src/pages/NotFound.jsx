import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft } from 'react-icons/fi';
import { GiSolidLeaf } from 'react-icons/gi';
import SEO from '../components/SEO';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center text-center px-4">
      <SEO
        title="404 – Page Not Found | Home Nest"
        description="The requested page could not be found on Home Nest."
        noindex={true}
      />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <GiSolidLeaf className="text-primary-200 mx-auto mb-6 animate-float" size={80} />
        <h1 className="text-8xl font-black text-primary-100 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-dark mb-3">Page Not Found</h2>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">
          Oops! The page you're looking for doesn't exist. It might have been moved or deleted.
        </p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2">
          <FiArrowLeft /> Back to Home
        </Link>
      </motion.div>
    </div>
  );
}


