import express from 'express';
import cors from 'cors';
import multer from 'multer';
import tasks from './routes/tasks.js';
const app=express();
app.disable('x-powered-by');
app.use(cors({origin:process.env.CLIENT_ORIGIN||'http://localhost:5173'}));
app.use(express.json({limit:'32kb'}));
app.get('/api/health',(_req,res)=>res.json({ok:true}));
app.use('/api/tasks',tasks);
app.use((_req,res)=>res.status(404).json({message:'Endpoint not found.'}));
app.use((err,_req,res,_next)=>{
  const status=err instanceof multer.MulterError? (err.code==='LIMIT_FILE_SIZE'?413:400):err.name==='ValidationError'?400:err.status||500;
  if(status>=500) console.error(err);
  res.status(status).json({message:status>=500?'Internal server error.':err.code==='LIMIT_FILE_SIZE'?'PDF must not exceed 5 MB.':err.message});
});
export default app;
