require('dotenv').config();

module.exports = {
  MONGODB_URI: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/notes-saas",
  JWT_SECRET: process.env.JWT_SECRET || "SecretKey",
  PORT: process.env.PORT || 3000
};


