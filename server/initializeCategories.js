import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Category from './models/Category.js';
import User from './models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const initializeCategories = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/edusphere');
    console.log('MongoDB Connected');

    // Find any admin user to use as creator
    const admin = await User.findOne({ role: 'admin' });
    
    if (!admin) {
      console.error('No admin user found. Please create an admin first.');
      process.exit(1);
    }
    

    // Check if General category already exists
    const existingCategory = await Category.findOne({ name: 'General' });
    
    if (existingCategory) {
      console.log('✓ General category already exists');
    } else {
      // Create default General category
      await Category.create({
        name: 'General',
        description: 'General study materials and notes',
        color: '#10b981',
        icon: 'FolderOpen',
        isDefault: true,
        isActive: true,
        createdBy: admin._id
      });
      console.log('✓ Created default "General" category');
    }

    // Optional: Create some additional default categories
    const additionalCategories = [
      { name: 'Lecture Notes', description: 'Notes from class lectures', color: '#3b82f6' },
      { name: 'Study Material', description: 'Study guides and reference materials', color: '#8b5cf6' },
      { name: 'Practice Problems', description: 'Practice questions and exercises', color: '#f59e0b' },
      { name: 'Solutions', description: 'Solutions to problems and exercises', color: '#06b6d4' }
    ];

    for (const catData of additionalCategories) {
      const exists = await Category.findOne({ name: catData.name });
      if (!exists) {
        await Category.create({
          ...catData,
          icon: 'FolderOpen',
          isDefault: false,
          isActive: true,
          createdBy: admin._id
        });
        console.log(`✓ Created "${catData.name}" category`);
      } else {
        console.log(`✓ "${catData.name}" category already exists`);
      }
    }

    console.log('\n✅ Category initialization complete!');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing categories:', error);
    process.exit(1);
  }
};

initializeCategories();
