const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'admin' },
  name: { type: String, required: true },
  email: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date, default: null }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

const UserModel = mongoose.model('User', userSchema);

// MongoDB connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/sims_db';
    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB connected successfully');
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    return false;
  }
};

// Create admin user
const createAdmin = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await UserModel.findOne({ username: 'fabriceAdmin' });
    
    if (existingAdmin) {
      console.log('⚠️ Admin user already exists!');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('Username:', existingAdmin.username);
      console.log('Role:', existingAdmin.role);
      console.log('Name:', existingAdmin.name);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      process.exit(0);
    }
    
    // Create new admin
    const admin = new UserModel({
      username: 'fabriceAdmin',
      password: '0794784541',
      name: 'Fabrice Admin',
      role: 'admin',
      email: 'fabrice@sims.com',
      isActive: true
    });
    
    await admin.save();
    
    console.log('✅ Admin user created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Username: fabriceAdmin');
    console.log('Password: 0794784541');
    console.log('Role: admin');
    console.log('Name: Fabrice Admin');
    console.log('Email: fabrice@sims.com');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('📡 Database connection closed');
  }
};

// Run the script
const run = async () => {
  console.log('🔌 Connecting to MongoDB...');
  const connected = await connectDB();
  if (connected) {
    await createAdmin();
  } else {
    console.log('❌ Failed to connect to database. Please make sure MongoDB is running.');
    console.log('');
    console.log('💡 To fix this issue:');
    console.log('   1. Install MongoDB from: https://www.mongodb.com/try/download/community');
    console.log('   2. Start MongoDB service:');
    console.log('      - Windows: "net start MongoDB"');
    console.log('      - Mac: "brew services start mongodb-community"');
    console.log('      - Linux: "sudo systemctl start mongod"');
    console.log('   3. Or use MongoDB Atlas (cloud):');
    console.log('      - Create free account at https://www.mongodb.com/atlas');
    console.log('      - Get connection string and update .env file');
  }
  process.exit();
};

run();