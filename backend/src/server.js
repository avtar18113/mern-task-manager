import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
try {
  await mongoose.connect(process.env.MONGODB_URI);
  const server=app.listen(process.env.PORT||5000,()=>console.log('Task Manager API running'));
  for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(async()=>{await mongoose.disconnect();process.exit(0);}));
} catch(err){console.error('Database connection failed:',err.message);process.exit(1);}
