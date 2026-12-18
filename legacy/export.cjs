// For old app containers with mysql2 and the original credentials only.
const {createDecipheriv}=require('node:crypto')
const mysql=require('mysql2/promise')
function open(id,index,blob){
  const cipher=createDecipheriv('aes-256-gcm',Buffer.from(process.env.FORM_KEY,'hex'),blob.subarray(0,12))
  cipher.setAAD(Buffer.concat([id,Buffer.from([index])]))
  cipher.setAuthTag(blob.subarray(12,28))
  return Buffer.concat([cipher.update(blob.subarray(28)),cipher.final()])
}
async function run(){
  const db=await mysql.createConnection({host:'db',user:'forms',database:'forms',password:process.env.MYSQL_PASSWORD,timezone:'Z'})
  try{
    const [rows]=await db.query('SELECT id,created_at FROM submissions ORDER BY created_at')
    for(const {id,created_at} of rows){
      const [[row]]=await db.execute('SELECT payload FROM submissions WHERE id=?',[id])
      if(!row) continue
      const [photos]=await db.execute('SELECT * FROM photos WHERE submission=? ORDER BY position_no',[id])
      const record={id:id.toString('hex'),created_at,data:JSON.parse(open(id,0,row.payload)),webp:photos.map(p=>open(id,p.position_no,p.payload).toString('base64'))}
      if(!process.stdout.write(JSON.stringify(record)+'\n')) await require('events').once(process.stdout,'drain')
    }
  }finally{await db.end()}
}
run().catch(()=>{console.error('Export failed');process.exitCode=1})

