import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  title:{type:String,required:true,trim:true,maxlength:200},
  description:{type:String,required:true,trim:true,maxlength:5000},
  status:{type:String,enum:['TODO','DONE'],default:'TODO',required:true},
  linkedFile:{type:Buffer,select:false},
  fileName:String,
  createdOn:{type:Date,required:true,default:Date.now,immutable:true},
  deadline:{type:Date,required:true},
  completedAt:{type:Date,default:null}
}, {versionKey:false});
schema.index({createdOn:-1});
export default mongoose.model('Task',schema);
