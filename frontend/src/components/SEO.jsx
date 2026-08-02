import { useEffect } from 'react';

const BASE_URL = 'https://www.home-nest.co.in';

export default function SEO({
  title = 'Home Nest | Homemade Foods, Herbal Soaps & Natural Products Online in India',
  description = 'Discover homemade foods, herbal soaps, spices, pickles, ready-to-cook products, and natural essentials from Home Nest. Fresh, authentic, and delivered across India.',
  keywords = 'Home Nest, Home Nest India, Homemade Products, Homemade Foods, Natural Products, Herbal Soap, Handmade Soap, Organic Soap, Traditional Indian Foods, Homemade Pickles, Indian Pickles, Spices, Masala Powder, Milagai Podi, Ready to Cook, Natural Skincare, Handcrafted Products, Healthy Homemade Food, Homemade Grocery, Indian Homemade Products, Chemical Free Soap, Natural Bath Soap, Traditional Recipes, Home Made Products Online, Buy Homemade Products Online, Authentic Homemade Food, Salem Homemade Products, Tamil Nadu Homemade Foods, Natural Living, Eco Friendly Products',
  canonicalPath = '',
  ogTitle = 'Home Nest | Homemade Foods & Herbal Soaps',
  ogDescription = 'Fresh homemade foods, handcrafted herbal soaps, traditional pickles, spices, and natural products delivered with quality and care.',
  ogImage = '/Home Nest.png',
  ogType = 'website',
  noindex = false,
  jsonLd = null,
}) {
  useEffect(() => {
    // 1. Update Title
    document.title = title;

    // Helper to update or create meta tags
    const updateMetaTag = (selector, attribute, attributeValue, content) => {
      let tag = document.head.querySelector(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, attributeValue);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content || '');
    };

    // 2. Standard Meta Tags
    updateMetaTag('meta[name="description"]', 'name', 'description', description);
    updateMetaTag('meta[name="keywords"]', 'name', 'keywords', keywords);
    updateMetaTag('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    // 3. Canonical URL
    const fullCanonicalUrl = canonicalPath ? `${BASE_URL}${canonicalPath}` : `${BASE_URL}${window.location.pathname}`;
    let canonicalLink = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', fullCanonicalUrl);

    // 4. Open Graph Tags
    const fullOgImage = ogImage.startsWith('http') ? ogImage : `${BASE_URL}${ogImage.startsWith('/') ? '' : '/'}${ogImage}`;
    updateMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', 'Home Nest');
    updateMetaTag('meta[property="og:title"]', 'property', 'og:title', ogTitle || title);
    updateMetaTag('meta[property="og:description"]', 'property', 'og:description', ogDescription || description);
    updateMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
    updateMetaTag('meta[property="og:url"]', 'property', 'og:url', fullCanonicalUrl);
    updateMetaTag('meta[property="og:image"]', 'property', 'og:image', fullOgImage);

    // 5. Twitter Card Tags
    updateMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    updateMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', ogTitle || title);
    updateMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', ogDescription || description);
    updateMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', fullOgImage);

    // 6. JSON-LD Structured Data
    const jsonLdId = 'seo-json-ld';
    let scriptTag = document.getElementById(jsonLdId);
    if (jsonLd) {
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = jsonLdId;
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.textContent = JSON.stringify(jsonLd);
    } else if (scriptTag) {
      scriptTag.remove();
    }

    return () => {
      const script = document.getElementById(jsonLdId);
      if (script) script.remove();
    };
  }, [title, description, keywords, canonicalPath, ogTitle, ogDescription, ogImage, ogType, noindex, jsonLd]);

  return null;
}
