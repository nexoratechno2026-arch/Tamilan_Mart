import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaWhatsapp, FaInstagram, FaFacebook } from 'react-icons/fa';
import { GiSolidLeaf } from 'react-icons/gi';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';
import { getCategories } from '../services/api';

const WHATSAPP_NUMBER = '919345121988';

const STATIC_CATEGORIES = [
  { name: 'Face Wash',        slug: 'face-wash' },
  { name: 'Hair Wash Powder', slug: 'hair-wash-powder' },
  { name: 'Health Mix',       slug: 'health-mix' },
  { name: 'Homemade Snacks',  slug: 'homemade-snacks' },
  { name: 'Honey',            slug: 'honey' },
  { name: 'Ready-to-Cook',    slug: 'ready-to-cook' },
  { name: 'Shampoo',          slug: 'shampoo' },
  { name: 'Soap',             slug: 'soap' },
  { name: 'Spices',           slug: 'spices' },
  { name: 'Tooth Brush',      slug: 'tooth-brush' },
];

export default function Footer() {
  const [categories, setCategories] = useState(STATIC_CATEGORIES);

  useEffect(() => {
    getCategories()
      .then(res => {
        if (res.data?.categories?.length > 0) {
          setCategories(res.data.categories);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="bg-dark text-white">
      {/* WhatsApp CTA Banner */}
      <div className="bg-primary py-4">
        <div className="section-padding flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-white text-center sm:text-left">
            <p className="font-bold text-lg">Have questions? Chat with us on WhatsApp!</p>
            <p className="text-primary-200 text-sm">We typically reply within 30 minutes.</p>
          </div>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            id="footer-whatsapp-cta"
            className="flex items-center gap-2 bg-white text-primary px-6 py-3 rounded-xl font-bold hover:bg-primary-50 transition-colors shrink-0"
          >
            <FaWhatsapp size={22} /> Chat on WhatsApp
          </a>
        </div>
      </div>

      {/* Main Footer */}
      <div className="section-padding py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <img 
                src="/Home Nest.png" 
                alt="Home Nest Logo" 
                className="h-10 md:h-12 w-auto object-contain hover:scale-105 transition-transform duration-300 brightness-110"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              <div className="hidden w-10 h-10 bg-primary rounded-xl items-center justify-center">
                <GiSolidLeaf className="text-white text-2xl" />
              </div>
              <div>
                <span className="block text-lg font-bold text-white">Home Nest</span>
                <span className="block text-xs text-gray-400">Pure Homemade. Naturally Yours.</span>
              </div>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed">
              Bringing you the finest homemade natural products crafted with love and tradition from the heart of Tamil Nadu.
            </p>
            <div className="flex gap-3 pt-2">
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer"
                 id="footer-whatsapp" className="w-9 h-9 bg-[#25D366] rounded-lg flex items-center justify-center hover:scale-110 transition-transform">
                <FaWhatsapp size={18} />
              </a>
              <a href="https://www.instagram.com/ecoheaven.store/" target="_blank" rel="noopener noreferrer"
                 id="footer-instagram" className="w-9 h-9 bg-gradient-to-br from-[#833AB4] via-[#FD1D1D] to-[#FCB045] rounded-lg flex items-center justify-center hover:scale-110 transition-transform">
                <FaInstagram size={18} />
              </a>
              <a href="http://facebook.com/profile.php?id=61592084324670&sk=directory_personal_details" target="_blank" rel="noopener noreferrer"
                 id="footer-facebook" className="w-9 h-9 bg-[#1877F2] rounded-lg flex items-center justify-center hover:scale-110 transition-transform">
                <FaFacebook size={18} />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-bold text-white mb-5 text-lg">Categories</h3>
            <ul className="space-y-2.5">
              {categories.map(cat => (
                <li key={cat.slug}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="text-gray-400 text-sm hover:text-secondary transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-white mb-5 text-lg">Quick Links</h3>
            <ul className="space-y-2.5">
              {[
                { label: 'Privacy Policy',    to: '/Privacy Policy.pdf', isExternal: true },
                { label: 'Terms & Conditions', to: '/Terms and Conditions.pdf', isExternal: true },
                { label: 'Refund Policy',     to: '/Refund Policy.pdf', isExternal: true },
                { label: 'My Orders',         to: '/orders' },
                { label: 'My Profile',        to: '/profile' },
                { label: 'Wishlist',          to: '/wishlist' },
              ].map(link => (
                <li key={link.label}>
                  {link.isExternal ? (
                    <a href={link.to} target="_blank" rel="noopener noreferrer" className="text-gray-400 text-sm hover:text-secondary transition-colors">
                      {link.label}
                    </a>
                  ) : (
                    <Link to={link.to} className="text-gray-400 text-sm hover:text-secondary transition-colors">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-white mb-5 text-lg">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <FiPhone className="text-secondary mt-0.5 shrink-0" size={16} />
                <span className="text-gray-400 text-sm">+91 93451 21988</span>
              </li>
              <li className="flex items-start gap-3">
                <FiMail className="text-secondary mt-0.5 shrink-0" size={16} />
                <a href="mailto:homenest082026@gmail.com" className="text-gray-400 text-sm hover:text-secondary transition-colors">homenest082026@gmail.com</a>
              </li>
              <li className="flex items-start gap-3">
                <FiMapPin className="text-secondary mt-1 shrink-0" size={16} />
                <span className="text-gray-400 text-sm leading-relaxed">
                  241, East Permanur,<br />
                  Anna Park Backside,<br />
                  Salem-7, Tamil Nadu, India
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 section-padding py-5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-gray-500 text-sm">© {new Date().getFullYear()} Home Nest. All rights reserved.</p>
          <p className="text-gray-600 text-xs">Made with 💚 in Tamil Nadu | Created By Nexora Techno</p>
        </div>
      </div>
    </footer>
  );
}


