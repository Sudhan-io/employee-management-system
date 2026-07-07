const mongoose = require('mongoose');
require('dotenv').config({ path: '../.env' }); // Load environmental variables from the backend parent directory

const Admin = require('../models/Admin');

const resetAdmin = async () => {
  try {
    // Connect to database
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/college_ems');

    // Delete all admins in the database
    console.log('Clearing admin collections...');
    await Admin.deleteMany({});
    
    console.log('\n✅ Admin account successfully cleared from database!');
    console.log('You can now refresh the browser, and you will be redirected to the /register page.');
  } catch (error) {
    console.error('Error resetting admin:', error.message);
  } finally {
    // Terminate connection
    await mongoose.disconnect();
    process.exit(0);
  }
};

resetAdmin();
