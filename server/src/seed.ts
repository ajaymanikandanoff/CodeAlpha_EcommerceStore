import mongoose from 'mongoose';
import { connectDB, disconnectDB } from './db.js';
import { User } from './models/User.js';
import { Category } from './models/Category.js';
import { Product } from './models/Product.js';
import { Coupon } from './models/Coupon.js';
import { Cart } from './models/Cart.js';
import { Order } from './models/Order.js';
import { Review } from './models/Review.js';

const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=85`;

async function seed() {
  await connectDB();
  console.log('Connected to MongoDB');

  await Promise.all([
    Review.deleteMany({}),
    Order.deleteMany({}),
    Cart.deleteMany({}),
    Coupon.deleteMany({}),
    Product.deleteMany({}),
    Category.deleteMany({}),
    User.deleteMany({}),
  ]);

  const categories = await Category.insertMany([
    { name: 'Audio', description: 'Premium sound, beautifully engineered.', image: img('1505740420928-5e560c06d30e'), icon: 'headphones' },
    { name: 'Wearables', description: 'Refined technology for everyday life.', image: img('1523275335684-37898b6baf30'), icon: 'watch' },
    { name: 'Home', description: 'Elevated essentials for modern spaces.', image: img('1484101403633-562f891dc89a'), icon: 'home' },
    { name: 'Cameras', description: 'Capture moments with precision.', image: img('1516035069371-29a1b244cc32'), icon: 'camera' },
    { name: 'Accessories', description: 'Thoughtful details, premium materials.', image: img('1526170375885-4d8ecf77b99f'), icon: 'sparkles' },
    { name: 'Lifestyle', description: 'Objects that blend form and function.', image: img('1519710164239-da123dc03ef4'), icon: 'bag' },
  ]);
  const byName = Object.fromEntries(categories.map((c) => [c.name, c]));

  const products = [
    { name: 'Aurelia Horizon Headphones', shortDescription: 'Wireless over-ear headphones with immersive clarity.', description: 'Experience rich, balanced sound with adaptive noise cancellation, premium leather cushions, and up to 40 hours of battery life. Designed for deep focus and everyday elegance.', price: 349, compareAtPrice: 399, category: byName.Audio._id, brand: 'Aurelia', images: [img('1505740420928-5e560c06d30e'), img('1484704849700-f032a568e944')], stock: 24, features: ['Adaptive ANC', '40-hour battery', 'Multipoint Bluetooth'], specifications: [{ key: 'Driver', value: '40mm' }, { key: 'Connectivity', value: 'Bluetooth 5.3' }], tags: ['audio','wireless'], isFeatured: true, badge: 'Bestseller', sold: 128 },
    { name: 'Aurelia Pulse Earbuds', shortDescription: 'Compact earbuds with studio-grade detail.', description: 'Precision-tuned drivers, transparent mode, and a pocketable charging case make Pulse the perfect companion for travel and work.', price: 199, compareAtPrice: 229, category: byName.Audio._id, brand: 'Aurelia', images: [img('1590658268037-6bf12165a8df'), img('1606220945770-b5b6c2c55bf1')], stock: 40, features: ['ANC', 'Wireless charging', 'IPX4'], specifications: [{ key: 'Battery', value: '8h + 24h case' }], tags: ['audio','earbuds'], isFeatured: true, badge: 'New', sold: 96 },
    { name: 'Aurelia Soundbar Slate', shortDescription: ' cinematic sound for the modern living room.', description: 'A low-profile soundbar delivering wide soundstage, deep bass, and seamless TV integration with HDMI eARC.', price: 599, compareAtPrice: 699, category: byName.Audio._id, brand: 'Aurelia', images: [img('1545454675-3531b543be5d'), img('1518444065439-e933c06ce9cd')], stock: 12, features: ['Dolby Atmos', 'HDMI eARC', 'Wireless sub ready'], specifications: [{ key: 'Channels', value: '3.1.2' }], tags: ['home audio'], isFeatured: false, badge: '', sold: 34 },
    { name: 'Aurelia Vinyl Turntable', shortDescription: 'Analog warmth with modern craftsmanship.', description: 'A belt-drive turntable with a precision tonearm and walnut finish, built for listeners who value ritual and fidelity.', price: 449, compareAtPrice: 499, category: byName.Audio._id, brand: 'Aurelia', images: [img('1461360370896-922624d12aa1'), img('1511379938547-c1f69419868d')], stock: 9, features: ['Belt drive', 'Walnut plinth', 'Built-in preamp'], specifications: [{ key: 'Speed', value: '33/45 RPM' }], tags: ['audio','vinyl'], isFeatured: false, badge: 'Limited', sold: 21 },

    { name: 'Aurelia Chrono Watch', shortDescription: 'A timeless smartwatch with premium materials.', description: 'Track health, notifications, and workouts with a sapphire-glass display and stainless steel case crafted for all-day comfort.', price: 399, compareAtPrice: 449, category: byName.Wearables._id, brand: 'Aurelia', images: [img('1523275335684-37898b6baf30'), img('1522312346375-d1a52e2b99b3')], stock: 18, features: ['Heart rate', 'GPS', '5 ATM water resistance'], specifications: [{ key: 'Case', value: '42mm stainless steel' }], tags: ['watch','wearable'], isFeatured: true, badge: 'Featured', sold: 77 },
    { name: 'Aurelia Fit Band Pro', shortDescription: 'Lightweight fitness tracking, refined.', description: 'A sleek fitness band with sleep insights, AMOLED display, and week-long battery life.', price: 129, compareAtPrice: 149, category: byName.Wearables._id, brand: 'Aurelia', images: [img('1575311373937-040b8e1fd5b6'), img('1510017803434-a899398421b3')], stock: 55, features: ['Sleep tracking', 'AMOLED', '7-day battery'], specifications: [{ key: 'Weight', value: '22g' }], tags: ['fitness'], isFeatured: false, badge: '', sold: 143 },
    { name: 'Aurelia Aura Ring', shortDescription: 'Subtle health insights in a minimalist ring.', description: 'Crafted from titanium, Aura Ring tracks recovery, sleep, and activity without interrupting your style.', price: 299, compareAtPrice: 329, category: byName.Wearables._id, brand: 'Aurelia', images: [img('1605100804763-247f67b3557e'), img('1611652022419-a9419f74343d')], stock: 30, features: ['Titanium', 'Sleep score', '7-day battery'], specifications: [{ key: 'Material', value: 'Titanium' }], tags: ['wearable','ring'], isFeatured: false, badge: 'New', sold: 52 },

    { name: 'Aurelia Glow Lamp', shortDescription: 'Warm ambient lighting with smart control.', description: 'A sculptural lamp with tunable warm light, touch controls, and app scheduling for calm evenings.', price: 179, compareAtPrice: 199, category: byName.Home._id, brand: 'Aurelia', images: [img('1513506003901-1e6a229e2d15'), img('1507473885765-e6ed057f782c')], stock: 26, features: ['Tunable white', 'Touch control', 'App scheduling'], specifications: [{ key: 'Lumens', value: '800 lm' }], tags: ['home','lighting'], isFeatured: true, badge: 'Popular', sold: 88 },
    { name: 'Aurelia Air Purifier Mini', shortDescription: 'Quiet purification for refined spaces.', description: 'HEPA filtration in a compact form removes allergens and pollutants while blending into your interior.', price: 249, compareAtPrice: 279, category: byName.Home._id, brand: 'Aurelia', images: [img('1585771724684-38269d6639fd'), img('1527515637462-cff94eecc1ac')], stock: 20, features: ['HEPA H13', 'Whisper quiet', 'Air quality sensor'], specifications: [{ key: 'Coverage', value: '25 m²' }], tags: ['home','air'], isFeatured: false, badge: '', sold: 41 },
    { name: 'Aurelia Brew Coffee Maker', shortDescription: 'Precision brewing, barista quality at home.', description: 'An elegant pour-over style coffee maker with temperature control and bloom preset for consistently exceptional cups.', price: 329, compareAtPrice: 369, category: byName.Home._id, brand: 'Aurelia', images: [img('1495474472287-4d71bcdd2085'), img('1511920170033-f8396924c348')], stock: 15, features: ['PID temperature', 'Bloom preset', 'Glass carafe'], specifications: [{ key: 'Capacity', value: '1.2L' }], tags: ['home','coffee'], isFeatured: false, badge: 'Crafted', sold: 37 },
    { name: 'Aurelia Smart Diffuser', shortDescription: 'A calming aroma experience with smart schedules.', description: 'Ultrasonic diffusion, ambient light, and app-controlled schedules create a personalized atmosphere.', price: 119, compareAtPrice: 139, category: byName.Home._id, brand: 'Aurelia', images: [img('1608571423902-eed4a5ad8108'), img('1519710164239-da123dc03ef4')], stock: 34, features: ['Ultrasonic', 'Ambient light', 'Auto shutoff'], specifications: [{ key: 'Tank', value: '300ml' }], tags: ['home','wellness'], isFeatured: false, badge: '', sold: 63 },

    { name: 'Aurelia Lens Camera', shortDescription: 'Mirrorless precision for creators.', description: 'A compact mirrorless camera with fast autofocus, 4K video, and stunning color science in a travel-ready body.', price: 1299, compareAtPrice: 1399, category: byName.Cameras._id, brand: 'Aurelia', images: [img('1516035069371-29a1b244cc32'), img('1502920917128-1aa500764cbd')], stock: 8, features: ['4K 60fps', 'Fast AF', 'Weather sealed'], specifications: [{ key: 'Sensor', value: '24MP APS-C' }], tags: ['camera','mirrorless'], isFeatured: true, badge: 'Pro', sold: 29 },
    { name: 'Aurelia Pocket Cam', shortDescription: 'Capture life in motion, anywhere.', description: 'A stabilized pocket camera for vlogging and travel, with crisp audio and one-tap editing workflows.', price: 499, compareAtPrice: 549, category: byName.Cameras._id, brand: 'Aurelia', images: [img('1512790182412-b19e6d62bc39'), img('1526170375885-4d8ecf77b99f')], stock: 14, features: ['3-axis stabilization', '4K video', 'Stereo mic'], specifications: [{ key: 'Weight', value: '145g' }], tags: ['camera','vlog'], isFeatured: false, badge: '', sold: 46 },
    { name: 'Aurelia Prime Lens 35mm', shortDescription: 'Crisp, cinematic prime lens.', description: 'A fast 35mm prime lens with beautiful bokeh and sharp edge-to-edge performance for everyday storytelling.', price: 699, compareAtPrice: 749, category: byName.Cameras._id, brand: 'Aurelia', images: [img('1617005082133-548c4dd27f35'), img('1495707902641-75cac588d2e9')], stock: 11, features: ['f/1.8 aperture', 'Silent AF', 'Metal build'], specifications: [{ key: 'Mount', value: 'Aurelia E' }], tags: ['lens'], isFeatured: false, badge: '', sold: 18 },

    { name: 'Aurelia Leather Folio', shortDescription: 'Full-grain leather case for essentials.', description: 'A meticulously stitched leather folio with dedicated slots for cards, phone, and passport.', price: 149, compareAtPrice: 169, category: byName.Accessories._id, brand: 'Aurelia', images: [img('1526170375885-4d8ecf77b99f'), img('1548036328-c9fa89d128fa')], stock: 32, features: ['Full-grain leather', 'RFID lining', 'Hand stitched'], specifications: [{ key: 'Material', value: 'Italian leather' }], tags: ['accessory','leather'], isFeatured: false, badge: '', sold: 58 },
    { name: 'Aurelia Charging Dock', shortDescription: 'A refined dock for all your devices.', description: 'Charge phone, watch, and earbuds simultaneously on a weighted aluminum dock with cable management.', price: 129, compareAtPrice: 149, category: byName.Accessories._id, brand: 'Aurelia', images: [img('1615526675159-e248c3021d3f'), img('1583863788434-e58a36330cf0')], stock: 28, features: ['3-in-1 charging', 'Aluminum', 'Cable management'], specifications: [{ key: 'Output', value: '30W' }], tags: ['accessory','charging'], isFeatured: false, badge: '', sold: 73 },
    { name: 'Aurelia Travel Cable Kit', shortDescription: 'Premium braided cables in a compact case.', description: 'A travel-ready kit with USB-C, Lightning, and Micro-USB braided cables in a leather zip case.', price: 79, compareAtPrice: 89, category: byName.Accessories._id, brand: 'Aurelia', images: [img('1558618666-fcd25c85cd64'), img('1612815154858-60aa4c59eaa6')], stock: 60, features: ['Braided nylon', 'Fast charge', 'Leather case'], specifications: [{ key: 'Length', value: '1m' }], tags: ['accessory','travel'], isFeatured: false, badge: '', sold: 102 },
    { name: 'Aurelia Desk Mat', shortDescription: 'A luxurious workspace foundation.', description: 'A double-sided leather desk mat that protects your desk and elevates your workspace aesthetic.', price: 89, compareAtPrice: 99, category: byName.Accessories._id, brand: 'Aurelia', images: [img('1497215728101-856f4ea42174'), img('1497366216548-37526070297c')], stock: 45, features: ['Double-sided', 'Water resistant', 'Stitched edges'], specifications: [{ key: 'Size', value: '80x40cm' }], tags: ['desk'], isFeatured: false, badge: '', sold: 67 },

    { name: 'Aurelia Weekender Bag', shortDescription: 'Handcrafted canvas and leather travel bag.', description: 'A spacious weekender with premium hardware, padded laptop sleeve, and water-resistant canvas.', price: 279, compareAtPrice: 319, category: byName.Lifestyle._id, brand: 'Aurelia', images: [img('1553062407-98eeb64c6a62'), img('1547949003-9792a18a2601')], stock: 16, features: ['Water-resistant canvas', 'Laptop sleeve', 'Leather trim'], specifications: [{ key: 'Capacity', value: '35L' }], tags: ['travel','bag'], isFeatured: true, badge: 'Editor\'s pick', sold: 54 },
    { name: 'Aurelia Insulated Bottle', shortDescription: 'Stay refreshed in understated style.', description: 'Double-wall stainless steel bottle keeps drinks cold for 24 hours or hot for 12, with a matte ceramic finish.', price: 59, compareAtPrice: 69, category: byName.Lifestyle._id, brand: 'Aurelia', images: [img('1602143407151-7111542de6e8'), img('1523362628745-0c100150b504')], stock: 70, features: ['24h cold', 'Ceramic finish', 'Leakproof'], specifications: [{ key: 'Volume', value: '500ml' }], tags: ['lifestyle','bottle'], isFeatured: false, badge: '', sold: 164 },
    { name: 'Aurelia Sunglasses Noir', shortDescription: 'Polarized protection with timeless design.', description: 'Acetate frames with polarized lenses and 100% UV protection, crafted for a confident silhouette.', price: 189, compareAtPrice: 219, category: byName.Lifestyle._id, brand: 'Aurelia', images: [img('1511499767150-a48a237f0083'), img('1572635196237-14b3f281503f')], stock: 22, features: ['Polarized', 'UV400', 'Acetate frame'], specifications: [{ key: 'Lens', value: 'CR39 polarized' }], tags: ['lifestyle','sunglasses'], isFeatured: false, badge: '', sold: 49 },
    { name: 'Aurelia Journal Set', shortDescription: 'Premium paper goods for thoughtful minds.', description: 'A set of two hardcover journals with lay-flat binding, fountain-pen friendly paper, and cloth covers.', price: 49, compareAtPrice: 59, category: byName.Lifestyle._id, brand: 'Aurelia', images: [img('1517842645767-c639042777db'), img('1544816155-12df9643f363')], stock: 80, features: ['Lay-flat binding', '120gsm paper', 'Cloth cover'], specifications: [{ key: 'Pages', value: '192' }], tags: ['lifestyle','stationery'], isFeatured: false, badge: '', sold: 91 },
  ];

  const createdProducts = await Product.insertMany(products.map((p) => ({ ...p, isActive: true, averageRating: 0, reviewCount: 0, numReviews: 0 })));

  const admin = await User.create({ name: 'Aurelia Admin', email: 'admin@aurelia.store', password: 'admin123', role: 'admin' });
  const demo = await User.create({ name: 'Demo User', email: 'demo@aurelia.store', password: 'demo123', role: 'user' });

  await Coupon.insertMany([
    { code: 'WELCOME10', discountType: 'percent', value: 10, minOrder: 0, isActive: true },
    { code: 'LUXE20', discountType: 'percent', value: 20, minOrder: 200, maxDiscount: 150, isActive: true },
    { code: 'FREESHIP', discountType: 'fixed', value: 12, minOrder: 0, isActive: true },
  ]);

  console.log(`Seeded ${categories.length} categories, ${createdProducts.length} products, 2 users, 3 coupons`);
  console.log('Admin: admin@aurelia.store / admin123');
  console.log('Demo:  demo@aurelia.store / demo123');
  await disconnectDB();
}

seed().catch(async (err) => {
  console.error('Seed failed', err);
  try { await disconnectDB(); } catch {}
  process.exit(1);
});
