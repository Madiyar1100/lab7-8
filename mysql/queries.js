const pool=require('./db');
(async()=>{try{
 const [insert]=await pool.execute('INSERT INTO students(name,email,age) VALUES(?,?,?)',['Демо студент',`demo_${Date.now()}@example.com`,20]);
 console.log('CREATE',insert.insertId);
 console.log('READ',(await pool.execute('SELECT * FROM students WHERE id=?',[insert.insertId]))[0]);
 console.log('UPDATE',(await pool.execute('UPDATE students SET age=? WHERE id=?',[21,insert.insertId]))[0].affectedRows);
 console.log('DELETE',(await pool.execute('DELETE FROM students WHERE id=?',[insert.insertId]))[0].affectedRows);
 }catch(e){console.error(e);process.exitCode=1}finally{await pool.end()}})();
