import dns from "node:dns";
import mongoose from "mongoose";

const READY_STATE_LABELS = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

const isSrvDnsError = (error) =>
  Boolean(error?.message && /querySrv\s+(ECONNREFUSED|ESERVFAIL|ETIMEOUT|EREFUSED)/i.test(error.message));

/**
 * Connects to MongoDB using Mongoose and logs connection state.
 * Includes an automatic DNS fallback for Windows/ISP resolvers that refuse mongodb+srv lookups.
 */
export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/healthsakhi_ai";
  const connectOpts = { serverSelectionTimeoutMS: 8000 };

  try {
    const conn = await mongoose.connect(mongoUri, connectOpts);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return true;
  } catch (error) {
    if (mongoUri.startsWith("mongodb+srv://") && isSrvDnsError(error)) {
      console.warn("Atlas SRV DNS lookup refused by system resolver; retrying with public DNS (8.8.8.8, 1.1.1.1)...");
      try {
        dns.setDefaultResultOrder?.("ipv4first");
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        const retryConn = await mongoose.connect(mongoUri, connectOpts);
        console.log(`MongoDB connected: ${retryConn.connection.host}/${retryConn.connection.name}`);
        return true;
      } catch (retryError) {
        console.error(`MongoDB connection error after DNS fallback: ${retryError.message}`);
      }
    } else {
      console.error(`MongoDB connection error: ${error.message}`);
    }

    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    }
    return false;
  }
};

/**
 * Returns the current Mongoose connection status for health checks.
 */
export const getDatabaseStatus = () => {
  const readyState = mongoose.connection.readyState;
  return {
    connected: readyState === 1,
    state: READY_STATE_LABELS[readyState] || "unknown",
    host: mongoose.connection.host || null,
    name: mongoose.connection.name || null,
  };
};
