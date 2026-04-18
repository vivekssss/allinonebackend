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
  UserPreference,
  BatteryHealth,
  DeviceDiagnostic,
  DownloadTask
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
      BatteryHealth.deleteMany({}),
      DeviceDiagnostic.deleteMany({}),
      DownloadTask.deleteMany({}),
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

    // 8. Create Battery Health History
    console.log('🔋 Creating battery health data...');
    const batteryRecords = [];
    for (let i = 0; i < 15; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      batteryRecords.push({
        userId: user._id,
        batteryLevel: 20 + Math.floor(Math.random() * 80),
        batteryHealth: i < 5 ? 'good' : i < 12 ? 'fair' : 'poor',
        cycleCount: 300 + i * 15,
        temperature: 25 + Math.random() * 12,
        voltage: 3.5 + Math.random() * 0.8,
        estimatedLifespanMonths: Math.max(6, 36 - i),
        chargingSpeed: ['slow', 'normal', 'fast', 'rapid'][Math.floor(Math.random() * 4)] as any,
        lastFullCharge: date,
        degradationPercent: 5 + i * 1.5,
        capacityMah: 5000 - i * 50,
        designCapacityMah: 5000,
        chargingWatts: [5, 10, 18, 25, 33][Math.floor(Math.random() * 5)],
        isCharging: Math.random() > 0.7,
        powerSource: 'battery' as const,
        screenOnTime: Math.floor(Math.random() * 480),
        estimatedTimeRemaining: Math.floor(Math.random() * 600),
        timestamp: date,
      });
    }
    await BatteryHealth.insertMany(batteryRecords);

    // 9. Create Device Diagnostics
    console.log('🔍 Creating device diagnostics...');
    const diagnostics = [
      { componentType: 'cpu', componentName: 'Snapdragon 8 Gen 2', status: 'healthy', healthPercent: 95, description: 'CPU operating within normal parameters', details: { model: 'Snapdragon 8 Gen 2', temperature: 38, usage: 32 }, recommendations: [] },
      { componentType: 'ram', componentName: '8GB LPDDR5X', status: 'healthy', healthPercent: 88, description: 'RAM usage is moderate', details: { model: 'LPDDR5X', usage: 62 }, recommendations: ['Close unused apps to free up memory'] },
      { componentType: 'battery', componentName: 'Li-Po 5000mAh', status: 'warning', healthPercent: 72, description: 'Battery showing signs of degradation', details: { model: 'Li-Po', temperature: 31 }, recommendations: ['Avoid charging overnight', 'Keep battery between 20-80%'] },
      { componentType: 'storage', componentName: '256GB UFS 4.0', status: 'healthy', healthPercent: 92, description: 'Storage health is good', details: { model: 'UFS 4.0', usage: 37 }, recommendations: [] },
      { componentType: 'screen', componentName: '6.7" AMOLED 120Hz', status: 'healthy', healthPercent: 98, description: 'Display functioning normally', details: { model: 'AMOLED' }, recommendations: [] },
      { componentType: 'camera', componentName: '50MP Main + 12MP Ultra', status: 'healthy', healthPercent: 100, description: 'Camera modules working perfectly', details: { model: '50MP IMX890' }, recommendations: [] },
      { componentType: 'speaker', componentName: 'Dual Stereo Speakers', status: 'healthy', healthPercent: 96, description: 'Audio output normal', details: { model: 'Stereo' }, recommendations: [] },
      { componentType: 'wifi', componentName: 'Wi-Fi 6E', status: 'healthy', healthPercent: 90, description: 'WiFi connection stable', details: { model: 'Wi-Fi 6E' }, recommendations: [] },
      { componentType: 'bluetooth', componentName: 'Bluetooth 5.3', status: 'healthy', healthPercent: 100, description: 'Bluetooth working normally', details: { model: 'BT 5.3' }, recommendations: [] },
      { componentType: 'gps', componentName: 'Dual-band GPS', status: 'healthy', healthPercent: 94, description: 'GPS accuracy is good', details: { model: 'L1+L5' }, recommendations: [] },
      { componentType: 'software', componentName: 'Android 14', status: 'warning', healthPercent: 78, description: 'Software update available', details: { version: 'Android 14', errors: 3, lastError: 'Background process crash in com.ads.worker' }, recommendations: ['Update to latest security patch', 'Clear system cache'] },
      { componentType: 'sensors', componentName: 'Accelerometer + Gyro', status: 'healthy', healthPercent: 100, description: 'All sensors calibrated', details: { model: 'IMU' }, recommendations: [] },
    ];
    await DeviceDiagnostic.insertMany(diagnostics.map(d => ({ ...d, userId: user._id, lastChecked: new Date() })));

    console.log('✅ Seeding complete! Database is now fully initialized.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
