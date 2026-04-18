import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import path from 'path';
import bcrypt from 'bcryptjs';
import {
  User,
  AppInfo,
  DeviceStat,
  BoostHistory,
  MediaMetadata,
  OptimizationAction,
  Photo,
  UserPreference
} from '../models';

dotenv.config({ path: path.join(process.cwd(), '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined');
  process.exit(1);
}

const SEED_USER = {
  name: 'Demo User',
  email: 'demo@closingall.com',
  password: 'password123',
};

async function seed() {
  try {
    console.log('🌱 Starting database seeding...');
    await mongoose.connect(MONGODB_URI!);
    console.log('✅ Connected to MongoDB');

    // 1. Clear existing data
    console.log('🧹 Cleaning existing data...');
    await Promise.all([
      User.deleteMany({}),
      AppInfo.deleteMany({}),
      DeviceStat.deleteMany({}),
      BoostHistory.deleteMany({}),
      MediaMetadata.deleteMany({}),
      OptimizationAction.deleteMany({}),
      Photo.deleteMany({}),
      UserPreference.deleteMany({}),
    ]);

    // 2. Create Demo User
    console.log('👤 Creating demo user...');
    const hashedPassword = await bcrypt.hash(SEED_USER.password, 10);
    const user = await User.create({
      ...SEED_USER,
      password: hashedPassword,
    });

    // 3. Create User Preferences
    console.log('⚙️ Creating user preferences...');
    await UserPreference.create({
      userId: user._id,
      autoBoostEnabled: true,
      theme: 'dark',
      notificationsEnabled: true,
    });

    // 4. Create App Info (Sample apps)
    console.log('📱 Creating sample apps...');
    const sampleApps = [
      { appName: 'Facebook', packageName: 'com.facebook.katana', category: 'user', cpuUsage: 15.5, memoryUsage: 450, isRunning: true, dangerLevel: 'moderate' },
      { appName: 'Instagram', packageName: 'com.instagram.android', category: 'user', cpuUsage: 12.0, memoryUsage: 380, isRunning: true, dangerLevel: 'safe' },
      { appName: 'System UI', packageName: 'com.android.systemui', category: 'system', cpuUsage: 2.1, memoryUsage: 120, isRunning: true, dangerLevel: 'safe' },
      { appName: 'Mining App', packageName: 'com.crypto.miner', category: 'background', cpuUsage: 85.0, memoryUsage: 800, isRunning: true, dangerLevel: 'dangerous', description: 'Hidden crypto miner detected' },
      { appName: 'WhatsApp', packageName: 'com.whatsapp', category: 'user', cpuUsage: 5.4, memoryUsage: 210, isRunning: true, dangerLevel: 'safe' },
    ];
    await AppInfo.insertMany(sampleApps.map(app => ({ ...app, userId: user._id })));

    // 5. Create Device Stats History (Last 7 days)
    console.log('📊 Creating device stats history...');
    const statsHistory = [];
    for (let i = 0; i < 20; i++) {
        const date = new Date();
        date.setHours(date.getHours() - (i * 4));
        statsHistory.push({
            userId: user._id,
            cpuUsage: 10 + Math.random() * 40,
            memoryTotal: 8000,
            memoryUsed: 3000 + Math.random() * 2000,
            memoryFree: 3000,
            batteryLevel: 100 - (i * 2),
            batteryCharging: false,
            storageTotal: 128000,
            storageUsed: 45000,
            storageFree: 83000,
            deviceModel: 'Pixel 7 Pro',
            osVersion: 'Android 14',
            appCount: 12 + Math.floor(Math.random() * 10),
            performanceScore: 70 + Math.random() * 25,
            timestamp: date
        });
    }
    await DeviceStat.insertMany(statsHistory);

    // 6. Create Optimization Actions
    console.log('🚀 Creating optimization logs...');
    await OptimizationAction.create({
      userId: user._id,
      actionType: 'full_optimization',
      status: 'completed',
      totalMemoryFreed: 1250,
      totalCpuFreed: 45.5,
      duration: 1200,
      appsKilled: [
          { appName: 'Facebook', packageName: 'com.facebook.katana', memoryFreed: 450, cpuUsage: 15, dangerLevel: 'moderate' },
          { appName: 'Mining App', packageName: 'com.crypto.miner', memoryFreed: 800, cpuUsage: 85, dangerLevel: 'dangerous' }
      ]
    });

    // 7. Create Media/Photos
    console.log('🖼️ Creating media metadata and photos...');
    await Photo.create({
        userId: user._id,
        uri: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
        filename: 'landscape.jpg',
        width: 1920,
        height: 1080,
        fileSize: 2500000,
        mimeType: 'image/jpeg',
        tags: ['nature', 'scenic']
    });

    await MediaMetadata.create({
        userId: user._id,
        filePath: '/sdcard/Music/awesome_track.mp3',
        fileName: 'awesome_track.mp3',
        fileType: 'audio',
        title: 'Cyberpunk Beat',
        artist: 'Antigravity AI',
        duration: 180,
        fileSize: 5000000
    });

    console.log('✅ Seeding complete! Database is now fully initialized.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
