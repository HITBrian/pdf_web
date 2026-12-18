import assert from 'node:assert/strict'
const url='http://127.0.0.1:'+(process.env.WEB_PORT||1010)
const admin='http://127.0.0.1:'+(process.env.ADMIN_PORT||2020)
assert.match(await (await fetch(admin)).text(),/Matomo/i)
assert.match(await (await fetch(url)).text(),/身份證號/)
assert.equal((await fetch(url+'/matomo.js')).status,200)
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')
for(const [name,count,code] of [[' ',0,400],['demo',11,400],['demo',-1,400],['測試姓名',10,200],['測試姓名',0,200],['測試姓名',1,200]]){
  const body=new FormData()
  body.set('name',name)
  body.set('birth','1998-01-01')
  body.set('identity','A123456789')
  body.set('address','測試地址'.repeat(30))
  if(count!==0) body.set('avatar',new Blob([png],{type:'image/png'}),'avatar.png')
  for(let i=0;i<Math.abs(count);i++) body.append('photos',new Blob([count<0?'fake':png],{type:'image/png'}),'test.png')
  const r=await fetch(url+'/api/pdf',{method:'POST',body})
  console.log(count,r.status)
  assert.equal(r.status,code)
  if(code!==200) continue
  assert.equal(r.headers.get('content-type'),'application/pdf')
  const bytes=Buffer.from(await r.arrayBuffer())
  assert.equal(bytes.subarray(0,5).toString(),'%PDF-')
  if(process.argv.includes('--samples')){
    const fs=await import('node:fs')
    fs.writeFileSync('sample-'+count+'.pdf',bytes)
  }
}
