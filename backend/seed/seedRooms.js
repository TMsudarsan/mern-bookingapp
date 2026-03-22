require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Room = require('../models/Room');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected to MongoDB');
};

const singleImages = [
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&auto=format&fit=crop',
];

const doubleImages = [
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop',
];

const familyImages = [
  'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&auto=format&fit=crop',
];

const roomData = [];

// 20 Single Rooms (S101–S120)
for (let i = 1; i <= 20; i++) {
  roomData.push({
    type: 'Single',
    roomNumber: `S${100 + i}`,
    totalRooms: 1,
    pricePerNight: 1999,
    maxGuests: 2,
    amenities: ['WiFi', 'AC', 'TV', 'Hot Water', 'Room Service'],
    images: singleImages,
    description:
      'A cozy and elegantly designed single room perfect for solo travelers or couples. Features a plush queen-sized bed, modern amenities, and a serene ambiance.',
    isAvailable: true,
  });
}

// 30 Double Rooms (D101–D130)
for (let i = 1; i <= 30; i++) {
  roomData.push({
    type: 'Double',
    roomNumber: `D${100 + i}`,
    totalRooms: 1,
    pricePerNight: 3499,
    maxGuests: 4,
    amenities: ['WiFi', 'AC', 'Smart TV', 'Mini Bar', 'Hot Water', 'Room Service', 'Safe Locker'],
    images: doubleImages,
    description:
      'Spacious double room ideal for families or groups of friends. Features two queen-sized beds, premium furnishings, and breathtaking views of the hotel grounds.',
    isAvailable: true,
  });
}

// 10 Family Rooms (F101–F110)
for (let i = 1; i <= 10; i++) {
  roomData.push({
    type: 'Family',
    roomNumber: `F${100 + i}`,
    totalRooms: 1,
    pricePerNight: 5999,
    maxGuests: 6,
    amenities: [
      'WiFi',
      'AC',
      'Smart TV',
      'Mini Bar',
      'Hot Water',
      'Room Service',
      'Safe Locker',
      'Balcony',
      'Kitchenette',
      'Bathtub',
    ],
    images: familyImages,
    description:
      'Our luxurious family suite offers an unparalleled experience with a master bedroom, a cozy living area, and a kitchenette. Perfect for families seeking a home-away-from-home experience.',
    isAvailable: true,
  });
}

const seedRooms = async () => {
  try {
    await connectDB();

    const existing = await Room.countDocuments();
    if (existing > 0) {
      console.log(`⚠️  Database already has ${existing} rooms. Clearing and reseeding...`);
      await Room.deleteMany();
    }

    await Room.insertMany(roomData);
    console.log(`✅ Successfully seeded ${roomData.length} rooms:`);
    console.log(`   - 20 Single Rooms @ ₹1,999/night`);
    console.log(`   - 30 Double Rooms @ ₹3,499/night`);
    console.log(`   - 10 Family Rooms @ ₹5,999/night`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedRooms();
