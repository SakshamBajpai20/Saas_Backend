const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { MONGODB_URI } = require('./config');
const Tenant = require('./models/Tenant');
const User = require('./models/User');

async function run() {
  await mongoose.connect(MONGODB_URI);

  // Remove existing for idempotence (only for test env)
  await Tenant.deleteMany({});
  await User.deleteMany({});

  const acme = new Tenant({ name: 'Acme', slug: 'acme', plan: 'free' });
  const globex = new Tenant({ name: 'Globex', slug: 'globex', plan: 'free' });
  await acme.save();
  await globex.save();

  const pwHash = await bcrypt.hash('password', 10);

  const users = [
    { email: 'admin@acme.test', role: 'admin', tenant: acme._id },
    { email: 'user@acme.test', role: 'member', tenant: acme._id },
    { email: 'admin@globex.test', role: 'admin', tenant: globex._id },
    { email: 'user@globex.test', role: 'member', tenant: globex._id }
  ].map(u => ({ ...u, passwordHash: pwHash }));

  await User.insertMany(users);
  console.log('Seeded tenants and users (password: password)');
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
