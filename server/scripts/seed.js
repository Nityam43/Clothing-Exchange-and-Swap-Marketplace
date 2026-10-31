const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Swap = require('../models/Swap');

const users = [
  { name: 'Alice Green', email: 'alice@example.com', password: 'password123', city: 'Mumbai', state: 'MH' },
  { name: 'Bob Smith', email: 'bob@example.com', password: 'password123', city: 'Mumbai', state: 'MH' },
  { name: 'Admin User', email: 'admin@example.com', password: 'password123', role: 'ADMIN', city: 'Delhi', state: 'DL' },
  { name: 'Charlie Davis', email: 'charlie@example.com', password: 'password123', city: 'Pune', state: 'MH' },
  { name: 'Diana King', email: 'diana@example.com', password: 'password123', city: 'Pune', state: 'MH' }
];

const categories = ['T-Shirt', 'Shirt', 'Jeans', 'Jacket', 'Hoodie', 'Dress', 'Shoes'];
const brands = ['Levi\'s', 'Zara', 'H&M', 'Nike', 'Adidas', 'Uniqlo', 'Puma'];
const conditions = ['New', 'Like New', 'Good', 'Fair'];
const sizes = ['S', 'M', 'L', 'XL'];
const randomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Generate 30 dummy listings
const listings = Array.from({ length: 30 }).map((_, i) => ({
  title: `Stylish ${randomElement(conditions)} ${randomElement(categories)} - ${i+1}`,
  description: "A great piece of clothing looking for a new home. In good condition with minimal wear.",
  category: randomElement(categories),
  brand: randomElement(brands),
  size: randomElement(sizes),
  condition: randomElement(conditions),
  estimatedValue: Math.floor(Math.random() * 2000) + 500,
  images: [{ url: `https://picsum.photos/seed/${i + 100}/600/600` }]
}));

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for seeding...');

    await User.deleteMany();
    await Listing.deleteMany();
    await Swap.deleteMany();
    console.log('Database cleared');

    const createdUsers = await User.create(users);
    console.log('Users created');

    // Assign owners sequentially from the 5 users
    for (let i = 0; i < listings.length; i++) {
      const owner = createdUsers[i % 5];
      listings[i].owner = owner._id;
      listings[i].city = owner.city;
      listings[i].state = owner.state;
    }

    await Listing.create(listings);
    console.log(`Created ${listings.length} listings`);

    console.log('Data seeding completed successfully!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedDB();
