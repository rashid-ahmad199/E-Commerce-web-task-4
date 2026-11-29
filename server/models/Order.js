const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    price: Number,
    qty: Number
  }],
  total: { type: Number, required: true },
  status: { type: String, enum: ['Paid', 'Shipped', 'Delivered', 'Cancelled'], default: 'Paid' },
  shipping: { name: String, address: String, phone: String },
  paymentMethod: { type: String, default: 'Mock Card' },
  paymentLast4: String
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
