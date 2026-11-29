const router = require('express').Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const toCSV = (rows) => rows.map(r => r.map(csvCell).join(',')).join('\r\n');

// GET /api/admin/stats  (dashboard statistics + recent activity)
router.get('/stats', async (req, res, next) => {
  try {
    const [products, orders, users, revenue, lowStock, recent, byStatus] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments(),
      Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Product.find({ stock: { $lte: 5 } }).sort('stock').limit(5).select('name stock'),
      Order.find().sort('-createdAt').limit(5).populate('user', 'name'),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
    ]);
    res.json({ products, orders, users, revenue: revenue[0] ? revenue[0].total : 0, lowStock, recent, byStatus });
  } catch (err) { next(err); }
});

// GET /api/admin/orders?status=
router.get('/orders', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = String(req.query.status);
    res.json(await Order.find(filter).sort('-createdAt').limit(200).populate('user', 'name email'));
  } catch (err) { next(err); }
});

// PUT /api/admin/orders/:id  { status }
router.put('/orders/:id', async (req, res, next) => {
  try {
    const status = String(req.body.status || '');
    if (!['Paid', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid ID' });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (status === 'Cancelled' && order.status !== 'Cancelled')
      for (const it of order.items) await Product.updateOne({ _id: it.product }, { $inc: { stock: it.qty } });
    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) { next(err); }
});

// GET /api/admin/users
router.get('/users', async (req, res, next) => {
  try { res.json(await User.find().select('-password').sort('-createdAt')); } catch (err) { next(err); }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid ID' });
    if (String(req.user._id) === req.params.id) return res.status(400).json({ message: 'You cannot delete your own account' });
    const u = await User.findByIdAndDelete(req.params.id);
    if (!u) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) { next(err); }
});

// CSV exports
router.get('/export/orders.csv', async (req, res, next) => {
  try {
    const orders = await Order.find().sort('-createdAt').populate('user', 'name email');
    const rows = [['Order ID', 'Customer', 'Email', 'Items', 'Total', 'Status', 'Date']];
    orders.forEach(o => rows.push([o._id, o.user && o.user.name, o.user && o.user.email, o.items.map(i => `${i.name} x${i.qty}`).join('; '), o.total.toFixed(2), o.status, o.createdAt.toISOString()]));
    res.type('text/csv').attachment('orders.csv').send(toCSV(rows));
  } catch (err) { next(err); }
});

router.get('/export/products.csv', async (req, res, next) => {
  try {
    const products = await Product.find().sort('name');
    const rows = [['ID', 'Name', 'Category', 'Price', 'Stock']];
    products.forEach(p => rows.push([p._id, p.name, p.category, p.price.toFixed(2), p.stock]));
    res.type('text/csv').attachment('products.csv').send(toCSV(rows));
  } catch (err) { next(err); }
});

module.exports = router;
