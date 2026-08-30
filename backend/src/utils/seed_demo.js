const bcrypt = require('bcryptjs');
const User = require('../models/User');

/**
 * Seeds SIH Demo User Accounts for local development & demonstration.
 */
const seedDemoAccounts = async () => {
  try {
    const demoPassword = process.env.DEMO_USER_PASSWORD || 'CivicAI@2026';
    const passwordHash = await bcrypt.hash(demoPassword, 10);

    const demoUsers = [
      {
        name: 'Demo Citizen',
        email: process.env.DEMO_CITIZEN_EMAIL || 'citizen@civic.ai',
        passwordHash,
        role: 'citizen'
      },
      {
        name: 'Roads Authority Officer',
        email: process.env.DEMO_ROADS_AUTHORITY_EMAIL || 'roads.authority@civic.ai',
        passwordHash,
        role: 'authority',
        department: 'Roads & Public Works Department'
      },
      {
        name: 'Sanitation Authority Officer',
        email: process.env.DEMO_SANITATION_AUTHORITY_EMAIL || 'sanitation.authority@civic.ai',
        passwordHash,
        role: 'authority',
        department: 'Solid Waste & Sanitation Department'
      },
      {
        name: 'System Administrator',
        email: process.env.DEMO_ADMIN_EMAIL || 'admin@civic.ai',
        passwordHash,
        role: 'admin'
      }
    ];

    for (const u of demoUsers) {
      await User.findOneAndUpdate(
        { email: u.email },
        { $setOnInsert: u },
        { upsert: true, new: true }
      );
    }

    console.log('[Seed Demo Accounts] SIH Demo user accounts seeded successfully.');
  } catch (error) {
    console.error('[Seed Demo Accounts] Error seeding demo accounts:', error.message);
  }
};

module.exports = seedDemoAccounts;
