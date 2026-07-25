-- ============================================================
-- Tamilan Mart – MySQL Database Schema + Seed Data
-- Run: mysql -u root -p < database.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS tamilanmart CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tamilanmart;

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)        NOT NULL,
  mobile      VARCHAR(15)  UNIQUE NOT NULL,
  email       VARCHAR(150) UNIQUE,
  password    VARCHAR(255)        NOT NULL,
  address1    VARCHAR(255),
  address2    VARCHAR(255),
  city        VARCHAR(100),
  district    VARCHAR(100),
  state       VARCHAR(100),
  pincode     VARCHAR(10),
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_mobile (mobile),
  INDEX idx_email  (email)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: categories
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  slug        VARCHAR(120) UNIQUE NOT NULL,
  description TEXT,
  image_url   VARCHAR(500),
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_slug (slug)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: products
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id       INT UNSIGNED NOT NULL,
  name              VARCHAR(200) NOT NULL,
  slug              VARCHAR(220) UNIQUE NOT NULL,
  short_description VARCHAR(500),
  description       TEXT,
  ingredients       TEXT,
  health_benefits   TEXT,
  usage_instructions TEXT,
  weight            VARCHAR(50),
  price             DECIMAL(10,2) NOT NULL,
  discount_percent  TINYINT UNSIGNED DEFAULT 0,
  stock             INT UNSIGNED DEFAULT 100,
  image_url         VARCHAR(500),
  delivery_info     TEXT,
  return_policy     TEXT,
  is_featured       TINYINT(1) DEFAULT 0,
  is_bestseller     TINYINT(1) DEFAULT 0,
  is_new_arrival    TINYINT(1) DEFAULT 0,
  is_trending       TINYINT(1) DEFAULT 0,
  created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  INDEX idx_category  (category_id),
  INDEX idx_slug      (slug),
  INDEX idx_featured  (is_featured),
  INDEX idx_bestseller(is_bestseller),
  FULLTEXT idx_search (name, short_description)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: product_images
