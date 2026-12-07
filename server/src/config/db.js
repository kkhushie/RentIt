import dns from 'node:dns';
import mongoose from 'mongoose';

mongoose.set('strictQuery', true);

// Atlas "mongodb+srv://" URIs need a DNS SRV lookup. On some machines Node's
// resolver points at a DNS server that refuses SRV queries (e.g. 127.0.0.1)
// even though the OS resolves them fine. If that happens, retry once using
// public resolvers.
const isSrvDnsError = (err) =>
  /querySrv/i.test(err?.message || '') && ['ECONNREFUSED', 'ETIMEOUT', 'ESERVFAIL'].includes(err?.code);

export async function connectDB(uri) {
  try {
    await mongoose.connect(uri);
  } catch (err) {
    if (!uri.startsWith('mongodb+srv://') || !isSrvDnsError(err)) throw err;
    console.warn(`SRV lookup failed (${err.code}) via ${dns.getServers().join(', ')}; retrying with public DNS`);
    dns.setServers(['1.1.1.1', '8.8.8.8']);
    await mongoose.connect(uri);
  }
  if (process.env.NODE_ENV !== 'test') {
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  }
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
