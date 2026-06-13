require('dotenv').config();

const mongoose = require('mongoose');
const Webinar = require('../src/models/Webinar');

const WEBINAR = {
  title: 'Claude Masterclass',
  description:
    'A 90-minute live workshop to master Claude AI: advanced prompting, document mastery, Computer Use, MCP automation & artifacts.',
  speakerName: 'T. Satish & Bobby',
  webinarDate: new Date('2026-07-05T04:30:00.000Z'), // 10:00 IST
  webinarTime: '10:00 AM IST',
  duration: 90,
  price: 999,
  currency: 'INR',
  meetingLink: 'https://zoom.us/j/placeholder-claude-masterclass',
  isActive: true,
};

const seed = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI is required');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  const existing = await Webinar.findOne({ title: WEBINAR.title, isActive: true });

  if (existing) {
    console.log('Webinar already exists:', existing._id.toString());
    console.log('Title:', existing.title, '| Price: ₹' + existing.price);
    await mongoose.disconnect();
    return;
  }

  const webinar = await Webinar.create(WEBINAR);
  console.log('Webinar seeded successfully');
  console.log('ID:', webinar._id.toString());
  console.log('Title:', webinar.title, '| Price: ₹' + webinar.price);

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
