require('dotenv').config();
const express=require('express');const mongoose=require('mongoose');
const {HttpError,asyncRoute,validateStudent,normalizeStudent,middleware,errorHandler}=require('../shared/common');
const app=express();middleware(app);
const studentSchema=new mongoose.Schema({
 name:{type:String,required:true,minlength:2,maxlength:80,trim:true},
 email:{type:String,required:true,unique:true,lowercase:true,match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/},
 age:{type:Number,required:true,min:16,max:100}
},{timestamps:true});
const Student=mongoose.model('Student',studentSchema);
app.get('/',(req,res)=>res.json({project:'University MongoDB + Mongoose',routes:'/api/students'}));
app.get('/health',(req,res)=>res.status(mongoose.connection.readyState===1?200:503).json({database:mongoose.connection.readyState===1?'ok':'unavailable'}));
app.post('/api/students',asyncRoute(async(req,res)=>{
 const errors=validateStudent(req.body);if(errors.length)throw new HttpError(422,'Ошибка валидации',errors);
 const data=normalizeStudent(req.body);if(await Student.exists({email:data.email}))throw new HttpError(409,'Email уже зарегистрирован');
 const s=await Student.create(data);res.status(201).json(s);
}));
app.get('/api/students',asyncRoute(async(req,res)=>res.json(await Student.find().sort({createdAt:-1}))));
app.get('/api/students/:id',asyncRoute(async(req,res)=>{
 if(!mongoose.isValidObjectId(req.params.id))throw new HttpError(400,'Некорректный MongoDB ID');
 const s=await Student.findById(req.params.id);if(!s)throw new HttpError(404,'Студент не найден');res.json(s);
}));
app.put('/api/students/:id',asyncRoute(async(req,res)=>{
 if(!mongoose.isValidObjectId(req.params.id))throw new HttpError(400,'Некорректный MongoDB ID');
 const errors=validateStudent(req.body);if(errors.length)throw new HttpError(422,'Ошибка валидации',errors);
 const data=normalizeStudent(req.body);
 if(await Student.exists({email:data.email,_id:{$ne:req.params.id}}))throw new HttpError(409,'Email уже зарегистрирован');
 const s=await Student.findByIdAndUpdate(req.params.id,data,{new:true,runValidators:true});if(!s)throw new HttpError(404,'Студент не найден');res.json(s);
}));
app.delete('/api/students/:id',asyncRoute(async(req,res)=>{
 if(!mongoose.isValidObjectId(req.params.id))throw new HttpError(400,'Некорректный MongoDB ID');
 const s=await Student.findByIdAndDelete(req.params.id);if(!s)throw new HttpError(404,'Студент не найден');res.json({message:'Студент удалён'});
}));
app.use((err,req,res,next)=>{
 if(err.code===11000)return next(new HttpError(409,'Email уже зарегистрирован'));
 if(err.name==='ValidationError')return next(new HttpError(422,'Ошибка схемы Mongoose',Object.values(err.errors).map(x=>x.message)));
 next(err);
});
errorHandler(app);
(async()=>{try{await mongoose.connect(process.env.MONGO_URI,{dbName:process.env.MONGO_DB,serverSelectionTimeoutMS:5000});app.listen(process.env.PORT||3001,()=>console.log('Mongo API http://localhost:'+(process.env.PORT||3001)));}catch(e){console.error('MongoDB недоступна:',e.message);process.exitCode=1}})();
