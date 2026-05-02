import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from './models/Category.js';

dotenv.config();

const initCategories = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/edusphere');
    console.log('MongoDB Connected');

    // Check if General category exists
    const existingGeneral = await Category.findOne({ name: 'General' });
    
    if (existingGeneral) {
      console.log('✅ General category already exists');
    } else {
      // Create default General category
      await Category.create({
        name: 'General',
        description: 'General notes and materials',
        color: '#6b7280', // gray-500
        icon: 'FolderOpen',
        isDefault: true,
        isActive: true,
        createdBy: new mongoose.Types.ObjectId() // Placeholder, will be replaced by first admin
      });
      console.log('✅ Default "General" category created successfully');
    }

    // Close connection
    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing categories:', error);
    process.exit(1);
  }
};

initCategories();
