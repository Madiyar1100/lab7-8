require('dotenv').config();
const {MongoClient}=require('mongodb');
(async()=>{
 const client=new MongoClient(process.env.MONGO_URI);
 try{
  await client.connect();const c=client.db(process.env.MONGO_DB).collection('native_demo');
  const {insertedId}=await c.insertOne({name:'Тестовый студент',age:20});
  console.log('CREATE',insertedId.toString());
  console.log('READ',await c.findOne({_id:insertedId}));
  console.log('UPDATE',await c.updateOne({_id:insertedId},{$set:{age:21}}));
  console.log('DELETE',await c.deleteOne({_id:insertedId}));
 }catch(e){console.error(e);process.exitCode=1}finally{await client.close()}
})();
