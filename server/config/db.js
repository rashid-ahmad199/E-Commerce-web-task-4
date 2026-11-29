const mongoose = require('mongoose');
const dns = require('dns');

// Optional: some ISPs block the SRV DNS lookup used by mongodb+srv:// strings.
// Set DNS_SERVERS=8.8.8.8,1.1.1.1 in .env to work around it locally.
if (process.env.DNS_SERVERS) dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()));

module.exports = async function connectDB() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set in .env');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
};
