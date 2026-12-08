/**
 * Fills the database with demo users and listings.
 * Run: npm run seed   (WARNING: clears existing RentIt data)
 */
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';
import { Product, CAMPUS_CITY } from './models/Product.js';
import { Booking } from './models/Booking.js';
import { Payment } from './models/Payment.js';
import { Review } from './models/Review.js';
import { Notification } from './models/Notification.js';

const listings = [
  ['Canon EOS 200D DSLR with 18-55mm lens', 'cameras', 'like_new', 650, 5000, 'Boys Hostel',
    'Lightweight DSLR, perfect for weddings, trips and YouTube shoots. Comes with charger, 2 batteries, a 64 GB card and a carry bag.'],
  ['Epson Full HD Projector', 'electronics', 'good', 900, 4000, 'Lecture Theatre (LT)',
    '3500 lumens projector with HDMI cable and 100-inch screen. Great for movie nights, presentations and events.'],
  ['Decathlon Hybrid Bicycle', 'sports', 'good', 250, 2000, 'Sports Complex',
    '21-gear hybrid cycle with helmet and lock. Well maintained, ideal for getting around campus and weekend trails.'],
  ['Bosch Drill Machine Kit', 'tools', 'like_new', 200, 1500, 'Lab Complex',
    '13 mm impact drill with a full set of bits and wall plugs. Ideal for home fixes and furniture assembly.'],
  ['4-Person Camping Tent', 'travel', 'good', 300, 1500, 'Main Gate',
    'Waterproof dome tent for 4 people with ground sheet and carry bag. Easy setup in 10 minutes.'],
  ['Study Table with Chair', 'furniture', 'good', 120, 1000, 'Girls Hostel',
    'Sturdy engineered-wood study table with a cushioned chair. Perfect for hostel rooms.'],
  ['JBL PartyBox Speaker', 'events', 'like_new', 1200, 6000, 'Student Activity Centre (SAC)',
    'Powerful Bluetooth party speaker with lights and a wireless mic. 12-hour battery life.'],
  ['Kindle Paperwhite', 'books', 'like_new', 100, 2500, 'Resource Centre (Library)',
    'Waterproof e-reader preloaded with classics. Light enough for travel, battery lasts weeks.'],
];

async function seed() {
  await connectDB(env.mongoUri);
  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Booking.deleteMany({}),
    Payment.deleteMany({}),
    Review.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  // These two just own the demo listings below so Browse/Home have content
  // to show — they have no real Google account, so nobody can sign in as
  // them. Sign in with your own campus Google account to act as a renter or
  // owner yourself.
  const [owner, renter] = await User.create([
    {
      name: 'Priya Owner',
      email: 'owner@rentit.test',
      googleId: 'seed-owner',
      city: 'Boys Hostel',
      bio: 'I rent out my gadgets when I am not using them.',
    },
    { name: 'Rahul Renter', email: 'renter@rentit.test', googleId: 'seed-renter', city: 'Girls Hostel' },
  ]);

  await Product.create(
    listings.map(([title, category, condition, pricePerDay, securityDeposit, area, description], i) => ({
      owner: i % 3 === 2 ? renter._id : owner._id,
      title,
      category,
      condition,
      pricePerDay,
      securityDeposit,
      description,
      location: { city: CAMPUS_CITY, area },
      minDays: 1,
      maxDays: 30,
    }))
  );

  console.log('Seed complete — demo listings are owned by owner@rentit.test / renter@rentit.test.');
  console.log('Sign in yourself with your own campus Google account to browse, rent, or list.');
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
