const { MongoClient } = require('mongodb');
const bcrypt = require('bcrypt');

async function seedDatabase() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/ibratf';
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db();
    
    // Create users collection
    const usersCollection = db.collection('users');
    
    // Check if users already exist
    const existingUsers = await usersCollection.find({}).toArray();
    if (existingUsers.length > 0) {
      console.log('Users already exist, skipping seed');
      return;
    }

    // Hash passwords
    const adminPassword = await bcrypt.hash('admin123', 10);
    const sellerPassword = await bcrypt.hash('seller123', 10);

    // Insert demo users
    const users = [
      {
        email: 'admin@example.com',
        passwordHash: adminPassword,
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        email: 'seller@example.com',
        passwordHash: sellerPassword,
        role: 'seller',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    const result = await usersCollection.insertMany(users);
    console.log(`Created ${result.insertedCount} users`);

    // Create sellers collection and add seller profile
    const sellersCollection = db.collection('sellers');
    const sellerUser = users.find(u => u.role === 'seller');
    
    if (sellerUser) {
      await sellersCollection.insertOne({
        userId: sellerUser._id,
        phone: '+998901234567',
        availability: 'available',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('Created seller profile');
    }

    console.log('Database seeded successfully!');
    console.log('Demo accounts:');
    console.log('Admin: admin@example.com / admin123');
    console.log('Seller: seller@example.com / seller123');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await client.close();
  }
}

seedDatabase();
