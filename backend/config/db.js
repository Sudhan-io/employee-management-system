const mongoose = require('mongoose');

// This function establishes a connection to the MongoDB database using Mongoose.
// We make it asynchronous because connecting to a database takes time (network request).
const connectDB = async () => {
  try {
    // We retrieve the URI from environmental variables for security and flexibility.
    const conn = await mongoose.connect(process.env.MONGO_URI);
    
    // Once connection is successful, log the host to verify we are connected to the correct database instance.
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails, log the error details clearly for debugging.
    console.error(`Database Connection Error: ${error.message}`);
    // Exit the process with failure code (1) since the application cannot function without the database.
    process.exit(1);
  }
};

module.exports = connectDB;
