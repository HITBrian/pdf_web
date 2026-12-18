import sharp from 'sharp'
import {fields,maxBytes,fieldLimit} from '../../fields'
import {documentHtml} from './template'

const fail=(error,status=400)=>Response.json({error},{status})
export async function POST(req){
  if(req.headers.get('sec-fetch-site')==='cross-site') return fail('請從本站生成 PDF',403)
  let form
  try{form=await req.formData()}catch{return fail('表單格式錯誤')}
  const data={}
  for(const [key,label,type] of fields){
    const raw=form.get(key)??''
    if(typeof raw!=='string'||raw.length>fieldLimit(key)) return fail(label+'格式錯誤')
    const value=raw.trim().replace(/[\r\n\t]/g,' ')
    if(type==='number'&&value&&(!/^\d+(\.\d+)?$/.test(value)||!Number.isFinite(+value)||(key==='age'&&!Number.isInteger(+value)))) return fail(label+'格式錯誤')
    if(type==='date'&&value&&(!/^\d{4}-\d\d-\d\d$/.test(value)||isNaN(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)) return fail('日期格式錯誤')
    data[key]=value
  }
  if(!data.name) return fail('請填寫姓名')
  const uploads=key=>form.getAll(key).filter(f=>!(f.name==='' && f.size===0))
  const files=uploads('photos')
  if(files.length>10) return fail('最多 10 張圖片')
  const avatars=uploads('avatar')
  if(avatars.length>1) return fail('頭像限一張')
  const images=[]
  for(const file of [...avatars,...files]){
    if(typeof file==='string'||!file.size||file.size>maxBytes) return fail('每張圖片限 5 MB')
    try{
      const img=sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:40000000,failOn:'warning'})
      const meta=await img.metadata()
      if(!['jpeg','png','webp'].includes(meta.format)||meta.pages>1) return fail('請上傳靜態 JPG、PNG 或 WebP')
      const output=await img.rotate().resize(1800,1800,{fit:'inside',withoutEnlargement:true})
        .flatten({background:'white'}).jpeg({quality:90}).toBuffer()
      images.push('data:image/jpeg;base64,'+output.toString('base64'))
    }catch{return fail('圖片無法讀取或超過 4000 萬像素')}
  }

  const avatar=avatars.length?images.shift():null
  const body=new FormData()
  body.set('files',new Blob([documentHtml(data,avatar,images)],{type:'text/html'}),'index.html')
  for(const key of ['marginTop','marginBottom','marginLeft','marginRight']) body.set(key,'0')
  body.set('preferCssPageSize','true')
  body.set('printBackground','true')
  try{
    const pdf=await fetch('http://gotenberg:4040/forms/chromium/convert/html',{
      method:'POST',body,signal:AbortSignal.timeout(45000),cache:'no-store'
    })
    if(!pdf.ok||!pdf.headers.get('content-type')?.includes('application/pdf')){
      await pdf.body?.cancel()
      return fail('PDF 生成失敗，請稍後重試',502)
    }
    return new Response(pdf.body,{headers:{
      'Content-Type':'application/pdf',
      'Content-Disposition':"attachment; filename=profile.pdf; filename*=UTF-8''"+encodeURIComponent('個人資料表.pdf'),
      'Cache-Control':'no-store'
    }})
  }catch{return fail('PDF 服務暫時無法使用，請稍後重試',503)}
}

