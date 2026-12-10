require('dotenv').config();
const express=require('express');const pool=require('./db');
const {HttpError,asyncRoute,validateStudent,normalizeStudent,middleware,errorHandler}=require('../shared/common');
const app=express();middleware(app);
const idOrThrow=id=>{const n=Number(id);if(!Number.isSafeInteger(n)||n<1)throw new HttpError(400,'id должен быть положительным целым числом');return n};
app.get('/',(req,res)=>res.json({project:'University MySQL + mysql2',routes:'/api/students'}));
app.get('/health',asyncRoute(async(req,res)=>{try{await pool.query('SELECT 1');res.json({database:'ok'})}catch(e){res.status(503).json({error:{code:503,message:'MySQL недоступна'}})}}));
app.post('/api/students',asyncRoute(async(req,res)=>{
 const errors=validateStudent(req.body);if(errors.length)throw new HttpError(422,'Ошибка валидации',errors);
 const d=normalizeStudent(req.body);const [r]=await pool.execute('INSERT INTO students(name,email,age) VALUES(?,?,?)',[d.name,d.email,d.age]);res.status(201).json({id:r.insertId,...d});
}));
app.get('/api/students',asyncRoute(async(req,res)=>res.json((await pool.query('SELECT * FROM students ORDER BY id DESC'))[0])));
app.get('/api/students/:id',asyncRoute(async(req,res)=>{const [rows]=await pool.execute('SELECT * FROM students WHERE id=?',[idOrThrow(req.params.id)]);if(!rows.length)throw new HttpError(404,'Студент не найден');res.json(rows[0])}));
app.put('/api/students/:id',asyncRoute(async(req,res)=>{
 const id=idOrThrow(req.params.id);const errors=validateStudent(req.body);if(errors.length)throw new HttpError(422,'Ошибка валидации',errors);
 const d=normalizeStudent(req.body);const [r]=await pool.execute('UPDATE students SET name=?,email=?,age=? WHERE id=?',[d.name,d.email,d.age,id]);if(!r.affectedRows)throw new HttpError(404,'Студент не найден');res.json({id,...d});
}));
app.delete('/api/students/:id',asyncRoute(async(req,res)=>{const [r]=await pool.execute('DELETE FROM students WHERE id=?',[idOrThrow(req.params.id)]);if(!r.affectedRows)throw new HttpError(404,'Студент не найден');res.json({message:'Студент удалён'})}));
app.use((err,req,res,next)=>{if(err.code==='ER_DUP_ENTRY')return next(new HttpError(409,'Email уже зарегистрирован'));if(['ECONNREFUSED','PROTOCOL_CONNECTION_LOST','ETIMEDOUT'].includes(err.code))return next(new HttpError(503,'MySQL недоступна'));next(err)});
errorHandler(app);
(async()=>{try{await pool.query('SELECT 1');app.listen(process.env.PORT||3002,()=>console.log('MySQL API http://localhost:'+(process.env.PORT||3002)))}catch(e){console.error('Ошибка подключения MySQL:',e.message);process.exitCode=1}})();
