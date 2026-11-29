const router = require('express').Router();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function cleanProduct(b) {
  const name = String(b.name || '').trim();
  const category = String(b.category || '').trim();
  const price = Number(b.price);
  const stock = Number(b.stock);
  if (!name || name.length > 100) return { error: 'Name is required (max 100 chars)' };
  if (!category) return { error: 'Category is required' };
  if (!Number.isFinite(price) || price < 0) return { error: 'Price must be 0 or more' };
  if (!Number.isInteger(stock) || stock < 0) return { error: 'Stock must be a whole number, 0 or more' };
  const image = String(b.image || '').trim();
  if (image && !/^(https?:\/\/|data:image\/)/i.test(image)) return { error: 'Image must be an http(s) URL' };
  return { data: { name, category, price, stock, image, description: String(b.description || '').trim().slice(0, 1000) } };
}

// GET /api/products?q=&category=&minPrice=&maxPrice=&sort=&page=&limit=
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 8, 1), 50);
    const filter = {};
    if (req.query.q) filter.name = { $regex: escapeRegex(String(req.query.q)), $options: 'i' };
    if (req.query.category) filter.category = String(req.query.category);
    const min = parseFloat(req.query.minPrice), max = parseFloat(req.query.maxPrice);
    if (!isNaN(min) || !isNaN(max)) {
      filter.price = {};
      if (!isNaN(min)) filter.price.$gte = min;
      if (!isNaN(max)) filter.price.$lte = max;
    }
    const sorts = { newest: '-createdAt', priceAsc: 'price', priceDesc: '-price', name: 'name' };
    const sort = sorts[req.query.sort] || '-createdAt';
    const [products, total] = await Promise.all([
      Product.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
      Product.countDocuments(filter)
    ]);
    res.json({ products, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
  } catch (err) { next(err); }
});

router.get('/categories', async (req, res, next) => {
  try { res.json(await Product.distinct('category')); } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid ID' });
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Product not found' });
    res.json(p);
  } catch (err) { next(err); }
});

router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { data, error } = cleanProduct(req.body);
    if (error) return res.status(400).json({ message: error });
    res.status(201).json(await Product.create(data));
  } catch (err) { next(err); }
});

router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid ID' });
    const { data, error } = cleanProduct(req.body);
    if (error) return res.status(400).json({ message: error });
    const p = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!p) return res.status(404).json({ message: 'Product not found' });
    res.json(p);
  } catch (err) { next(err); }
});

router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid ID' });
    const p = await Product.findByIdAndDelete(req.params.id);
    if (!p) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
