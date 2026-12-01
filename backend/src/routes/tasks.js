import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import Task from '../models/Task.js';
import {taskFields,serialize} from '../utils/task.js';
const router = express.Router();
const fail = (status,message) => Object.assign(new Error(message),{status});
const upload = multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024,files:1,fields:5,fieldSize:20000},fileFilter:(_req,file,cb)=>file.mimetype==='application/pdf' ? cb(null,true) : cb(fail(400,'Only PDF files are allowed.'))}).single('file');
function attachment(file) {
  if (!file) return {};
  if (file.buffer.subarray(0,5).toString() !== '%PDF-') throw fail(400,'Invalid PDF file.');
  return {linkedFile:file.buffer,fileName:file.originalname.replace(/[\x00-\x1f\x7f]/g,'').slice(0,200)||'attachment.pdf'};
}
router.param('id',(_req,_res,next,id)=>mongoose.isObjectIdOrHexString(id)?next():next(fail(400,'Invalid task ID.')));
router.get('/',async(_req,res)=>res.json((await Task.find().sort({createdOn:-1})).map(serialize)));
router.post('/',upload,async(req,res)=>{
  const task=await Task.create({...taskFields(req.body),...attachment(req.file)});
  res.status(201).json(serialize(task));
});
router.get('/:id/file',async(req,res)=>{
  const task=await Task.findById(req.params.id).select('+linkedFile');
  if(!task?.linkedFile) throw fail(404,'PDF not found.');
  const name=encodeURIComponent(task.fileName||'attachment.pdf').replace(/['()*]/g,c=>'%'+c.charCodeAt(0).toString(16));
  res.set({'Content-Type':'application/pdf','Content-Disposition':`${req.query.download==='1'?'attachment':'inline'}; filename="attachment.pdf"; filename*=UTF-8''${name}`,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
  res.send(task.linkedFile);
});
router.get('/:id',async(req,res)=>{
  const task=await Task.findById(req.params.id); if(!task) throw fail(404,'Task not found.'); res.json(serialize(task));
});
router.put('/:id',upload,async(req,res)=>{
  if(req.file) throw fail(400,'PDF replacement is not supported when editing.');
  const task=await Task.findByIdAndUpdate(req.params.id,{$set:taskFields(req.body)},{new:true,runValidators:true});
  if(!task) throw fail(404,'Task not found.'); res.json(serialize(task));
});
router.patch('/:id/done',async(req,res)=>{
  const now=new Date();
  const task=await Task.findOneAndUpdate({_id:req.params.id,status:'TODO',deadline:{$gte:now}},{$set:{status:'DONE',completedAt:now}},{new:true});
  if(task) return res.json(serialize(task));
  const existing=await Task.findById(req.params.id);
  if(!existing) throw fail(404,'Task not found.');
  if(existing.status==='DONE') return res.json(serialize(existing));
  throw fail(409,'The deadline has passed. This task cannot be marked as done.');
});
router.delete('/:id',async(req,res)=>{
  if(!await Task.findByIdAndDelete(req.params.id)) throw fail(404,'Task not found.'); res.status(204).end();
});
export default router;
