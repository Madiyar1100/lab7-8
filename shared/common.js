const crypto = require('node:crypto');
const HttpError = class extends Error { constructor(status,message,details){super(message);this.status=status;this.details=details;} };
const asyncRoute = fn => (req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
function validateStudent(value){
 const errors=[];
 if (!value || typeof value!=='object'||Array.isArray(value)) return ['Body должен быть JSON-объектом'];
 if(typeof value.name!=='string'||value.name.trim().length<2||value.name.trim().length>80) errors.push('name: строка от 2 до 80 символов');
 if(typeof value.email!=='string'||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)||value.email.length>150) errors.push('email: корректный адрес до 150 символов');
 if(!Number.isInteger(value.age)||value.age<16||value.age>100) errors.push('age: целое число от 16 до 100');
 return errors;
}
function normalizeStudent(body){return {name:body.name.trim(),email:body.email.trim().toLowerCase(),age:body.age};}
function middleware(app){
 app.use(require('express').json({limit:'100kb'}));
 // Authentication applies to all /api routes. A constant API key is for a local lab, NOT production authentication.
 app.use('/api',(req,res,next)=>{
  const supplied=req.get('x-api-key')||'';
  const expected=process.env.API_KEY||'lab-secret-123';
  const a=Buffer.from(supplied),b=Buffer.from(expected);
  if(a.length!==b.length||!crypto.timingSafeEqual(a,b)) return next(new HttpError(401,'Нужен корректный заголовок x-api-key'));
  next();
 });
 app.use('/api/admin',(req,res,next)=>{
  if(req.get('x-role')!=='admin') return next(new HttpError(403,'Доступ только для администратора: x-role: admin'));
  next();
 });
 const requests=new Map();
 app.get('/api/limited',(req,res,next)=>{
  const key=req.ip||'local';const now=Date.now();const old=requests.get(key)||[];
  const recent=old.filter(x=>now-x<60000);recent.push(now);requests.set(key,recent);
  if(recent.length>3)return next(new HttpError(429,'Слишком много запросов: максимум 3 за минуту'));
  res.json({message:'Запрос разрешен',count:recent.length});
 });
 app.get('/api/admin/check',(req,res)=>res.json({message:'Доступ администратора разрешён'}));
 if(process.env.ENABLE_DEBUG_ENDPOINTS==='true')app.get('/api/debug/500',()=>{throw Error('Демонстрационная непредвиденная ошибка');});
}
function errorHandler(app){
 app.use((req,res,next)=>next(new HttpError(404,'Маршрут не найден')));
 app.use((err,req,res,next)=>{
  if(err.type==='entity.parse.failed')err=new HttpError(400,'Некорректный JSON');
  if(err.type==='entity.too.large')err=new HttpError(413,'JSON слишком большой');
  const status=err.status||500;
  if(status>=500) console.error('Server error:',err);
  res.status(status).json({error:{code:status,message:status===500?'Внутренняя ошибка сервера':err.message, ...(err.details?{details:err.details}:{})}});
 });
}
module.exports={HttpError,asyncRoute,validateStudent,normalizeStudent,middleware,errorHandler};
