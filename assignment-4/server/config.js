module.exports = {
  PORT: 3000,
  MONGO_URL: process.env.MONGO_URL || 'mongodb://localhost:27017/uniworth',
  JWT_SECRET: process.env.JWT_SECRET || 'uniworth_dev_secret_change_me'
};
