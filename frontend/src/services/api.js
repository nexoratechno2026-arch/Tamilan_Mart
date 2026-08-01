import { 
  isMock, 
  auth as fbAuth, 
  db as fbDb, 
  seedMockData, 
  mockAuthService, 
  mockDbService 
} from './firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  updatePassword as fbUpdatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect
} from 'firebase/auth';
import { 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where 
} from 'firebase/firestore';

// ==========================================
// SEED DATA FOR HOME NEST
// ==========================================

const SEED_CATEGORIES = [
  { id: 1, name: 'Face Wash', slug: 'face-wash', description: 'Natural herbal face wash products.', image_url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400', product_count: 1 },
  { id: 2, name: 'Hair Wash Powder', slug: 'hair-wash-powder', description: 'Traditional hair wash powder made from herbal extracts.', image_url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=400', product_count: 1 },
  { id: 3, name: 'Health Mix', slug: 'health-mix', description: 'Nutritious health mix powders for daily energy.', image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400', product_count: 2 },
  { id: 4, name: 'Homemade Snacks', slug: 'homemade-snacks', description: 'Authentic traditional homemade snacks.', image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400', product_count: 1 },
  { id: 5, name: 'Honey', slug: 'honey', description: 'Raw, unprocessed honey sourced from local bee farms.', image_url: 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?w=400', product_count: 1 },
  { id: 6, name: 'Ready-to-Cook', slug: 'ready-to-cook', description: 'Convenient traditional ready-to-cook mixes.', image_url: 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=400', product_count: 1 },
  { id: 7, name: 'Shampoo', slug: 'shampoo', description: 'Herbal natural shampoos for hair care.', image_url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=400', product_count: 1 },
  { id: 8, name: 'Soap', slug: 'soap', description: 'Natural handmade soaps with herbal extracts.', image_url: 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=400', product_count: 3 },
  { id: 9, name: 'Spices', slug: 'spices', description: 'Pure organic spices sourced directly from farms.', image_url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400', product_count: 4 },
  { id: 10, name: 'Tooth Brush', slug: 'tooth-brush', description: 'Eco-friendly neem and bamboo toothbrushes.', image_url: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=400', product_count: 1 }
];

const SEED_PRODUCTS = [
  {
    id: 1,
    category_id: 5,
    category_name: 'Honey',
    name: 'Raw Forest Honey',
    slug: 'raw-forest-honey',
    short_description: 'Pure unprocessed raw honey collected from forest beehives.',
    description: 'Our Raw Forest Honey is collected directly from pristine forest beehives located in the hills of Tamil Nadu.',
    ingredients: 'Pure wild honey (100%)',
    health_benefits: 'Boosts immunity, rich in antioxidants, natural energy source.',
    usage_instructions: 'Consume 1–2 teaspoons daily on empty stomach or mix with warm water.',
    weight: '500g',
    price: 420.00,
    discount_percent: 10,
    stock: 80,
    image_url: 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=600&q=80',
    image_url_2: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=600&q=80',
    image_url_3: 'https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Delivered within 5–7 business days.',
    return_policy: 'No returns for opened products.',
    is_featured: 1,
    is_bestseller: 1,
    is_new_arrival: 0,
    is_trending: 1,
    avg_rating: 4.8,
    review_count: 42
  },
  {
    id: 2,
    category_id: 8,
    category_name: 'Soap',
    name: 'Red Wine Soap',
    slug: 'red-wine-soap',
    short_description: 'Luxury artisanal soap infused with real red wine antioxidants.',
    description: 'Nourishing handcrafted bar soap made with red wine extract and natural coconut oil base for glowing skin.',
    ingredients: 'Red wine extract, coconut oil, shea butter, essential oils.',
    health_benefits: 'Rich in antioxidants, rejuvenates skin, deeply moisturising.',
    usage_instructions: 'Lather gently on face and body daily.',
    weight: '100g',
    price: 120.00,
    discount_percent: 33,
    stock: 50,
    image_url: 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?auto=format&fit=crop&w=600&q=80',
    image_url_2: 'https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=600&q=80',
    image_url_3: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Delivered in eco-friendly packaging.',
    return_policy: 'Non-returnable.',
    is_featured: 1,
    is_bestseller: 1,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.5,
    review_count: 15
  },
  {
    id: 3,
    category_id: 9,
    category_name: 'Spices',
    name: 'Murungai Keerai Podi',
    slug: 'murungai-keerai-podi',
    short_description: 'Nutritious drumstick leaf rice powder prepared with authentic spices.',
    description: 'Traditional drumstick (moringa) leaf podi prepared using sun-dried organic moringa leaves and roasted lentils.',
    ingredients: 'Organic drumstick leaves, urad dal, chana dal, red chilli, garlic, salt, asafoetida.',
    health_benefits: 'Rich in iron, calcium, and vitamins. Boosts hemoglobin.',
    usage_instructions: 'Mix 1 tbsp with hot steamed rice and sesame oil or ghee.',
    weight: '100g',
    price: 60.00,
    discount_percent: 0,
    stock: 100,
    image_url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
    image_url_2: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Delivered in airtight ziplock pack.',
    return_policy: 'Food product, non-returnable.',
    is_featured: 0,
    is_bestseller: 0,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.7,
    review_count: 12
  },
  {
    id: 4,
    category_id: 9,
    category_name: 'Spices',
    name: 'Karuveppilai Powder (Curry Leaf Podi)',
    slug: 'karuveppilai-powder',
    short_description: 'Aromatic curry leaf rice powder made with roasted spices.',
    description: 'Made from fresh farm curry leaves stone-ground with lentils and spices. Excellent for hair health and digestion.',
    ingredients: 'Curry leaves, urad dal, pepper, cumin, tamarind, red chilli, salt.',
    health_benefits: 'Improves digestion, promotes hair health, prevents premature greying.',
    usage_instructions: 'Mix with rice and ghee, or use as side dish for idli and dosa.',
    weight: '100g',
    price: 60.00,
    discount_percent: 0,
    stock: 120,
    image_url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
    image_url_2: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Delivered in moisture-proof pouch.',
    return_policy: 'Non-returnable.',
    is_featured: 0,
    is_bestseller: 0,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.8,
    review_count: 18
  },
  {
    id: 5,
    category_id: 9,
    category_name: 'Spices',
    name: 'Paruppu Podi (பருப்பு பொடி)',
    slug: 'paruppu-podi',
    short_description: 'Traditional roasted lentil rice mix podi for hot rice.',
    description: 'Golden roasted lentil spice mix prepared according to grandmother\'s authentic Tamil recipe.',
    ingredients: 'Toor dal, chana dal, roasted gram, garlic, red chilli, pepper, salt, asafoetida.',
    health_benefits: 'High protein content, easy to digest, traditional comfort food.',
    usage_instructions: 'Serve with hot steamed rice and generous ghee.',
    weight: '100g',
    price: 60.00,
    discount_percent: 0,
    stock: 150,
    image_url: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=600&q=80',
    image_url_2: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Delivered in airtight pack.',
    return_policy: 'Non-returnable.',
    is_featured: 1,
    is_bestseller: 1,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.9,
    review_count: 22
  },
  {
    id: 6,
    category_id: 4,
    category_name: 'Homemade Snacks',
    name: 'Homemade Mango Pickle',
    slug: 'homemade-mango-pickle',
    short_description: 'Traditional spicy raw mango pickle prepared with gingelly oil.',
    description: 'Prepared using traditional recipes passed down through generations. Sourced from organic fresh green mangoes and matured under the sun.',
    ingredients: 'Raw mango, gingelly oil, chilli powder, fenugreek, mustard, salt, asafoetida.',
    health_benefits: 'Rich in Vitamin C, aids digestion.',
    usage_instructions: 'Best served with rice, curd rice, or roti.',
    weight: '250g',
    price: 180.00,
    discount_percent: 15,
    stock: 120,
    image_url: 'https://images.unsplash.com/photo-1626200419199-391ae4be7a41?auto=format&fit=crop&w=600&q=80',
    image_url_2: 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Delivered in airtight jar.',
    return_policy: 'No returns on food items.',
    is_featured: 1,
    is_bestseller: 1,
    is_new_arrival: 0,
    is_trending: 1,
    avg_rating: 4.7,
    review_count: 28
  },
  {
    id: 7,
    category_id: 2,
    category_name: 'Hair Wash Powder',
    name: 'Amla & Brahmi Hair Powder',
    slug: 'amla-brahmi-hair-powder',
    short_description: 'Herbal hair wash powder with amla, brahmi, and shikakai.',
    description: 'Traditional hair care blend of natural herbs sun-dried and stone-ground.',
    ingredients: 'Amla, Brahmi, Shikakai, Reetha, Hibiscus, Fenugreek.',
    health_benefits: 'Reduces hair fall, controls dandruff, natural hair conditioner.',
    usage_instructions: 'Mix with water to make a paste, apply on scalp, rinse after 15 mins.',
    weight: '100g',
    price: 95.00,
    discount_percent: 10,
    stock: 180,
    image_url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80',
    image_url_2: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Delivered in paper pack.',
    return_policy: 'No returns on personal care.',
    is_featured: 0,
    is_bestseller: 0,
    is_new_arrival: 1,
    is_trending: 0,
    avg_rating: 4.4,
    review_count: 9
  },
  {
    id: 8,
    category_id: 8,
    category_name: 'Soap',
    name: 'Neem & Turmeric Soap',
    slug: 'neem-turmeric-soap',
    short_description: 'Handcrafted soap with neem, turmeric, and coconut oil base.',
    description: 'Traditional cold-process herbal soap. Gentle on skin, natural antibacterial protection for face and body.',
    ingredients: 'Neem extract, turmeric powder, coconut oil, saponified base.',
    health_benefits: 'Combats acne, antibacterial protection, evens skin tone.',
    usage_instructions: 'Lather and rinse. Suitable for daily skin wash.',
    weight: '100g',
    price: 80.00,
    discount_percent: 0,
    stock: 250,
    image_url: 'https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=600&q=80',
    image_url_2: 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Delivered in biodegradable wrapper.',
    return_policy: 'Non-returnable.',
    is_featured: 0,
    is_bestseller: 1,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.7,
    review_count: 52
  },
  {
    id: 9,
    category_id: 3,
    category_name: 'Health Mix',
    name: 'Multigrain Sathu Maavu (Health Mix)',
    slug: 'sathu-maavu-health-mix',
    short_description: 'Traditional 14-grain energy health mix powder.',
    description: 'Wholesome traditional health drink mix made from sprouted millets, pulses, and nuts.',
    ingredients: 'Ragi, bajra, kodo millet, almonds, cashews, cardamom, green gram.',
    health_benefits: 'High protein, calcium, energy booster for kids and adults.',
    usage_instructions: 'Mix 2 tbsp with water or milk, boil for 5 mins, serve warm.',
    weight: '500g',
    price: 220.00,
    discount_percent: 5,
    stock: 100,
    image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    image_url_2: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Packed fresh in airtight pouch.',
    return_policy: 'Non-returnable.',
    is_featured: 1,
    is_bestseller: 1,
    is_new_arrival: 0,
    is_trending: 1,
    avg_rating: 4.9,
    review_count: 38
  },
  {
    id: 10,
    category_id: 10,
    category_name: 'Tooth Brush',
    name: 'Eco Neem & Bamboo Toothbrush (Pack of 2)',
    slug: 'bamboo-toothbrush',
    short_description: '100% biodegradable natural neem wood and bamboo toothbrush.',
    description: 'Sustainably sourced bamboo toothbrush with soft BPA-free charcoal bristles.',
    ingredients: 'Bamboo handle, charcoal infused bristles.',
    health_benefits: 'Eco-friendly, gentle on gums, natural antibacterial neem handle.',
    usage_instructions: 'Brush twice daily. Replace every 3 months.',
    weight: '50g',
    price: 99.00,
    discount_percent: 10,
    stock: 200,
    image_url: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=600&q=80',
    image_url_2: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Delivered in plastic-free packaging.',
    return_policy: 'Non-returnable hygiene product.',
    is_featured: 0,
    is_bestseller: 1,
    is_new_arrival: 1,
    is_trending: 0,
    avg_rating: 4.6,
    review_count: 24
  },
  {
    id: 6,
    category_id: 6,
    category_name: 'Herbal Powders',
    name: 'Amla & Brahmi Hair Powder',
    slug: 'amla-brahmi-hair-powder',
    short_description: 'Herbal hair wash powder with amla, brahmi, and shikakai.',
    description: 'Traditional hair care blend of natural herbs sun-dried and stone-ground. Strengthens roots and adds shine.',
    ingredients: 'Amla, Brahmi, Shikakai, Reetha, Hibiscus, Fenugreek.',
    health_benefits: 'Reduces hair fall, controls dandruff, natural hair conditioner.',
    usage_instructions: 'Mix with water to make a paste, apply on scalp, rinse after 15 mins.',
    weight: '100g',
    price: 95.00,
    discount_percent: 10,
    stock: 180,
    image_url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600',
    delivery_info: 'Delivered in paper pack.',
    return_policy: 'No returns on personal care.',
    is_featured: 0,
    is_bestseller: 0,
    is_new_arrival: 1,
    is_trending: 0,
    avg_rating: 4.4,
    review_count: 9
  },
  {
    id: 7,
    category_id: 7,
    category_name: 'Handmade Soaps',
    name: 'Neem & Turmeric Soap',
    slug: 'neem-turmeric-soap',
    short_description: 'Handcrafted soap with neem, turmeric, and coconut oil base.',
    description: 'Traditional cold-process herbal soap. Gentle on skin, natural antibacterial protection for face and body.',
    ingredients: 'Neem extract, turmeric powder, coconut oil, saponified base.',
    health_benefits: 'Combats acne, antibacterial protection, evens skin tone.',
    usage_instructions: 'Lather and rinse. Suitable for daily skin wash.',
    weight: '100g',
    price: 80.00,
    discount_percent: 0,
    stock: 250,
    image_url: 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=600',
    delivery_info: 'Delivered in biodegradable wrapper.',
    return_policy: 'Non-returnable.',
    is_featured: 0,
    is_bestseller: 1,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.7,
    review_count: 52
  },
  {
    id: 8,
    category_id: 8,
    category_name: 'Herbal Hair Oil',
    name: 'Brahmi Herbal Hair Oil',
    slug: 'brahmi-herbal-hair-oil',
    short_description: 'Traditional herbal hair oil with 10+ herbs for hair growth.',
    description: 'Pure coconut oil infused with 10 powerful natural herbs over a slow heating process to capture all nutrients.',
    ingredients: 'Coconut oil, Brahmi, Amla, Bhringraj, Curry leaves, Vetiver.',
    health_benefits: 'Promotes hair growth, prevents premature greying, calms scalp.',
    usage_instructions: 'Massage gently on hair roots and wash after 2 hours.',
    weight: '200ml',
    price: 280.00,
    discount_percent: 10,
    stock: 100,
    image_url: 'https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=600',
    delivery_info: 'Delivered in leak-free bottle.',
    return_policy: 'Replacements for leaks.',
    is_featured: 1,
    is_bestseller: 1,
    is_new_arrival: 0,
    is_trending: 1,
    avg_rating: 4.8,
    review_count: 35
  },
  {
    id: 9,
    category_id: 9,
    category_name: 'Millet Products',
    name: 'Ragi & Millet Cookies',
    slug: 'ragi-millet-cookies',
    short_description: 'Healthy baked cookies made with ragi, millet, and jaggery.',
    description: 'Wholesome snacks made from finger millet flour and sweetened with raw jaggery. Absolutely no white sugar, maida, or preservatives.',
    ingredients: 'Ragi flour, millet, palm jaggery, ghee, cardamom.',
    health_benefits: 'High calcium, gluten-friendly, diabetic friendly.',
    usage_instructions: 'Ready to eat healthy tea snack.',
    weight: '200g',
    price: 150.00,
    discount_percent: 0,
    stock: 100,
    image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600',
    delivery_info: 'Freshly packed cookies.',
    return_policy: 'Non-returnable.',
    is_featured: 0,
    is_bestseller: 0,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.5,
    review_count: 11
  },
  {
    id: 10,
    category_id: 10,
    category_name: 'Traditional Snacks',
    name: 'Kai Murukku (Traditional)',
    slug: 'kai-murukku-traditional',
    short_description: 'Crispy handmade murukku made from rice flour and urad dal.',
    description: 'Authentic handmade twisted murukku prepared by local artisans in pure cold pressed groundnut oil.',
    ingredients: 'Rice flour, urad dal, cumin seeds, butter, groundnut oil, salt.',
    health_benefits: 'Traditional chemical-free snack, authentic taste.',
    usage_instructions: 'Ready to eat. Store in air tight container.',
    weight: '250g',
    price: 130.00,
    discount_percent: 0,
    stock: 200,
    image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600',
    delivery_info: 'Packed in protective pack.',
    return_policy: 'Non-returnable.',
    is_featured: 0,
    is_bestseller: 1,
    is_new_arrival: 0,
    is_trending: 0,
    avg_rating: 4.7,
    review_count: 16
  },
  {
    id: 11,
    category_id: 11,
    category_name: 'Organic Spices',
    name: 'Chettinad Spice Masala',
    slug: 'chettinad-spice-masala',
    short_description: 'Authentic Chettinad masala blend with 15+ organic spices.',
    description: 'Sourced from spices hills and blended by home makers using traditional ratios. Sun-dried and stone ground.',
    ingredients: 'Coriander, Cumin, Pepper, Fennel, Cardamom, Kalpasi.',
    health_benefits: 'Speeds digestion, anti-inflammatory, organic warmth.',
    usage_instructions: 'Add 1-2 tsp to gravies and vegetable curries.',
    weight: '100g',
    price: 110.00,
    discount_percent: 5,
    stock: 180,
    image_url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600',
    delivery_info: 'Packed in aroma seal pouch.',
    return_policy: 'Non-returnable.',
    is_featured: 0,
    is_bestseller: 0,
    is_new_arrival: 0,
    is_trending: 1,
    avg_rating: 4.8,
    review_count: 22
  },

  // ===== NEW REGIONAL PRODUCTS ADDED FOR USER REQUEST =====
  {
    id: 12,
    category_id: 7,
    category_name: 'Handmade Soaps',
    name: 'Kuppaimeni Herbal Soap',
    slug: 'kuppaimeni-herbal-soap',
    short_description: 'Antibacterial Kuppaimeni (Acalypha Indica) soap for acne & skin glow.',
    description: 'Prepared using traditional methods with fresh Kuppaimeni leaf extracts and cold-pressed coconut oil. Kuppaimeni is famous in Siddha medicine for its antibacterial, anti-inflammatory, and skin-healing properties. Helps clear acne, blemishes, and eczema.',
    ingredients: 'Kuppaimeni leaf juice, cold pressed coconut oil, essential oil, caustic soda (saponified).',
    health_benefits: 'Treats skin allergies, prevents acne and pimples, clears dark spots, naturally detoxifies skin.',
    usage_instructions: 'Lather and apply on face/body daily. Wash off with lukewarm water.',
    weight: '100g',
    price: 110.00,
    discount_percent: 22, // 110 - 24 = 86 (₹85 rounded)
    stock: 120,
    image_url: 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=600',
    delivery_info: 'Delivered within 5-7 business days.',
    return_policy: 'No returns for personal care products.',
    is_featured: 1,
    is_bestseller: 1,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.8,
    review_count: 24
  },
  {
    id: 13,
    category_id: 10,
    category_name: 'Traditional Snacks',
    name: 'Srivilliputhur Karuppatti Halwa',
    slug: 'karuppatti-halwa',
    short_description: 'Authentic wheat halwa sweetened with pure organic palm jaggery (Karuppatti).',
    description: 'Indulge in the rich, authentic taste of Srivilliputhur Halwa made with sprouted wheat milk, pure ghee, and unrefined palm jaggery (Karuppatti). The earthy sweetness of palm jaggery blended with roasted cashews makes it a healthy and delicious dessert.',
    ingredients: 'Sprouted wheat milk, palm jaggery (karuppatti), pure ghee, cashew nuts, cardamom.',
    health_benefits: 'Rich in iron and minerals, contains no white sugar, provides sustained energy, healthier dessert option.',
    usage_instructions: 'Serve warm. Store in airtight container. Do not refrigerate to preserve soft texture.',
    weight: '250g',
    price: 240.00,
    discount_percent: 20, // 240 - 48 = 192 (₹190 rounded)
    stock: 75,
    image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600',
    delivery_info: 'Delivered fresh within 3-5 days.',
    return_policy: 'No returns for food products.',
    is_featured: 1,
    is_bestseller: 1,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.9,
    review_count: 36
  },
  {
    id: 14,
    category_id: 11,
    category_name: 'Organic Spices',
    name: 'Traditional Sambar Powder',
    slug: 'traditional-sambar-powder',
    short_description: 'Aromatic, stone-ground traditional sambar powder made using a 50-year-old recipe.',
    description: 'Bring the authentic taste of South Indian homes to your kitchen. Made from hand-selected organic spices, sun-dried, and slow-roasted to perfection. Hand-pounded in stone mortar to preserve the natural oils and authentic aroma.',
    ingredients: 'Coriander seeds, red chillies, Bengal gram, split black gram, fenugreek, cumin, black pepper, turmeric, asafoetida.',
    health_benefits: 'Aids digestion, rich in antioxidants from fenugreek and turmeric, anti-inflammatory benefits.',
    usage_instructions: 'Add 2 tablespoons of Sambar Powder while cooking vegetables and dal to make delicious, authentic sambar.',
    weight: '100g',
    price: 120.00,
    discount_percent: 20, // 120 - 24 = 96 (₹95 rounded)
    stock: 150,
    image_url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600',
    delivery_info: 'Delivered within 5-7 business days.',
    return_policy: 'No returns for food products.',
    is_featured: 0,
    is_bestseller: 1,
    is_new_arrival: 1,
    is_trending: 0,
    avg_rating: 4.7,
    review_count: 18
  },
  {
    id: 15,
    category_id: 3,
    category_name: 'Natural Honey',
    name: 'Organic Nannari Syrup',
    slug: 'nannari-syrup',
    short_description: 'Traditional summer coolant syrup made from wild sarsaparilla root extracts.',
    description: 'Our Nannari Syrup is prepared from pure, wild-crafted Sarsaparilla roots collected from Western Ghats. A natural, healthy coolant syrup with a refreshing herbal flavor. Free from chemical preservatives or artificial colors.',
    ingredients: 'Nannari root extract (Sarsaparilla), organic sugar, lemon juice, purified water.',
    health_benefits: 'Natural body coolant, purifies blood, prevents urinary tract infections, aids digestion, treats heat boils.',
    usage_instructions: 'Mix 3 tablespoons of syrup with a glass of cold water or soda and squeeze half a lime. Stir well and serve chilled.',
    weight: '500ml',
    price: 250.00,
    discount_percent: 16, // 250 - 40 = 210
    stock: 90,
    image_url: 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?w=600',
    delivery_info: 'Delivered within 5-7 business days in glass bottles.',
    return_policy: 'No returns for food products.',
    is_featured: 1,
    is_bestseller: 0,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.6,
    review_count: 15
  },
  {
    id: 16,
    category_id: 7,
    category_name: 'Handmade Soaps',
    name: 'Red Wine Soap',
    slug: 'red-wine-soap',
    short_description: 'Red Wine Soap is a handmade herbal soap with anti-aging properties.',
    description: 'Enriched with natural red wine extracts and cold-pressed oils. Rich in polyphenols and antioxidants to fight skin aging and restore youthfulness.',
    ingredients: 'Red wine extract, coconut oil, olive oil, essential oils.',
    health_benefits: 'Anti-aging, skin tightening, boosts natural glow.',
    usage_instructions: 'Use daily for bath.',
    weight: '100g',
    price: 150.00,
    discount_percent: 33,
    stock: 80,
    image_url: 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Delivered in 3-5 days.',
    return_policy: 'Non-returnable.',
    is_featured: 1,
    is_bestseller: 1,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.8,
    review_count: 15
  },
  {
    id: 17,
    category_id: 7,
    category_name: 'Handmade Soaps',
    name: 'Goat Milk Soap',
    slug: 'goat-milk-soap',
    short_description: 'Goat Milk Soap is a gentle handmade soap for deep skin moisturizing.',
    description: 'Nourishing goat milk soap rich in alpha-hydroxy acids (AHAs) that gently cleanse, moisturize, and soften dry or sensitive skin.',
    ingredients: 'Fresh goat milk, coconut oil, shea butter.',
    health_benefits: 'Deep hydration, smooth texture, gentle on sensitive skin.',
    usage_instructions: 'Lather gently and rinse.',
    weight: '100g',
    price: 150.00,
    discount_percent: 33,
    stock: 90,
    image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Delivered in 3-5 days.',
    return_policy: 'Non-returnable.',
    is_featured: 1,
    is_bestseller: 1,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.9,
    review_count: 22
  },
  {
    id: 18,
    category_id: 6,
    category_name: 'Herbal Powders',
    name: '40 Mixed Herbal Hair Pack Powder',
    slug: '40-mixed-herbal-hair-pack-powder',
    short_description: '40 Mixed Herbal Hair Pack Powder is a natural blend of 40 traditional herbs.',
    description: 'A grand traditional blend of 40 rare Siddha herbs including Bringha, Amla, Shikakai, Hibiscus, Vetiver, and Henna. Promotes thick hair growth and cools head.',
    ingredients: 'Amla, Bhringraj, Shikakai, Hibiscus, Vetiver, Neem, Tulsi, Rosemary + 32 herbs.',
    health_benefits: 'Stops hair fall, promotes thick hair growth, natural hair conditioner.',
    usage_instructions: 'Mix 2 tbsp with curd/water, apply on hair for 30 mins and wash.',
    weight: '200g',
    price: 250.00,
    discount_percent: 16,
    stock: 100,
    image_url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
    delivery_info: 'Delivered in 3-5 days.',
    return_policy: 'Non-returnable.',
    is_featured: 1,
    is_bestseller: 1,
    is_new_arrival: 1,
    is_trending: 1,
    avg_rating: 4.9,
    review_count: 36
  }
];

// Seed local storage mock immediately
seedMockData(SEED_CATEGORIES, SEED_PRODUCTS);

// Seeding Real Firestore if connected and empty
let isFirestoreSeedingPromise = null;
const seedRealFirestore = async () => {
  if (isMock) return;
  if (isFirestoreSeedingPromise) return isFirestoreSeedingPromise;

  isFirestoreSeedingPromise = (async () => {
    try {
      const prodSnap = await getDocs(collection(fbDb, 'products'));
      if (prodSnap.empty) {
        console.log('🌱 Seeding Firestore with initial products...');
        for (const p of SEED_PRODUCTS) {
          await setDoc(doc(fbDb, 'products', String(p.id)), p);
        }
      }
      const catSnap = await getDocs(collection(fbDb, 'categories'));
      if (catSnap.empty) {
        console.log('🌱 Seeding Firestore with initial categories...');
        for (const c of SEED_CATEGORIES) {
          await setDoc(doc(fbDb, 'categories', String(c.id)), c);
        }
      }
    } catch (err) {
      console.warn('⚠️ Could not auto-seed Firestore:', err);
    }
  })();

  return isFirestoreSeedingPromise;
};

// Helper to query firestore and return as array (with automatic fallback to seed data)
const getDocsAsArray = async (colName) => {
  try {
    await seedRealFirestore();
    const snap = await getDocs(collection(fbDb, colName));
    const list = [];
    snap.forEach(d => list.push(d.data()));
    if (list.length === 0) {
      if (colName === 'products') return SEED_PRODUCTS;
      if (colName === 'categories') return SEED_CATEGORIES;
    }
    return list;
  } catch (err) {
    console.warn(`⚠️ Firestore fetch failed for ${colName}, falling back to seed data:`, err);
    if (colName === 'products') return SEED_PRODUCTS;
    if (colName === 'categories') return SEED_CATEGORIES;
    return [];
  }
};

// Auth
export const registerUser = async (data) => {
  if (isMock) {
    try {
      const res = await mockAuthService.register(data.name, data.mobile, data.email, data.password);
      return { data: { success: true, user: res.user, token: 'mock_jwt_token_' + res.user.uid } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  // Real Firebase Registration
  try {
    const userEmail = data.email || `${data.mobile}@tamilanmart.com`;
    const userCredential = await createUserWithEmailAndPassword(fbAuth, userEmail, data.password);
    const user = userCredential.user;

    // Create Firestore User Document
    const userProfile = {
      uid: user.uid,
      name: data.name,
      mobile: data.mobile,
      email: userEmail,
      address1: '',
      address2: '',
      city: '',
      district: '',
      state: 'Tamil Nadu',
      pincode: '',
      created_at: new Date().toISOString()
    };
    await setDoc(doc(fbDb, 'users', user.uid), userProfile);
    
    return { data: { success: true, user: userProfile, token: user.accessToken } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const loginUser = async (data) => {
  if (isMock) {
    try {
      const res = await mockAuthService.login(data.mobile, data.password);
      return { data: { success: true, user: res.user, token: 'mock_jwt_token_' + res.user.uid } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  // Real Firebase Login: Query firestore to find email associated with the mobile number
  try {
    await seedRealFirestore();
    const q = query(collection(fbDb, 'users'), where('mobile', '==', data.mobile));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return { data: { success: false, message: 'Invalid mobile number or password' } };
    }
    
    let userEmail = '';
    querySnapshot.forEach(d => { userEmail = d.data().email; });

    const userCredential = await signInWithEmailAndPassword(fbAuth, userEmail, data.password);
    const user = userCredential.user;
    
    const userDoc = await getDoc(doc(fbDb, 'users', user.uid));
    const userProfile = userDoc.data();

    return { data: { success: true, user: userProfile, token: user.accessToken } };
  } catch (error) {
    return { data: { success: false, message: 'Invalid mobile number or password' } };
  }
};

export const signInWithGoogle = async () => {
  if (isMock) {
    try {
      const mockGoogleUser = {
        uid: 'google_mock_user_id',
        name: 'Google User',
        mobile: '9999999999',
        email: 'googleuser@gmail.com',
        address1: '',
        address2: '',
        city: '',
        district: '',
        state: 'Tamil Nadu',
        pincode: '',
        created_at: new Date().toISOString()
      };
      
      const usersRaw = localStorage.getItem('tm_users');
      const users = usersRaw ? JSON.parse(usersRaw) : [];
      if (!users.find(u => u.uid === mockGoogleUser.uid)) {
        users.push(mockGoogleUser);
        localStorage.setItem('tm_users', JSON.stringify(users));
      }
      
      mockAuthService.currentUser = { 
        uid: mockGoogleUser.uid, 
        email: mockGoogleUser.email, 
        name: mockGoogleUser.name, 
        mobile: mockGoogleUser.mobile 
      };
      localStorage.setItem('tm_current_user', JSON.stringify(mockAuthService.currentUser));
      mockAuthService.notifyListeners();

      return { data: { success: true, user: mockGoogleUser, token: 'mock_jwt_token_' + mockGoogleUser.uid } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    const provider = new GoogleAuthProvider();
    let userCredential;
    try {
      userCredential = await signInWithPopup(fbAuth, provider);
    } catch (popupError) {
      console.warn("Google signInWithPopup failed, attempting redirect...", popupError);
      if (
        popupError.code === 'auth/popup-blocked' ||
        popupError.code === 'auth/popup-closed-by-user' ||
        popupError.code === 'auth/cancelled-popup-request'
      ) {
        await signInWithRedirect(fbAuth, provider);
        return { data: { success: true, pendingRedirect: true } };
      }
      throw popupError;
    }
    const user = userCredential.user;

    const userDocRef = doc(fbDb, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);
    let userProfile;

    if (!userDoc.exists()) {
      userProfile = {
        uid: user.uid,
        name: user.displayName || 'Google User',
        mobile: user.phoneNumber || '',
        email: user.email,
        address1: '',
        address2: '',
        city: '',
        district: '',
        state: 'Tamil Nadu',
        pincode: '',
        created_at: new Date().toISOString()
      };
      await setDoc(userDocRef, userProfile);
    } else {
      userProfile = userDoc.data();
    }

    return { data: { success: true, user: userProfile, token: user.accessToken } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const forgotPassword = async (data) => {
  // Simulating password reset
  return { data: { success: true, message: 'Password reset link sent (simulated)' } };
};

// Profile
export const getProfile = async () => {
  if (isMock) {
    try {
      const user = await mockAuthService.getProfile();
      return { data: { success: true, user } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    const user = fbAuth.currentUser;
    if (!user) return { data: { success: false, message: 'No authenticated user found' } };
    const userDocRef = doc(fbDb, 'users', user.uid);
    let userDoc = await getDoc(userDocRef);
    if (!userDoc.exists()) {
      const userProfile = {
        uid: user.uid,
        name: user.displayName || 'Google User',
        mobile: user.phoneNumber || '',
        email: user.email || '',
        address1: '',
        address2: '',
        city: '',
        district: '',
        state: 'Tamil Nadu',
        pincode: '',
        created_at: new Date().toISOString()
      };
      await setDoc(userDocRef, userProfile);
      userDoc = await getDoc(userDocRef);
    }
    return { data: { success: true, user: userDoc.data() } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const updateProfile = async (data) => {
  if (isMock) {
    try {
      const user = await mockAuthService.updateProfile(data);
      return { data: { success: true, user } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    const user = fbAuth.currentUser;
    if (!user) return { data: { success: false, message: 'No authenticated user' } };
    await updateDoc(doc(fbDb, 'users', user.uid), data);
    const userDoc = await getDoc(doc(fbDb, 'users', user.uid));
    return { data: { success: true, user: userDoc.data() } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const changePassword = async (data) => {
  if (isMock) {
    try {
      await mockAuthService.changePassword(data.oldPassword, data.newPassword);
      return { data: { success: true, message: 'Password updated successfully' } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    const user = fbAuth.currentUser;
    if (!user) return { data: { success: false, message: 'No authenticated user' } };
    
    // Reauthenticate in Firebase Auth
    const credential = EmailAuthProvider.credential(user.email, data.oldPassword);
    await reauthenticateWithCredential(user, credential);
    await fbUpdatePassword(user, data.newPassword);
    
    return { data: { success: true, message: 'Password updated successfully' } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

// Custom Goat Milk Soap Hero Banner Artwork Generator
export const createGoatMilkBannerSvg = () => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FBF7F0"/>
        <stop offset="50%" stop-color="#F3EAD8"/>
        <stop offset="100%" stop-color="#E2D1B3"/>
      </linearGradient>
      <linearGradient id="soapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFDF9"/>
        <stop offset="100%" stop-color="#E8DCB8"/>
      </linearGradient>
      <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#52B788"/>
        <stop offset="100%" stop-color="#2D6A4F"/>
      </linearGradient>
    </defs>
    
    <rect width="600" height="600" rx="300" fill="url(#bgGrad)"/>
    <circle cx="300" cy="300" r="280" stroke="#FFFFFF" stroke-width="8" opacity="0.6" fill="none"/>
    
    <circle cx="150" cy="180" r="35" fill="#FFFFFF" opacity="0.8"/>
    <circle cx="450" cy="160" r="45" fill="#FFFFFF" opacity="0.7"/>
    <path d="M 120 400 C 200 350, 400 350, 480 400 C 400 480, 200 480, 120 400 Z" fill="#FFFFFF" opacity="0.5"/>

    <rect x="180" y="210" width="240" height="150" rx="24" fill="url(#soapGrad)" stroke="#D4C5A0" stroke-width="4" transform="rotate(-6 300 285)"/>
    <rect x="195" y="225" width="210" height="120" rx="16" fill="none" stroke="#FAF4E6" stroke-width="3" stroke-dasharray="8 6" transform="rotate(-6 300 285)"/>

    <text x="300" y="275" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="22" fill="#5C4D32" text-anchor="middle" letter-spacing="2" transform="rotate(-6 300 285)">HOME NEST</text>
    <text x="300" y="305" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="14" fill="#8C7752" text-anchor="middle" letter-spacing="1" transform="rotate(-6 300 285)">PURE GOAT MILK</text>

    <path d="M 140 260 C 100 200, 160 140, 220 180 C 180 240, 140 260, 140 260 Z" fill="url(#leafGrad)"/>
    <path d="M 440 320 C 500 260, 480 180, 400 220 C 420 280, 440 320, 440 320 Z" fill="url(#leafGrad)"/>

    <circle cx="410" cy="360" r="55" fill="#2D6A4F" stroke="#FFFFFF" stroke-width="4"/>
    <circle cx="410" cy="360" r="48" fill="none" stroke="#D8F3DC" stroke-width="2" stroke-dasharray="4 4"/>
    <text x="410" y="352" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="13" fill="#FFFFFF" text-anchor="middle">100% PURE</text>
    <text x="410" y="370" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="11" fill="#D8F3DC" text-anchor="middle">GOAT MILK</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// Original Picture Handler for Products
export const getSmartProductImage = (name = 'Product') => {
  const lower = String(name || '').toLowerCase();
  if (lower.includes('goat') || lower.includes('milk')) {
    return createGoatMilkBannerSvg();
  }
  return '/Home Nest.png';
};

export const getFallbackImage = (name = 'Product') => {
  return getSmartProductImage(name);
};

// Google Drive & Image URL Formatter (Preserves original user-given URLs)
export const formatImageUrl = (url, fallbackName = 'Product') => {
  if (
    !url || 
    typeof url !== 'string' || 
    url.trim() === '' || 
    url === 'undefined' || 
    url === 'null' || 
    url.startsWith('data:image/svg')
  ) {
    return getSmartProductImage(fallbackName);
  }
  const trimmed = url.trim();

  if (
    trimmed.includes('drive.google.com') ||
    trimmed.includes('docs.google.com') ||
    trimmed.includes('googleusercontent.com')
  ) {
    let fileId = null;

    // Pattern 1: /file/d/FILE_ID
    const matchFileD = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (matchFileD && matchFileD[1]) {
      fileId = matchFileD[1];
    }

    // Pattern 2: id=FILE_ID
    if (!fileId) {
      const matchIdParam = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
      if (matchIdParam && matchIdParam[1]) {
        fileId = matchIdParam[1];
      }
    }

    // Pattern 3: /d/FILE_ID (lh3 links)
    if (!fileId) {
      const matchLh3 = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
      if (matchLh3 && matchLh3[1]) {
        fileId = matchLh3[1];
      }
    }

    if (fileId) {
      // High-res Google Drive Thumbnail API (100% embeddable in <img> tags with CORS support)
      return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
    }
  }

  return trimmed;
};

// Products
export const getProducts = async (params = {}) => {
  let products = [];
  if (isMock) {
    products = await mockDbService.getProducts();
  } else {
    products = await getDocsAsArray('products');
  }

  // Filter & Sort in JavaScript for high fidelity + index safety
  let result = products.map(p => ({
    ...p,
    image_url: formatImageUrl(p.image_url, p.name)
  }));

  if (params.category) {
    const rawCat = String(params.category).toLowerCase().trim();
    let categoriesList = SEED_CATEGORIES;
    if (isMock) {
      categoriesList = await mockDbService.getCategories();
    } else {
      categoriesList = await getDocsAsArray('categories');
    }

    const cat = categoriesList.find(c => 
      String(c.id) === rawCat || 
      c.slug.toLowerCase() === rawCat || 
      c.name.toLowerCase() === rawCat ||
      c.slug.toLowerCase().includes(rawCat) ||
      rawCat.includes(c.slug.toLowerCase()) ||
      c.name.toLowerCase().includes(rawCat) ||
      rawCat.includes(c.name.toLowerCase())
    );

    result = result.filter(p => {
      const pCatId = String(p.category_id || '').toLowerCase().trim();
      const pCatName = String(p.category_name || '').toLowerCase().trim();
      const pCatSlug = String(p.category_slug || '').toLowerCase().trim();

      if (!cat) {
        return (
          (pCatId && pCatId === rawCat) ||
          (pCatSlug && (pCatSlug === rawCat || pCatSlug.includes(rawCat) || rawCat.includes(pCatSlug))) ||
          (pCatName && (pCatName === rawCat || pCatName.includes(rawCat) || rawCat.includes(pCatName)))
        );
      }

      const catId = String(cat.id).toLowerCase().trim();
      const catName = String(cat.name).toLowerCase().trim();
      const catSlug = String(cat.slug).toLowerCase().trim();

      // 1. Direct ID match
      if (pCatId && (pCatId === catId || pCatId === rawCat)) return true;

      // 2. Category Slug match
      if (pCatSlug && (pCatSlug === catSlug || pCatSlug === rawCat || pCatSlug.includes(catSlug) || catSlug.includes(pCatSlug) || pCatSlug.includes(rawCat) || rawCat.includes(pCatSlug))) return true;

      // 3. Category Name match
      if (pCatName && (pCatName === catName || pCatName === rawCat || pCatName.includes(catName) || catName.includes(pCatName) || pCatName.includes(rawCat) || rawCat.includes(pCatName))) return true;

      return false;
    });
  }

  if (params.q) {
    const queryStr = params.q.toLowerCase();
    result = result.filter(p => 
      (p.name && p.name.toLowerCase().includes(queryStr)) || 
      (p.short_description && p.short_description.toLowerCase().includes(queryStr)) ||
      (p.category_name && p.category_name.toLowerCase().includes(queryStr))
    );
  }

  // Sort
  if (params.sort) {
    if (params.sort === 'popular') {
      result.sort((a, b) => (b.review_count || 0) - (a.review_count || 0));
    } else if (params.sort === 'latest') {
      result.sort((a, b) => b.id - a.id);
    } else if (params.sort === 'price_asc') {
      result.sort((a, b) => {
        const pA = a.selling_price || (a.price - (a.price * (a.discount_percent || 0) / 100));
        const pB = b.selling_price || (b.price - (b.price * (b.discount_percent || 0) / 100));
        return pA - pB;
      });
    } else if (params.sort === 'price_desc') {
      result.sort((a, b) => {
        const pA = a.selling_price || (a.price - (a.price * (a.discount_percent || 0) / 100));
        const pB = b.selling_price || (b.price - (b.price * (b.discount_percent || 0) / 100));
        return pB - pA;
      });
    }
  }

  return { data: { success: true, products: result, total: result.length } };
};

export const getProductById = async (id) => {
  if (isMock) {
    try {
      const product = await mockDbService.getProductById(id);
      return { data: { success: true, product: product ? { ...product, image_url: formatImageUrl(product.image_url) } : null } };
    } catch (err) {
      const seedProd = SEED_PRODUCTS.find(p => String(p.id) === String(id));
      if (seedProd) {
        return { data: { success: true, product: { ...seedProd, image_url: formatImageUrl(seedProd.image_url) } } };
      }
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    await seedRealFirestore();
    const docRef = doc(fbDb, 'products', String(id));
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      const seedProd = SEED_PRODUCTS.find(p => String(p.id) === String(id));
      if (seedProd) {
        return { data: { success: true, product: { ...seedProd, image_url: formatImageUrl(seedProd.image_url) } } };
      }
      return { data: { success: false, message: 'Product not found' } };
    }
    const pData = docSnap.data();
    return { data: { success: true, product: { ...pData, image_url: formatImageUrl(pData.image_url) } } };
  } catch (error) {
    const seedProd = SEED_PRODUCTS.find(p => String(p.id) === String(id));
    if (seedProd) {
      return { data: { success: true, product: { ...seedProd, image_url: formatImageUrl(seedProd.image_url) } } };
    }
    return { data: { success: false, message: error.message } };
  }
};

export const getFeatured = async () => {
  const { data } = await getProducts();
  const products = data.products.filter(p => p.is_featured === 1);
  return { data: { success: true, products } };
};

export const getBestsellers = async () => {
  const { data } = await getProducts();
  const products = data.products.filter(p => p.is_bestseller === 1);
  return { data: { success: true, products } };
};

export const getNewArrivals = async () => {
  const { data } = await getProducts();
  const products = data.products.filter(p => p.is_new_arrival === 1);
  return { data: { success: true, products } };
};

export const getTrending = async () => {
  const { data } = await getProducts();
  const products = data.products.filter(p => p.is_trending === 1);
  return { data: { success: true, products } };
};

export const searchProducts = async (params = {}) => {
  const queryStr = typeof params === 'string' ? params : params.q || '';
  return getProducts({ q: queryStr });
};

// Categories
export const getCategories = async () => {
  let categories = [];
  if (isMock) {
    categories = await mockDbService.getCategories();
  } else {
    categories = await getDocsAsArray('categories');
  }
  
  let products = [];
  if (isMock) {
    products = await mockDbService.getProducts();
  } else {
    products = await getDocsAsArray('products');
  }

  const updatedCategories = categories.map(cat => {
    const catId = String(cat.id).toLowerCase().trim();
    const catName = String(cat.name).toLowerCase().trim();
    const catSlug = String(cat.slug).toLowerCase().trim();

    const count = products.filter(p => {
      const pCatId = String(p.category_id || '').toLowerCase().trim();
      const pCatName = String(p.category_name || '').toLowerCase().trim();
      const pCatSlug = String(p.category_slug || '').toLowerCase().trim();

      return (
        (pCatId && pCatId === catId) ||
        (pCatSlug && (pCatSlug === catSlug || pCatSlug.includes(catSlug) || catSlug.includes(pCatSlug))) ||
        (pCatName && (pCatName === catName || pCatName.includes(catName) || catName.includes(pCatName)))
      );
    }).length;

    return { 
      ...cat, 
      image_url: formatImageUrl(cat.image_url, cat.name),
      product_count: count > 0 ? count : (cat.product_count || 0)
    };
  });

  return { data: { success: true, categories: updatedCategories } };
};

export const getCategoryBySlug = async (slug) => {
  let categories = [];
  if (isMock) {
    categories = await mockDbService.getCategories();
  } else {
    categories = await getDocsAsArray('categories');
  }
  
  const rawCat = String(slug || '').toLowerCase().trim();
  const category = categories.find(c => 
    c.slug === slug || 
    c.slug.toLowerCase() === rawCat || 
    c.name.toLowerCase() === rawCat ||
    String(c.id) === rawCat ||
    c.slug.toLowerCase().includes(rawCat) ||
    rawCat.includes(c.slug.toLowerCase()) ||
    c.name.toLowerCase().includes(rawCat) ||
    rawCat.includes(c.name.toLowerCase())
  );
  if (!category) return { data: { success: false, message: 'Category not found' } };
  return { data: { success: true, category: { ...category, image_url: formatImageUrl(category.image_url) } } };
};

// Wishlist
export const getWishlist = async () => {
  const currentUser = isMock ? mockAuthService.currentUser : fbAuth.currentUser;
  if (!currentUser) return { data: { success: false, message: 'Login required' } };

  if (isMock) {
    const items = await mockDbService.getWishlist(currentUser.uid);
    return { data: { success: true, wishlist: items } };
  }

  try {
    await seedRealFirestore();
    const q = query(collection(fbDb, 'wishlist'), where('uid', '==', currentUser.uid));
    const snap = await getDocs(q);
    const wishlist = [];
    snap.forEach(d => wishlist.push(d.data().product));
    return { data: { success: true, wishlist } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const addToWishlist = async (pid) => {
  const currentUser = isMock ? mockAuthService.currentUser : fbAuth.currentUser;
  if (!currentUser) return { data: { success: false, message: 'Login required' } };

  const { data: pRes } = await getProductById(pid);
  if (!pRes.success) return { data: { success: false, message: 'Product not found' } };

  if (isMock) {
    await mockDbService.toggleWishlist(currentUser.uid, pRes.product);
    return { data: { success: true, message: 'Toggled wishlist' } };
  }

  try {
    const q = query(collection(fbDb, 'wishlist'), where('uid', '==', currentUser.uid), where('product.id', '==', parseInt(pid)));
    const snap = await getDocs(q);
    
    if (!snap.empty) {
      // Remove it
      snap.forEach(async (d) => {
        await deleteDoc(doc(fbDb, 'wishlist', d.id));
      });
      return { data: { success: true, message: 'Removed from wishlist' } };
    } else {
      // Add it
      const newRef = doc(collection(fbDb, 'wishlist'));
      await setDoc(newRef, {
        id: newRef.id,
        uid: currentUser.uid,
        product: pRes.product,
        created_at: new Date().toISOString()
      });
      return { data: { success: true, message: 'Added to wishlist' } };
    }
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const removeFromWishlist = async (pid) => {
  return addToWishlist(pid); // In our design addToWishlist toggles, which performs both adding and removing
};

export const checkWishlist = async (pid) => {
  const currentUser = isMock ? mockAuthService.currentUser : fbAuth.currentUser;
  if (!currentUser) return { data: { success: false, isWishlisted: false } };

  if (isMock) {
    const check = await mockDbService.checkWishlist(currentUser.uid, pid);
    return { data: { success: true, isWishlisted: check } };
  }

  try {
    const q = query(collection(fbDb, 'wishlist'), where('uid', '==', currentUser.uid), where('product.id', '==', parseInt(pid)));
    const snap = await getDocs(q);
    return { data: { success: true, isWishlisted: !snap.empty } };
  } catch (error) {
    return { data: { success: false, isWishlisted: false } };
  }
};

// Orders
export const createOrder = async (orderData) => {
  const currentUser = isMock ? mockAuthService.currentUser : fbAuth.currentUser;
  if (!currentUser) return { data: { success: false, message: 'Login required' } };

  if (isMock) {
    const res = await mockDbService.createOrder(currentUser.uid, orderData);
    return { data: res };
  }

  try {
    const products = await getDocsAsArray('products');
    const resolvedItems = orderData.items.map(item => {
      const prod = products.find(p => String(p.id) === String(item.product_id));
      return {
        product_id: item.product_id,
        name: prod ? prod.name : 'Unknown Product',
        price: prod ? parseFloat(prod.price - (prod.price * prod.discount_percent / 100)) : 0,
        quantity: item.quantity
      };
    });

    const totalAmount = resolvedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const orderId = '100' + Math.floor(Math.random() * 9000 + 1000);

    const fullOrder = {
      id: orderId,
      uid: currentUser.uid,
      ...orderData,
      items: resolvedItems,
      total_amount: totalAmount,
      status: 'Pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await setDoc(doc(fbDb, 'orders', orderId), fullOrder);
    return { data: { success: true, orderId } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const getUserOrders = async () => {
  const currentUser = isMock ? mockAuthService.currentUser : fbAuth.currentUser;
  if (!currentUser) return { data: { success: false, message: 'Login required' } };

  if (isMock) {
    const orders = await mockDbService.getUserOrders(currentUser.uid);
    return { data: { success: true, orders } };
  }

  try {
    const q = query(collection(fbDb, 'orders'), where('uid', '==', currentUser.uid));
    const snap = await getDocs(q);
    const orders = [];
    snap.forEach(d => orders.push(d.data()));
    orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { data: { success: true, orders } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const getOrderById = async (id) => {
  if (isMock) {
    try {
      const order = await mockDbService.getOrderById(id);
      return { data: { success: true, order } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    const docSnap = await getDoc(doc(fbDb, 'orders', String(id)));
    if (!docSnap.exists()) return { data: { success: false, message: 'Order not found' } };
    return { data: { success: true, order: docSnap.data() } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

// Reviews
export const getReviews = async (pid) => {
  if (isMock) {
    const list = await mockDbService.getReviews(pid);
    return { data: { success: true, reviews: list } };
  }

  try {
    const q = query(collection(fbDb, 'reviews'), where('product_id', '==', parseInt(pid)));
    const snap = await getDocs(q);
    const reviews = [];
    snap.forEach(d => reviews.push(d.data()));
    return { data: { success: true, reviews } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const addReview = async (pid, reviewData) => {
  const currentUser = isMock ? mockAuthService.currentUser : fbAuth.currentUser;
  if (!currentUser) return { data: { success: false, message: 'Login required' } };

  if (isMock) {
    try {
      const rev = await mockDbService.addReview(currentUser.uid, currentUser.name, pid, reviewData);
      return { data: { success: true, review: rev } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    // Check if review already exists
    const q = query(collection(fbDb, 'reviews'), where('uid', '==', currentUser.uid), where('product_id', '==', parseInt(pid)));
    const checkSnap = await getDocs(q);
    if (!checkSnap.empty) {
      return { data: { success: false, message: 'You have already reviewed this product' } };
    }

    const newRef = doc(collection(fbDb, 'reviews'));
    const newReview = {
      id: newRef.id,
      product_id: parseInt(pid),
      uid: currentUser.uid,
      user_name: currentUser.displayName || currentUser.email.split('@')[0],
      rating: parseInt(reviewData.rating),
      title: reviewData.title,
      body: reviewData.body,
      created_at: new Date().toISOString()
    };
    await setDoc(newRef, newReview);

    // Dynamic Average Rating Update in products
    const prodRef = doc(fbDb, 'products', String(pid));
    const prodSnap = await getDoc(prodRef);
    if (prodSnap.exists()) {
      const pData = prodSnap.data();
      const allRevQuery = query(collection(fbDb, 'reviews'), where('product_id', '==', parseInt(pid)));
      const allRevSnap = await getDocs(allRevQuery);
      let totalRating = 0;
      let count = 0;
      allRevSnap.forEach(d => {
        totalRating += d.data().rating;
        count++;
      });
      await updateDoc(prodRef, {
        avg_rating: count > 0 ? (totalRating / count) : pData.avg_rating,
        review_count: count
      });
    }

    return { data: { success: true, review: newReview } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const updateOrderTracking = async (orderId, trackingData) => {
  if (isMock) {
    try {
      const orders = localStorage.getItem('tm_orders') ? JSON.parse(localStorage.getItem('tm_orders')) : [];
      const idx = orders.findIndex(o => String(o.id) === String(orderId));
      if (idx > -1) {
        orders[idx] = { ...orders[idx], ...trackingData, updated_at: new Date().toISOString() };
        localStorage.setItem('tm_orders', JSON.stringify(orders));
        return { data: { success: true, order: orders[idx] } };
      }
      return { data: { success: false, message: 'Order not found' } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    const orderRef = doc(fbDb, 'orders', String(orderId));
    await updateDoc(orderRef, { ...trackingData, updated_at: new Date().toISOString() });
    const updatedSnap = await getDoc(orderRef);
    return { data: { success: true, order: updatedSnap.data() } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

// ==========================================
// ADMIN API ENDPOINTS
// ==========================================

export const addProduct = async (productData) => {
  if (isMock) {
    try {
      const res = await mockDbService.addProduct(productData);
      return { data: { success: true, product: res } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    const products = await getDocsAsArray('products');
    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    const newProduct = {
      ...productData,
      id: newId,
      price: parseFloat(productData.price),
      discount_percent: parseInt(productData.discount_percent || 0),
      stock: parseInt(productData.stock || 0),
      avg_rating: 0,
      review_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    await setDoc(doc(fbDb, 'products', String(newId)), newProduct);

    // Update product_count in category document in Firestore
    try {
      const catRef = doc(fbDb, 'categories', productData.category_slug);
      const catSnap = await getDoc(catRef);
      if (catSnap.exists()) {
        const catData = catSnap.data();
        await updateDoc(catRef, { product_count: (catData.product_count || 0) + 1 });
      }
    } catch {}

    return { data: { success: true, product: newProduct } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const updateProduct = async (id, productData) => {
  if (isMock) {
    try {
      const res = await mockDbService.updateProduct(id, productData);
      return { data: { success: true, product: res } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    let prodRef = doc(fbDb, 'products', String(id));
    let prodSnap = await getDoc(prodRef);
    
    // Fallback: search collection for a document where field 'id' == id
    if (!prodSnap.exists()) {
      const q = query(collection(fbDb, 'products'), where('id', '==', id));
      const qSnap = await getDocs(q);
      if (!qSnap.empty) {
        prodRef = doc(fbDb, 'products', qSnap.docs[0].id);
        prodSnap = await getDoc(prodRef);
      }
    }

    if (!prodSnap.exists()) return { data: { success: false, message: 'Product not found' } };

    await updateDoc(prodRef, {
      ...productData,
      price: parseFloat(productData.price),
      discount_percent: parseInt(productData.discount_percent || 0),
      stock: parseInt(productData.stock || 0),
      updated_at: new Date().toISOString()
    });
    const updatedSnap = await getDoc(prodRef);
    return { data: { success: true, product: updatedSnap.data() } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const deleteProduct = async (id) => {
  if (isMock) {
    try {
      const res = await mockDbService.deleteProduct(id);
      return { data: res };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    let prodRef = doc(fbDb, 'products', String(id));
    let prodSnap = await getDoc(prodRef);
    
    // Fallback: search collection for a document where field 'id' == id
    if (!prodSnap.exists()) {
      const q = query(collection(fbDb, 'products'), where('id', '==', id));
      const qSnap = await getDocs(q);
      if (!qSnap.empty) {
        prodRef = doc(fbDb, 'products', qSnap.docs[0].id);
        prodSnap = await getDoc(prodRef);
      }
    }

    if (!prodSnap.exists()) return { data: { success: false, message: 'Product not found' } };
    const prodData = prodSnap.data();

    await deleteDoc(prodRef);

    // Decrement category count in Firestore
    try {
      let catSlug = prodData.category_slug;
      if (!catSlug && prodData.category_name) {
        // Resolve slug from the categories list
        const categories = await getDocsAsArray('categories');
        const cat = categories.find(c => c.name === prodData.category_name || c.slug === prodData.category_name);
        if (cat) catSlug = cat.slug;
      }

      if (catSlug) {
        const catRef = doc(fbDb, 'categories', catSlug);
        const catSnap = await getDoc(catRef);
        if (catSnap.exists()) {
          const catData = catSnap.data();
          await updateDoc(catRef, { product_count: Math.max(0, (catData.product_count || 0) - 1) });
        }
      }
    } catch (e) {
      console.warn("Failed to decrement category product_count:", e);
    }

    return { data: { success: true } };
  } catch (error) {
    console.error("deleteProduct error:", error);
    return { data: { success: false, message: error.message } };
  }
};

export const addCategory = async (categoryData) => {
  if (isMock) {
    try {
      const res = await mockDbService.addCategory(categoryData);
      return { data: { success: true, category: res } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    const categories = await getDocsAsArray('categories');
    const newId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1;
    const newCategory = {
      ...categoryData,
      id: newId,
      product_count: 0,
      created_at: new Date().toISOString()
    };
    await setDoc(doc(fbDb, 'categories', categoryData.slug), newCategory);
    return { data: { success: true, category: newCategory } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const updateCategory = async (slug, categoryData) => {
  if (isMock) {
    try {
      const res = await mockDbService.updateCategory(slug, categoryData);
      return { data: { success: true, category: res } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    const catRef = doc(fbDb, 'categories', slug);
    await updateDoc(catRef, categoryData);
    const updatedSnap = await getDoc(catRef);
    return { data: { success: true, category: updatedSnap.data() } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const deleteCategory = async (slug) => {
  if (isMock) {
    try {
      const res = await mockDbService.deleteCategory(slug);
      return { data: res };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    await deleteDoc(doc(fbDb, 'categories', slug));
    return { data: { success: true } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const getAllOrders = async () => {
  if (isMock) {
    const orders = await mockDbService.getAllOrders();
    return { data: { success: true, orders } };
  }

  try {
    const orders = await getDocsAsArray('orders');
    orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { data: { success: true, orders } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const updateOrderStatus = async (orderId, status) => {
  if (isMock) {
    try {
      const res = await mockDbService.updateOrderStatus(orderId, status);
      return { data: { success: true, order: res } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    const orderRef = doc(fbDb, 'orders', String(orderId));
    await updateDoc(orderRef, { status, updated_at: new Date().toISOString() });
    const updatedSnap = await getDoc(orderRef);
    return { data: { success: true, order: updatedSnap.data() } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};

export const deleteOrder = async (orderId) => {
  if (isMock) {
    try {
      const orders = localStorage.getItem('tm_orders') ? JSON.parse(localStorage.getItem('tm_orders')) : [];
      const filtered = orders.filter(o => String(o.id) !== String(orderId));
      localStorage.setItem('tm_orders', JSON.stringify(filtered));
      return { data: { success: true } };
    } catch (err) {
      return { data: { success: false, message: err.message } };
    }
  }

  try {
    await deleteDoc(doc(fbDb, 'orders', String(orderId)));
    return { data: { success: true } };
  } catch (error) {
    return { data: { success: false, message: error.message } };
  }
};
