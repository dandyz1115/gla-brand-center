'use strict';
const el = id => document.getElementById(id);
const assets = 'assets/';
function updateLogo(){
  const white=el('tone').value==='White', en=el('lang').value==='EN';
  const file='GLA-Logo-'+el('lang').value+'-'+el('tone').value+'.svg';
  el('logoStage').classList.toggle('dark',white);
  el('logoImg').src=assets+file;
  el('logoImg').alt=english ? (en?'English':'Chinese')+' logo' : (en?'英文':'中文')+(white?'反白':'蓝色')+'官方标志';
  el('logoDownload').href=assets+file;
  el('logoDownload').download=file;
}
for(const id of ['lang','tone']) el(id).onchange=updateLogo;
if(english) el('lang').value='EN';
updateLogo();
const palette=[
  ['主品牌蓝','#004EA2','C100 M70 Y0 K0'],['辅助蓝','#009DDA','C75 M20 Y0 K0'],
  ['白色','#FFFFFF','主画布'],['正文色','#111827','深色正文'],['次级文字','#5B677A','辅助说明'],
  ['浅色底','#F4F8FC','分区背景'],['分隔线','#DCE7F0','表格与边框']
];
for(const [name,hex,use] of palette){
  const button=document.createElement('button');
  button.setAttribute('aria-label',(english?'Copy ':'复制')+t(name)+' '+hex);
  button.innerHTML='<i></i><strong></strong><span></span><em></em>';
  button.children[0].style.backgroundColor=hex;
  [name,hex+' ⧉',use].forEach((v,i)=>button.children[i+1].textContent=t(v));
  button.onclick=async()=>{
    try{await navigator.clipboard.writeText(hex);el('copyStatus').textContent=t('已复制')+' '+hex;}
    catch{el('copyStatus').textContent=t('请手动复制')+' '+hex;}
  };
  el('palette').append(button);
}
el('sampleText').oninput=()=>el('specimen').textContent=el('sampleText').value||'全球物流\nGlobal Logistics';
el('weight').onchange=()=>el('specimen').style.fontWeight=el('weight').value;
const templates={
  port:{title:'国际物流伙伴交流',body:'围绕跨境运输与港口协作，交流业务需求，探索伙伴合作。',cta:'了解合作机会',image:'network.svg',caption:'LOGISTICS NETWORK'},
  event:{title:'物流伙伴交流会',body:'与行业伙伴面对面交流，分享业务经验与合作需求。',cta:'了解活动详情',image:'forum.svg',caption:'PARTNER EXCHANGE'}
};
const images={};
function getImage(file){
  if(!images[file])images[file]=new Promise((resolve,reject)=>{
    const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('图片载入失败'));img.src=assets+file;
  });
  return images[file];
}
function wrap(ctx,text,width){
  const lines=[];let line='';
  for(const ch of text){
    if(ch==='\n'||(line && ctx.measureText(line+ch).width>width)){
      lines.push(line);line=ch==='\n'?'':ch;
    }else line+=ch;
  }
  if(line)lines.push(line);
  return lines;
}
function textBlock(ctx,text,y,width,size,weight,color,maxHeight){
  let lines,lineHeight;
  do{
    ctx.font=weight+' '+size+'px system-ui';lines=wrap(ctx,text,width);lineHeight=Math.ceil(size*1.3);
    if(lines.length*lineHeight<=maxHeight)break;
    size--;
  }while(size>11);
  ctx.fillStyle=color;
  for(const line of lines){ctx.fillText(line,68,y);y+=lineHeight;}
  return y;
}
let generation=0;
async function draw(){
  const version=++generation;
  const preset=templates[el('template').value];
  const [photo,logo]=await Promise.all([getImage(preset.image),getImage(english?'GLA-Logo-EN-Blue.svg':'GLA-Logo-ZH-Blue.svg')]);
  if(version!==generation)return;
  const canvas=el('poster'), square=el('format').value==='square';
  canvas.height=square?1080:1440;
  const ctx=canvas.getContext('2d'),w=1080,h=canvas.height;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
  ctx.drawImage(logo,68,32,logo.naturalWidth*76/logo.naturalHeight,76);
  ctx.font='500 22px system-ui';ctx.textAlign='right';ctx.fillStyle='#004ea2';ctx.fillText(preset.caption,w-68,80);
  ctx.textAlign='left';
  const photoY=140,photoH=square?330:535,scale=Math.max(w/photo.width,photoH/photo.height);
  ctx.save();ctx.beginPath();ctx.rect(0,photoY,w,photoH);ctx.clip();
  ctx.drawImage(photo,(w-photo.width*scale)/2,photoY+(photoH-photo.height*scale)/2,photo.width*scale,photo.height*scale);ctx.restore();
  const start=photoY+photoH;
  ctx.fillStyle='#004ea2';ctx.fillRect(0,start,w,h-start);
  ctx.fillStyle='#009dda';ctx.fillRect(68,start+48,84,8);
  ctx.textBaseline='top';
  let y=textBlock(ctx,el('title').value,start+88,944,76,700,'#fff',square?190:220);
  textBlock(ctx,el('body').value,y+16,944,36,400,'#fff',h-145-y-16);
  ctx.fillStyle='#fff';ctx.fillRect(68,h-126,944,2);
  textBlock(ctx,el('cta').value,h-94,944,32,500,'#fff',65);
  el('size').textContent='PNG · 1080 × '+h;
}
function render(){draw().catch(()=>{el('status').textContent=t('预览素材加载失败，请刷新页面。');});}
function populate(data){
  for(const key of ['title','body','cta'])el(key).value=t(data[key]);
  render();
}
function useTemplate(){
  populate(templates[el('template').value]);
  el('plan').textContent='';
}
el('template').onchange=useTemplate;
el('format').onchange=render;
for(const key of ['title','body','cta'])el(key).oninput=render;
document.querySelectorAll('[data-preset]').forEach(button=>button.onclick=()=>{
  el('template').value=button.dataset.preset;useTemplate();location.hash='studio';
});
useTemplate();
el('export').onclick=async()=>{
  const button=el('export');button.disabled=true;
  try{
    await draw();
    const blob=await new Promise(resolve=>el('poster').toBlob(resolve,'image/png'));
    if(!blob)throw Error();
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='GLA-'+el('template').value+'-'+el('format').value+'.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }catch{el('status').textContent=t('导出失败，请重新加载页面。');}
  finally{button.disabled=false;}
};

async function showArtwork() {
  const response = await fetch('catalog.json?v=archive15');
  if (!response.ok) throw new Error('Catalog unavailable');
  const works = await response.json();
  const index = english ? 1 : 0;
  const projects = projectNames.length;
  el('workCount').textContent = english ? `${projects} projects · ${works.length} works ↗` : `${projects} 个项目 · ${works.length} 件定稿 ↗`;
  function linkWork(anchor, work, lazy) {
    anchor.href = 'library.html?' + new URLSearchParams({lang:english?'en':'zh',work:work.id});
    const image = new Image();
    image.alt = work.title[index];
    image.loading = lazy ? 'lazy' : 'eager';
    image.src = 'assets/works/' + (work.thumbnail || work.id + '-thumb.webp');
    const caption = document.createElement('span');
    caption.textContent = work.edition[index] + ' · ' + work.title[index];
    anchor.append(image,caption);
  }
  linkWork(el('heroWork'),works.find(row=>row.id==='tour-19'),false);
  for (const id of ['conference-2','official-about-us','meeting-20261216-zh']) {
    const anchor = document.createElement('a');
    linkWork(anchor,works.find(row=>row.id===id),true);
    el('featured').append(anchor);
  }
}
showArtwork().catch(()=>{el('workCount').textContent=english?'Open library ↗':'打开标准库 ↗'});
