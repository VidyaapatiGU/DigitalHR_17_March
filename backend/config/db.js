const mongoose = require("mongoose");
const logger = require("../config/logger.js");

const connectToMongo = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  if (!process.env.MONGOURL) {
    const error = new Error("MongoDB connection is not configured");
    error.name = "MongoConfigurationError";
    throw error;
  }

  const state = globalThis.__digitalHrMongoConnection || {};
  if (!state.promise) {
    state.promise = mongoose.connect(process.env.MONGOURL, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    }).then((connection) => connection.connection).catch((error) => {
      state.promise = null;
      throw error;
    });
    globalThis.__digitalHrMongoConnection = state;
  }

  return state.promise;
};

module.exports = connectToMongo;
