const router = require('express').Router();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

router.use(protect);

async function restock(order) {
  for (const it of order.items) await Product.updateOne({ _id: it.product }, { $inc: { stock: it.qty } });
}

// POST /api/orders  (checkout with MOCK payment - no real card is charged or stored)
router.post('/', async (req, res, next) => {
  const reserved = [];
  try {
    const { items, shipping = {}, card = {} } = req.body;
    if (!Array.isArray(items) || items.length === 0 || items.length > 50)
      return res.status(400).json({ message: 'Cart is empty' });

    const name = String(shipping.name || '').trim();
    const address = String(shipping.address || '').trim();
    const phone = String(shipping.phone || '').trim();
    if (!name || address.length < 5) return res.status(400).json({ message: 'Name and full address are required' });

    const number = String(card.number || '').replace(/\s+/g, '');
    if (!/^\d{16}$/.test(number)) return res.status(400).json({ message: 'Card number must be 16 digits' });
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(String(card.expiry || ''))) return res.status(400).json({ message: 'Expiry must be MM/YY' });
    if (!/^\d{3,4}$/.test(String(card.cvc || ''))) return res.status(400).json({ message: 'CVC must be 3 or 4 digits' });
    if (number.endsWith('0000')) return res.status(402).json({ message: 'Mock payment declined (card ending 0000)' });

    const lines = [];
    let total = 0;
    for (const it of items) {
      const qty = Number(it.qty);
      if (!mongoose.isValidObjectId(it.productId) || !Number.isInteger(qty) || qty < 1 || qty > 99) {
        for (const r of reserved) await Product.updateOne({ _id: r.product }, { $inc: { stock: r.qty } });
        return res.status(400).json({ message: 'Invalid cart item' });
      }
      // Atomic stock reservation prevents overselling
      const p = await Product.findOneAndUpdate({ _id: it.productId, stock: { $gte: qty } }, { $inc: { stock: -qty } }, { new: true });
      if (!p) {
        for (const r of reserved) await Product.updateOne({ _id: r.product }, { $inc: { stock: r.qty } });
        return res.status(400).json({ message: 'An item is out of stock or no longer available' });
      }
      reserved.push({ product: p._id, qty });
      lines.push({ product: p._id, name: p.name, price: p.price, qty });
      total += p.price * qty; // price always taken from the database, never from the client
    }

    const order = await Order.create({
      user: req.user._id, items: lines, total: Math.round(total * 100) / 100,
      shipping: { name, address, phone }, paymentLast4: number.slice(-4)
    });
    res.status(201).json(order);
  } catch (err) {
    for (const r of reserved) await Product.updateOne({ _id: r.product }, { $inc: { stock: r.qty } }).catch(() => {});
    next(err);
  }
});

// GET /api/orders/mine
router.get('/mine', async (req, res, next) => {
  try { res.json(await Order.find({ user: req.user._id }).sort('-createdAt')); } catch (err) { next(err); }
});

// PUT /api/orders/:id/cancel
router.put('/:id/cancel', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid ID' });
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'Paid') return res.status(400).json({ message: 'Only paid, unshipped orders can be cancelled' });
    order.status = 'Cancelled';
    await order.save();
    await restock(order);
    res.json(order);
  } catch (err) { next(err); }
});

module.exports = router;
