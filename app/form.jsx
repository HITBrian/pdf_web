'use client'
import {useState,useRef,useEffect} from 'react'
import {fields,maxBytes,fieldLimit} from './fields'

export default function Form({site}){
  const [busy,setBusy]=useState(false)
  const [message,setMessage]=useState('')
  const tracking=useRef(false)
  const started=useRef(false)
  useEffect(()=>{
    if(tracking.current||navigator.doNotTrack==='1') return
    const q=window._paq=window._paq||[]
    const ref=document.referrer
    q.push(['setTrackerUrl','/matomo.php'],['setSiteId',site],['disableCookies'],
      ['setCustomUrl',location.origin+'/'],['setReferrerUrl',ref?new URL(ref).origin:''],
      ['trackPageView'],['enableLinkTracking'],['enableHeartBeatTimer',15])
    const script=document.createElement('script')
    script.src='/matomo.js'
    document.head.append(script)
    tracking.current=true
  },[site])
  function event(action,label,count){
    if(tracking.current) window._paq.push(['trackEvent','表單',action,label,count])
  }
  async function submit(e){
    e.preventDefault()
    const form=e.currentTarget
    const data=new FormData(form)
    if(!form.avatar.files.length) data.delete('avatar')
    if(!form.photos.files.length) data.delete('photos')
    event('嘗試生成')
    setBusy(true)
    setMessage('')
    try{
      const res=await fetch('/api/pdf',{method:'POST',body:data})
      if(!res.ok){
        event('生成失敗',String(res.status))
        setMessage(res.status===413?'附件過大':(await res.json()).error)
        return
      }
      const blob=await res.blob()
      if(blob.type!=='application/pdf'||!blob.size) throw new Error('Invalid PDF')
      const link=document.createElement('a')
      link.href=URL.createObjectURL(blob)
      link.download='個人資料表.pdf'
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(()=>URL.revokeObjectURL(link.href),60000)
      event('生成成功')
      setMessage('PDF 已生成，請查看瀏覽器下載項目。')
    }catch{
      event('連線異常')
      setMessage('無法下載 PDF，請檢查連線後重試。')
    }finally{setBusy(false)}
  }
  return <main>
    <h1 style={{fontSize:22}}>個人資料表</h1>
    <p></p>
    <p>生成時會將資料和圖片傳至伺服器製作 PDF，不寫入資料庫。</p>
    <p></p>
    <form method="post" action="/api/pdf" encType="multipart/form-data" onSubmit={submit} autoComplete="off" onInvalid={e=>event('驗證未通過',e.target.name)}
      onBlur={e=>{if(!e.target.name||!e.target.value)return; if(!started.current){started.current=true;event('開始填寫')}
        event('完成欄位',e.target.name)}}>
      <fieldset disabled={busy} style={{border:0,padding:0,margin:0,minWidth:0}}>
        <p><label>頭像（選填，最多 5 MB，JPG、PNG、WebP）
          <input style={{display:'block',marginTop:8,maxWidth:'100%'}} type="file" name="avatar"
            accept="image/jpeg,image/png,image/webp" onChange={e=>{
              e.target.setCustomValidity(e.target.files[0]?.size>maxBytes?'頭像最多 5 MB':'')
              e.target.reportValidity()
            }}/>
        </label></p>
        {fields.map(([key,label,type='text'])=><label key={key} style={{display:'block',marginTop:14}}>
          {label}{key==='name'?' *':''}
          <input style={{display:'block',boxSizing:'border-box',width:'100%',padding:6,fontSize:16,marginTop:4}}
            type={type} name={key} required={key==='name'} maxLength={fieldLimit(key)}
            min={type==='number'?0:undefined} step={key==='age'?1:'any'}/>
        </label>)}
        <p><label>附加圖片（PDF 第二頁，最多 10 張，每張最多 5 MB，JPG、PNG、WebP）
          <input style={{display:'block',marginTop:8,maxWidth:'100%'}} type="file" name="photos" multiple
            accept="image/jpeg,image/png,image/webp" onChange={e=>{
              const files=Array.from(e.target.files)
              e.target.setCustomValidity(files.length>10?'最多 10 張':files.some(f=>f.size>maxBytes)?'每張最多 5 MB':'')
              e.target.reportValidity()
              event('選擇圖片','張數',files.length)
            }}/>
        </label></p>
        <button style={{fontSize:16,padding:'6px 18px'}}>{busy?'生成中…' :'生成 PDF'}</button>
      </fieldset>
      <p role="status">{message}</p>
    </form>
  </main>
}




