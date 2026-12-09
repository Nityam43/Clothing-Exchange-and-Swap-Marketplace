/**
 * Non-Destructive Database Migration Script: USD -> INR (Indian Subcontinent)
 * Safely recalculates listing and swap valuations using the INR valueCalculator
 * and populates default country ('India') without deleting any existing user or record.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Swap = require('../models/Swap');
const { calculateValue } = require('../services/valueCalculator');

async function migrateToINR() {
  try {
    console.log('[Migration] Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('[Migration] Connected.');

    // 1. Ensure all existing users have Indian Subcontinent country set
    const userRes = await User.updateMany(
      { $or: [{ country: { $exists: false } }, { country: '' }, { country: null }] },
      { $set: { country: 'India' } }
    );
    console.log(`[Migration] Updated country on ${userRes.modifiedCount} users.`);

    // 2. Recalculate INR estimatedValue for every listing & set country if missing
    const listings = await Listing.find();
    const valMap = new Map();
    let updatedListings = 0;

    for (const listing of listings) {
      const inrValue = calculateValue(listing.category, listing.brand, listing.condition);
      const needsUpdate =
        listing.estimatedValue !== inrValue || !listing.country;

      valMap.set(listing._id.toString(), inrValue);

      if (needsUpdate) {
        listing.estimatedValue = inrValue;
        if (!listing.country) listing.country = 'India';
        await listing.save();
        updatedListings++;
      }
    }
    console.log(`[Migration] Recalculated INR prices on ${updatedListings} / ${listings.length} listings.`);

    // 3. Synchronize swap offeredValue and requestedValue with new INR item prices
    const swaps = await Swap.find();
    let updatedSwaps = 0;

    for (const swap of swaps) {
      const newOffered = valMap.get(swap.offeredItem?.toString());
      const newRequested = valMap.get(swap.requestedItem?.toString());
      let changed = false;

      if (newOffered !== undefined && swap.offeredValue !== newOffered) {
        swap.offeredValue = newOffered;
        changed = true;
      }
      if (newRequested !== undefined && swap.requestedValue !== newRequested) {
        swap.requestedValue = newRequested;
        changed = true;
      }

      if (changed) {
        await swap.save();
        updatedSwaps++;
      }
    }
    console.log(`[Migration] Synchronized INR values on ${updatedSwaps} / ${swaps.length} swaps.`);

    // 4. Print new summary statistics
    const refreshed = await Listing.find().select('estimatedValue').lean();
    const vals = refreshed.map((l) => l.estimatedValue);
    if (vals.length > 0) {
      const min = Math.min(...vals);
      const max = Math.max(...vals);
      const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      console.log(`[Migration] INR Price Telemetry => Min: ₹${min} | Avg: ₹${avg} | Max: ₹${max}`);
    }

    await mongoose.connection.close();
    console.log('✓ Non-destructive INR migration completed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('[Migration Error]:', err);
    process.exit(1);
  }
}

migrateToINR();
