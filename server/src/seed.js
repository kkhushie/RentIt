/**
 * Fills the database with demo users and listings.
 * Run: npm run seed   (WARNING: clears existing RentIt data)
 */
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';
import { Product } from './models/Product.js';
import { Booking } from './models/Booking.js';
import { Payment } from './models/Payment.js';
import { Review } from './models/Review.js';
import { Notification } from './models/Notification.js';

const listings = [
  ['Canon EOS 200D DSLR with 18-55mm lens', 'cameras', 'like_new', 650, 5000, 'Ahmedabad', 'Navrangpura',
    'Lightweight DSLR, perfect for weddings, trips and YouTube shoots. Comes with charger, 2 batteries, a 64 GB card and a carry bag.'],
  ['Epson Full HD Projector', 'electronics', 'good', 900, 4000, 'Ahmedabad', 'Satellite',
    '3500 lumens projector with HDMI cable and 100-inch screen. Great for movie nights, presentations and events.'],
  ['Decathlon Hybrid Bicycle', 'sports', 'good', 250, 2000, 'Gandhinagar', 'Sector 21',
    '21-gear hybrid cycle with helmet and lock. Well maintained, ideal for city rides and weekend trails.'],
  ['Bosch Drill Machine Kit', 'tools', 'like_new', 200, 1500, 'Ahmedabad', 'Bopal',
    '13 mm impact drill with a full set of bits and wall plugs. Ideal for home fixes and furniture assembly.'],
  ['4-Person Camping Tent', 'travel', 'good', 300, 1500, 'Vadodara', 'Alkapuri',
    'Waterproof dome tent for 4 people with ground sheet and carry bag. Easy setup in 10 minutes.'],
  ['Study Table with Chair', 'furniture', 'good', 120, 1000, 'Ahmedabad', 'Vastrapur',
    'Sturdy engineered-wood study table with a cushioned chair. Perfect for students on short stays.'],
  ['JBL PartyBox Speaker', 'events', 'like_new', 1200, 6000, 'Surat', 'Adajan',
    'Powerful Bluetooth party speaker with lights and a wireless mic. 12-hour battery life.'],
  ['Kindle Paperwhite', 'books', 'like_new', 100, 2500, 'Ahmedabad', 'Maninagar',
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
      city: 'Ahmedabad',
      bio: 'I rent out my gadgets when I am not using them.',
    },
    { name: 'Rahul Renter', email: 'renter@rentit.test', googleId: 'seed-renter', city: 'Ahmedabad' },
  ]);

  await Product.create(
    listings.map(([title, category, condition, pricePerDay, securityDeposit, city, area, description], i) => ({
      owner: i % 3 === 2 ? renter._id : owner._id,
      title,
      category,
      condition,
      pricePerDay,
      securityDeposit,
      description,
      location: { city, area },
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
