// Run with: npm run seed  -> creates the admin account and sample products (with images)
require('dotenv').config();
const dns = require('dns');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');

if (process.env.DNS_SERVERS) dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()));

// Built-in SVG product images (no external links, never break)
const img = (emoji, c1, c2) => 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">` +
  `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>` +
  `<rect width="400" height="300" fill="url(#g)"/><text x="200" y="185" font-size="130" text-anchor="middle">${emoji}</text></svg>`);

const products = [
  ['Wireless Headphones', 'Over-ear Bluetooth headphones with 30h battery.', 59.99, 25, 'Electronics', '🎧', '#c7d2fe', '#818cf8'],
  ['Smart Watch', 'Fitness tracking, heart rate and notifications.', 89.0, 15, 'Electronics', '⌚', '#bfdbfe', '#60a5fa'],
  ['Portable Speaker', 'Waterproof speaker with deep bass.', 39.5, 30, 'Electronics', '🔊', '#fde68a', '#f59e0b'],
  ['USB-C Fast Charger', '65W GaN charger for phones and laptops.', 24.99, 50, 'Electronics', '🔌', '#a7f3d0', '#34d399'],
  ['Running Shoes', 'Lightweight breathable running shoes.', 74.0, 20, 'Fashion', '👟', '#fecaca', '#f87171'],
  ['Denim Jacket', 'Classic fit unisex denim jacket.', 49.99, 12, 'Fashion', '🧥', '#bae6fd', '#38bdf8'],
  ['Cotton T-Shirt', 'Soft 100% cotton crew-neck tee.', 14.99, 60, 'Fashion', '👕', '#fbcfe8', '#f472b6'],
  ['Leather Backpack', 'Durable 20L backpack with laptop sleeve.', 64.0, 4, 'Fashion', '🎒', '#fed7aa', '#fb923c'],
  ['Ceramic Coffee Mug Set', 'Set of 4 handmade 350ml mugs.', 22.0, 35, 'Home', '☕', '#e9d5ff', '#c084fc'],
  ['LED Desk Lamp', 'Dimmable lamp with USB charging port.', 29.99, 18, 'Home', '💡', '#fef08a', '#facc15'],
  ['Yoga Mat', 'Non-slip 6mm exercise mat.', 19.99, 40, 'Sports', '🧘', '#99f6e4', '#2dd4bf'],
  ['Stainless Water Bottle', 'Insulated 750ml bottle, keeps cold 24h.', 17.5, 3, 'Sports', '🥤', '#ddd6fe', '#a78bfa']
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany({});
  await Product.insertMany(products.map(([name, description, price, stock, category, e, c1, c2]) =>
    ({ name, description, price, stock, category, image: img(e, c1, c2) })));
  if (!(await User.findOne({ email: 'admin@shopsphere.com' })))
    await User.create({ name: 'Admin', email: 'admin@shopsphere.com', password: await bcrypt.hash('Admin@123', 12), role: 'admin' });
  console.log('Seeded: 12 products + admin (admin@shopsphere.com / Admin@123)');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
