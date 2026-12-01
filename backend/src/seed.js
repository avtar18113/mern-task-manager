import 'dotenv/config';
import mongoose from 'mongoose';
import Task from './models/Task.js';
import {parseDeadline} from './utils/task.js';
try {
 await mongoose.connect(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/task_manager');
 const sample={title:'Study TypeScript',description:'Read the documentation and make notes.',createdOn:new Date('2024-08-16T00:00:00Z'),deadline:parseDeadline('2024-08-19')};
 if(!await Task.exists({title:sample.title,createdOn:sample.createdOn})) await Task.create(sample);
 console.log('Sample task available.');
} finally {await mongoose.disconnect();}
