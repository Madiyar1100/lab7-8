const sequelize=require('./db');const {Student,Profile,Course,Lesson}=require('./models');
(async()=>{try{
 await sequelize.authenticate();await sequelize.sync();
 const s=await Student.create({name:'Демо студент',email:`sequelize_${Date.now()}@example.com`,age:20});
 console.log('CREATE',s.toJSON());console.log('READ',(await Student.findByPk(s.id)).toJSON());
 await s.update({age:21});console.log('UPDATE',s.toJSON());
 await s.createProfile({bio:'Студент Computer Science'});
 const [course]=await Course.findOrCreate({where:{title:'Demo NodeJS Course'},defaults:{credits:3}});
 await course.createLesson({title:'Введение в Node.js'});await s.addCourse(course);
 console.log('1:1, M:N',JSON.stringify(await Student.findByPk(s.id,{include:[Profile,Course]}),null,2));
 console.log('1:N',JSON.stringify(await Course.findByPk(course.id,{include:Lesson}),null,2));
 await s.destroy();console.log('DELETE выполнено');
 }catch(e){console.error(e);process.exitCode=1}finally{await sequelize.close()}})();
