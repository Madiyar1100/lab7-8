const {DataTypes}=require('sequelize');const sequelize=require('./db');
const Student=sequelize.define('Student',{
 name:{type:DataTypes.STRING(80),allowNull:false,validate:{len:[2,80],notEmpty:true}},
 email:{type:DataTypes.STRING(150),allowNull:false,unique:true,validate:{isEmail:true}},
 age:{type:DataTypes.INTEGER,allowNull:false,validate:{min:16,max:100,isInt:true}}
});
const Profile=sequelize.define('Profile',{bio:{type:DataTypes.TEXT,allowNull:false,validate:{notEmpty:true}}});
const Course=sequelize.define('Course',{
 title:{type:DataTypes.STRING(120),allowNull:false,unique:true,validate:{len:[3,120],notEmpty:true}},
 credits:{type:DataTypes.INTEGER,allowNull:false,validate:{isInt:true,min:1,max:10}}
});
const Lesson=sequelize.define('Lesson',{title:{type:DataTypes.STRING(120),allowNull:false,validate:{len:[3,120]}}});
Student.hasOne(Profile,{foreignKey:{name:'studentId',allowNull:false},onDelete:'CASCADE'});
Profile.belongsTo(Student,{foreignKey:'studentId'});
Course.hasMany(Lesson,{foreignKey:{name:'courseId',allowNull:false},onDelete:'CASCADE'});
Lesson.belongsTo(Course,{foreignKey:'courseId'});
Student.belongsToMany(Course,{through:'Enrollments',foreignKey:'studentId'});
Course.belongsToMany(Student,{through:'Enrollments',foreignKey:'courseId'});
module.exports={Student,Profile,Course,Lesson};
