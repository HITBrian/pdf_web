import {fields} from '../../fields'

const labels = Object.fromEntries(fields.map(([key,label]) => [key,label]))
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')

export function documentHtml(data, avatar, photos) {
  const cell = key => {
    const value = data[key]
    const size = value.length > 12 ? 9 : 11
    return `<div class="cell"><b>${labels[key]}</b><span style="font-size:${size}pt">${escape(value)}</span></div>`
  }
  const row = (...keys) => `<div class="row">${keys.map(cell).join('')}</div>`
  const signature = '<footer>本人簽名<span></span></footer>'
  const columns = photos.length < 3 ? 1 : photos.length <= 6 ? 2 : 3
  const rows = Math.ceil(photos.length/columns)
  return `<!doctype html><html lang="zh-Hant"><meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
  <title>個人資料表</title>
  <style>
    @page{size:A4;margin:0}
    *{box-sizing:border-box}
    body{margin:0;font:11pt/1.25 'Noto Sans CJK TC',sans-serif;color:#151515}
    section{position:relative;width:210mm;height:296mm;padding:14mm}
    section+section{break-before:page}
    h1{font-size:20pt;letter-spacing:2mm;text-align:center;margin:0 0 9mm}
    article{border-top:.3mm solid;border-left:.3mm solid}
    header{display:grid;grid-template-columns:1fr 38mm}
    .row{display:flex;height:13.5mm}
    .cell{display:flex;align-items:stretch;flex:1;min-width:0}
    .cell,.portrait,b{border-right:.3mm solid}
    .cell,.portrait{border-bottom:.3mm solid}
    b,span,.portrait{display:flex;align-items:center;justify-content:center}
    b{flex:0 0 27mm;font-size:9pt;font-weight:600;text-align:center;background:transparent}
    .cell span{flex:1;min-width:0;padding:0 2mm;word-break:break-all;white-space:pre-wrap;justify-content:flex-start}
    .portrait{height:54mm;padding:2mm;color:#777}
    img{display:block;width:100%;height:100%;object-fit:contain}
    footer{position:absolute;bottom:16mm;right:14mm;display:flex;align-items:end;gap:4mm}
    footer span{width:52mm;height:14mm;border-bottom:.3mm solid}
    aside{display:grid;grid-template-columns:repeat(${columns},1fr);gap:4mm;grid-auto-rows:${(216-4*(rows-1))/(rows||1)}mm}
    figure{margin:0;min-width:0;min-height:0}
  </style>
  <section><h1>個人資料表</h1>
    <article>
      <header><div>
        ${row('name','gender')}${row('birth','age')}${row('ethnicity','blood')}${row('height','weight')}
      </div><div class="portrait">${avatar?'<img src="'+avatar+'">':'頭像'}</div></header>
      ${row('shoe','xx')}${row('origin','identity')}${row('job','education')}
      ${row('school','major')}${row('company')}${row('skill')}${row('likes')}
      ${row('phone','social')}${row('address')}
      ${[1,2,3].map(i=>row('friend'+i,'contact'+i)).join('')}
    </article>
    ${photos.length?'':signature}
  </section>
  ${photos.length?`<section><h1>附件</h1><aside>${photos.map(src=>'<figure><img src="'+src+'"></figure>').join('')}</aside>${signature}</section>`:''}
  </html>`
}

