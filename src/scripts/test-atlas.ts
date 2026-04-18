import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env.local
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined in .env.local');
  process.exit(1);
}

async function testConnection() {
  console.log('Connecting to:', MONGODB_URI?.replace(/:([^:@]+)@/, ':****@'));
  try {
    await mongoose.connect(MONGODB_URI!);
    console.log('✅ Successfully connected to MongoDB Atlas!');
    
    // Create a temporary collection and document to make it "show" in Atlas
    const TestModel = mongoose.model('ConnectionTest', new mongoose.Schema({ date: Date }));
    await TestModel.create({ date: new Date() });
    console.log('✅ Test document created. The database "closingall" should now be visible in Atlas.');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    process.exit(1);
  }
}

testConnection();