-- ============================================================
CREATE TABLE IF NOT EXISTS product_images (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id  INT UNSIGNED NOT NULL,
  image_url   VARCHAR(500) NOT NULL,
  sort_order  TINYINT UNSIGNED DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_product (product_id)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: wishlist
-- ============================================================
CREATE TABLE IF NOT EXISTS wishlist (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  product_id  INT UNSIGNED NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_product (user_id, product_id),
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_user (user_id)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: orders
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id       INT UNSIGNED NOT NULL,
  full_name     VARCHAR(100) NOT NULL,
  mobile        VARCHAR(15)  NOT NULL,
  email         VARCHAR(150),
  address1      VARCHAR(255) NOT NULL,
  address2      VARCHAR(255),
  city          VARCHAR(100) NOT NULL,
  district      VARCHAR(100) NOT NULL,
  state         VARCHAR(100) NOT NULL,
  pincode       VARCHAR(10)  NOT NULL,
  landmark      VARCHAR(255),
  notes         TEXT,
  total_amount  DECIMAL(10,2) NOT NULL,
  status        ENUM('Pending','Confirmed','Packed','Shipped','Delivered','Cancelled') DEFAULT 'Pending',
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_user   (user_id),
  INDEX idx_status (status)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: order_items
-- ============================================================
CREATE TABLE IF NOT EXISTS order_items (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id    INT UNSIGNED NOT NULL,
  product_id  INT UNSIGNED NOT NULL,
  name        VARCHAR(200) NOT NULL,
  price       DECIMAL(10,2) NOT NULL,
  quantity    SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  INDEX idx_order   (order_id),
  INDEX idx_product (product_id)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: reviews
-- ============================================================
CREATE TABLE IF NOT EXISTS reviews (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id  INT UNSIGNED NOT NULL,
  user_id     INT UNSIGNED NOT NULL,
  rating      TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title       VARCHAR(200),
  body        TEXT,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_product_review (user_id, product_id),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  INDEX idx_product (product_id),
  INDEX idx_user    (user_id)
) ENGINE=InnoDB;

-- ============================================================
-- SEED DATA: categories
-- ============================================================
INSERT INTO categories (name, slug, description, image_url) VALUES
('Homemade Pickles',   'homemade-pickles',   'Traditional South Indian pickles made with natural ingredients.', 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=400'),
('Cold Pressed Oils',  'cold-pressed-oils',  'Pure cold pressed oils retaining natural nutrients.', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400'),
('Natural Honey',      'natural-honey',      'Raw, unprocessed honey sourced from local bee farms.', 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?w=400'),
('Organic Turmeric',   'organic-turmeric',   'Pure organic turmeric with high curcumin content.', 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=400'),
('Palm Jaggery',       'palm-jaggery',       'Naturally sweet palm jaggery, unrefined and chemical-free.', 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400'),
('Herbal Powders',     'herbal-powders',     'Authentic herbal powders for health and wellness.', 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400'),
('Handmade Soaps',     'handmade-soaps',     'Natural handmade soaps with herbal extracts.', 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=400'),
('Herbal Hair Oil',    'herbal-hair-oil',    'Traditional herbal hair oils for strong and healthy hair.', 'https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=400'),
('Millet Products',    'millet-products',    'Nutritious millet-based foods and snacks.', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400'),
('Traditional Snacks', 'traditional-snacks', 'Authentic South Indian traditional snacks.', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400'),
('Organic Spices',     'organic-spices',     'Pure organic spices sourced directly from farms.', 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400');

-- ============================================================
-- SEED DATA: products
-- ============================================================
INSERT INTO products
  (category_id, name, slug, short_description, description, ingredients, health_benefits, usage_instructions, weight, price, discount_percent, stock, image_url, delivery_info, return_policy, is_featured, is_bestseller, is_new_arrival, is_trending)
VALUES
-- Natural Honey
(3, 'Raw Forest Honey', 'raw-forest-honey',
 'Pure unprocessed raw honey collected from forest beehives.',
 'Our Raw Forest Honey is collected directly from pristine forest beehives located in the hills of Tamil Nadu. It is completely unheated, unfiltered, and free from any additives or preservatives. Rich in antioxidants and natural enzymes.',
 'Pure wild honey (100%)',
 'Boosts immunity, rich in antioxidants, natural energy source, soothes throat, aids digestion, anti-bacterial properties.',
 'Consume 1–2 teaspoons daily on an empty stomach or mix with warm water. Do not heat honey. Not suitable for children below 1 year.',
 '500g', 420.00, 10, 80,
 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?w=600',
 'Delivered within 5–7 business days. Ships PAN India.', 'No returns for opened products. Damaged goods replaced within 48 hours of delivery.',
 1, 1, 0, 1),

-- Homemade Pickles
(1, 'Homemade Mango Pickle', 'homemade-mango-pickle',
 'Traditional spicy raw mango pickle made with gingelly oil.',
 'Our Homemade Mango Pickle is made from handpicked raw mangoes sourced directly from local farms. Prepared using traditional recipes passed down through generations, this pickle is a perfect accompaniment to rice, roti, and more.',
 'Raw mango, gingelly oil, red chilli powder, fenugreek, mustard, salt, asafoetida.',
 'Rich in Vitamin C, aids digestion, natural probiotic benefits, enhances appetite.',
 'Best consumed with rice, roti, or as a side dish. Store in a cool, dry place. Refrigerate after opening.',
 '250g', 180.00, 15, 120,
 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600',
 'Delivered within 5–7 business days. Packed in airtight containers.', 'No returns for food products. Damaged goods replaced.',
 1, 1, 0, 1),

-- Cold Pressed Oils
(2, 'Cold Pressed Groundnut Oil', 'cold-pressed-groundnut-oil',
 'Wood-pressed pure groundnut oil with natural aroma and taste.',
 'Our Cold Pressed Groundnut Oil is extracted using traditional wooden churning (Chekku) method without any heat or chemicals. This preserves all the natural nutrients, flavour, and aroma of groundnuts. Ideal for cooking, frying, and seasoning.',
 'Pure groundnuts (100%)',
 'Rich in Vitamin E, reduces bad cholesterol, heart-healthy monounsaturated fats, boosts skin health, anti-inflammatory.',
 'Use for all types of cooking – frying, sautéing, seasoning. Replace refined oil with this for a healthier lifestyle.',
 '1 Litre', 350.00, 5, 90,
 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600',
 'Delivered within 5–7 business days. Packed securely to prevent leakage.', 'No returns for opened products.',
 1, 1, 0, 0),

-- Organic Turmeric
(4, 'Organic Turmeric Powder', 'organic-turmeric-powder',
 'High curcumin turmeric powder from certified organic farms.',
 'Our Organic Turmeric Powder is sourced from certified organic turmeric farms in Salem, Tamil Nadu. It is sun-dried and stone-ground to retain maximum curcumin content. No artificial colour or preservatives added.',
 'Pure organic turmeric (Curcuma longa)',
 'Powerful anti-inflammatory, antioxidant-rich, boosts immunity, improves digestion, natural antiseptic, supports joint health.',
 'Add ½ tsp to warm milk (Golden Milk), use in cooking curries and rice. Can be applied topically as a face mask.',
 '200g', 120.00, 0, 200,
 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600',
 'Delivered within 5–7 business days.', 'No returns for food products.',
 0, 0, 1, 1),

-- Palm Jaggery
(5, 'Authentic Palm Jaggery', 'authentic-palm-jaggery',
 'Natural unrefined palm jaggery, chemical-free and traditionally made.',
 'Our Authentic Palm Jaggery (Panai Vellam) is made from fresh palm sap collected from palmyra trees in southern Tamil Nadu. Prepared using traditional methods without any chemicals. Rich in minerals and a healthy alternative to refined sugar.',
 'Pure palm sap (100%)',
 'Rich in iron and minerals, better glycaemic index than sugar, aids digestion, natural detoxifier, boosts immunity.',
 'Use as a substitute for sugar in tea, coffee, sweets, and cooking. Mix with warm water or milk.',
 '500g', 160.00, 0, 150,
 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=600',
 'Delivered within 5–7 business days.', 'No returns for food products.',
 0, 1, 0, 0),

-- Herbal Powders
(6, 'Amla & Brahmi Hair Powder', 'amla-brahmi-hair-powder',
 'Herbal hair wash powder with amla, brahmi, and shikakai.',
 'Our Amla & Brahmi Hair Powder is a traditional herbal formulation used as a natural shampoo. Made from sun-dried and stone-ground amla, brahmi, shikakai, and other potent herbs. Chemical-free and safe for all hair types.',
 'Amla (Indian Gooseberry), Brahmi, Shikakai, Reetha, Hibiscus leaves, Fenugreek seeds.',
 'Reduces hair fall, promotes hair growth, adds natural shine, controls dandruff, strengthens hair roots, natural conditioner.',
 'Mix 2–3 tbsp with water to form a paste. Apply on scalp and hair. Leave for 15 minutes, rinse with water.',
 '100g', 95.00, 10, 180,
 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600',
 'Delivered within 5–7 business days.', 'No returns for opened products.',
 0, 0, 1, 0),

-- Handmade Soaps
(7, 'Neem & Turmeric Herbal Soap', 'neem-turmeric-herbal-soap',
 'Handcrafted soap with neem, turmeric, and coconut oil base.',
 'Our Neem & Turmeric Herbal Soap is handcrafted using the traditional cold process method. Made with pure neem extract, organic turmeric, and a coconut oil base. Free from parabens, SLS, and artificial fragrances.',
 'Coconut oil, neem extract, turmeric powder, castor oil, sodium hydroxide (saponified), rose water.',
 'Anti-bacterial, anti-fungal, treats acne and pimples, evens skin tone, natural glow, moisturises dry skin.',
 'Use daily as a bathing soap. Lather well, apply on skin, rinse. Suitable for face and body.',
 '100g', 80.00, 0, 250,
 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=600',
 'Delivered within 5–7 business days.', 'No returns for personal care products.',
 0, 1, 1, 1),

-- Herbal Hair Oil
(8, 'Brahmi Herbal Hair Oil', 'brahmi-herbal-hair-oil',
 'Traditional herbal hair oil with 10+ herbs for hair growth.',
 'Our Brahmi Herbal Hair Oil is prepared using a traditional method of infusing 10+ powerful herbs into cold pressed coconut oil over 3–5 days. This slow infusion process ensures maximum absorption of herbal goodness into the oil.',
 'Cold pressed coconut oil, brahmi, amla, bhringraj, curry leaves, hibiscus, fenugreek, neem, vetiver, rosemary.',
 'Promotes hair growth, reduces hair fall, prevents premature greying, treats dandruff, strengthens hair from roots, adds shine.',
 'Apply 2–3 tsp oil on scalp and hair. Massage gently for 10 minutes. Leave for at least 2 hours or overnight. Wash with mild shampoo.',
 '200ml', 280.00, 10, 100,
 'https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=600',
 'Delivered within 5–7 business days.', 'No returns for opened products.',
 1, 1, 0, 1),

-- Millet Products
(9, 'Ragi & Millet Cookies', 'ragi-millet-cookies',
 'Healthy baked cookies made with ragi, millet, and jaggery.',
 'Our Ragi & Millet Cookies are a nutritious, guilt-free snack for the whole family. Made with finger millet (ragi), kodo millet, and sweetened with natural palm jaggery. No refined sugar, no maida, no artificial additives.',
 'Finger millet (ragi), kodo millet, palm jaggery, cold pressed coconut oil, cardamom, sesame seeds.',
 'High in calcium and iron, diabetic-friendly (low glycaemic), rich in fibre, energy-boosting, suitable for all ages.',
 'Best consumed as a healthy snack. Store in airtight container. Consume within 30 days of production.',
 '200g', 150.00, 0, 100,
 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600',
 'Delivered within 3–5 business days.', 'No returns for food products.',
 0, 0, 1, 1),

-- Traditional Snacks
(10, 'Murukku (Traditional Rice Crackers)', 'murukku-traditional',
 'Crispy handmade murukku made from rice flour and urad dal.',
 'Our Traditional Murukku is handmade using a traditional recipe with stone-ground rice flour and urad dal. Fried in cold pressed groundnut oil for authentic taste. No preservatives, no artificial colours.',
 'Rice flour, urad dal flour, cumin seeds, sesame seeds, cold pressed groundnut oil, salt, asafoetida.',
 'Good source of carbohydrates, made with wholesome ingredients, no artificial additives, gluten-free option available.',
 'Ready to eat. Store in an airtight container. Best consumed within 30 days.',
 '250g', 130.00, 0, 200,
 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600',
 'Delivered within 3–5 business days.', 'No returns for food products.',
 0, 1, 0, 0),

-- Organic Spices
(11, 'Chettinad Spice Powder', 'chettinad-spice-powder',
 'Authentic Chettinad masala blend with 15+ organic spices.',
 'Our Chettinad Spice Powder is an authentic blend of 15+ freshly ground organic spices sourced directly from Chettinad region of Tamil Nadu. Stone-ground to preserve natural oils and aroma. Makes perfect Chettinad curries.',
 'Coriander, cumin, black pepper, kalpasi, marathi mokku, star anise, cinnamon, cardamom, cloves, bay leaves, red chilli, fennel, stone flower, gundu chilli.',
 'Rich in antioxidants, aids digestion, anti-inflammatory spices, boosts metabolism, authentic flavour enhancer.',
 'Use 1–2 tsp in curries, gravies, and biriyani. Store in airtight container away from direct sunlight.',
 '100g', 110.00, 5, 180,
 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600',
 'Delivered within 5–7 business days.', 'No returns for food products.',
 0, 0, 0, 1),

-- More products
(1, 'Lemon Ginger Pickle', 'lemon-ginger-pickle',
 'Tangy lemon pickle with fresh ginger and natural spices.',
 'A zesty and tangy homemade lemon ginger pickle made from fresh lemons, juicy ginger, and a blend of natural spices. Prepared in small batches to ensure freshness and authentic flavour.',
 'Lemon, fresh ginger, red chilli powder, mustard seeds, fenugreek, gingelly oil, salt, asafoetida.',
 'Rich in Vitamin C, improves digestion, anti-nausea properties of ginger, natural probiotic, appetite stimulant.',
 'Serve with curd rice, roti, or any meal. Store in a cool dry place.',
 '250g', 160.00, 10, 100,
 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600',
 'Delivered within 5–7 business days.', 'No returns for food products.',
 0, 0, 1, 0),

(2, 'Cold Pressed Coconut Oil', 'cold-pressed-coconut-oil',
 'Pure cold pressed virgin coconut oil, chemical-free.',
 'Our Virgin Coconut Oil is extracted using the cold press method from fresh coconuts. No heat, no chemicals. Ideal for cooking, hair care, and skin care. Rich in MCTs and lauric acid.',
 'Pure coconut (100%)',
 'Boosts metabolism, anti-bacterial (lauric acid), improves skin and hair health, supports heart health, excellent cooking oil.',
 'Use for cooking, as hair oil, or skin moisturiser. Solid below 24°C – this is natural and indicates purity.',
 '500ml', 320.00, 0, 70,
 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600',
 'Delivered within 5–7 business days.', 'No returns for opened products.',
 0, 1, 0, 0),

(3, 'Multifloral Village Honey', 'multifloral-village-honey',
 'Raw unfiltered multifloral honey from village bee farms.',
 'Collected from small village beekeepers across rural Tamil Nadu, this raw multifloral honey captures the essence of hundreds of wildflowers. Unheated, unfiltered, and packed straight from the hive.',
 'Pure multifloral honey (100%)',
 'Rich in antioxidants, natural antibacterial, boosts immunity, soothing for cough and cold, natural energy drink.',
 'Consume 1 tsp daily. Mix in warm water with lemon for detox. Use in cooking and desserts.',
 '1kg', 750.00, 5, 60,
 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?w=600',
 'Delivered within 5–7 business days.', 'No returns for food products.',
 0, 0, 0, 1),

(7, 'Rose & Sandalwood Soap', 'rose-sandalwood-soap',
 'Luxury handmade soap with rose petals and sandalwood.',
 'A luxurious cold-process soap made with rose water, sandalwood powder, and nourishing oils. Perfect for sensitive and dry skin. Each bar is hand-poured and cured for 4 weeks.',
 'Coconut oil, shea butter, sandalwood powder, rose water, rose petals, castor oil, sodium hydroxide (saponified).',
 'Moisturises dry skin, natural fragrance, reduces pigmentation, softens skin, anti-ageing antioxidants.',
 'Use as daily bathing soap. Keep dry between uses to extend bar life.',
 '100g', 90.00, 0, 200,
 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=600',
 'Delivered within 5–7 business days.', 'No returns for personal care products.',
 0, 0, 1, 0);

-- ============================================================
-- SEED DATA: product_images (additional images for first 5)
-- ============================================================
INSERT INTO product_images (product_id, image_url, sort_order) VALUES
(1, 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?w=600', 0),
(1, 'https://images.unsplash.com/photo-1471943311424-646960669fbc?w=600', 1),
(1, 'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=600', 2),
(2, 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600', 0),
(2, 'https://images.unsplash.com/photo-1625944230945-1b7dd3b949ab?w=600', 1),
(3, 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600', 0),
(3, 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600', 1),
(4, 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600', 0),
(5, 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=600', 0),
(8, 'https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=600', 0),
(8, 'https://images.unsplash.com/photo-1536014726136-e61f20cfbc65?w=600', 1);

-- ============================================================
-- SEED DATA: reviews
-- ============================================================
INSERT INTO reviews (product_id, user_id, rating, title, body) VALUES
-- We'll skip user FK since users table is empty; these can be added after registration
-- Leave empty, reviews will be added via API
;
