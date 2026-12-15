'use strict';

const artDialog=document.getElementById('art-preview');
function showArtwork(event,src,title,meta,downloadUrl=src,downloadText='',filename='') {
  if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
  event.preventDefault();event.stopPropagation();
  const media=document.getElementById('art-media');
  const type=src.endsWith('.mp4')?'video':src.endsWith('.pdf')?'iframe':'img';
  const content=document.createElement(type);
  if(type==='video')content.controls=true;
  if(type==='iframe')content.title=title;
  if(type==='img')content.alt=title;
  content.src=src;media.replaceChildren(content);
  document.getElementById('art-title').textContent=title;
  document.getElementById('art-meta').textContent=meta;
  const link=document.getElementById('art-download');link.href=downloadUrl;link.download=filename || downloadUrl.split('/').pop();
  link.textContent=downloadText || (english?'Download original':'下载原图');
  document.getElementById('art-close').textContent=english?'Close preview':'关闭预览';
  artDialog.showModal();
}
document.getElementById('art-close').onclick=()=>artDialog.close();
artDialog.addEventListener('close',()=>document.getElementById('art-media').replaceChildren());

const keys = ['project','edition','platform','department','kind'];
const fields = {edition:'event', platform:'channel', department:'department',kind:'kind'};
const params = new URLSearchParams(location.search);
const get = id => document.getElementById(id);
function editionLabel(row) {
  const event=label(row.edition);
  return !english && row.project[1]==='GLA Global Logistics Conference' ? event.replace(/^(第.+届) · /,'$1'+row.project[0]+' · ') : event;
}
const label = pair => pair[english ? 1 : 0];
const oldWorks={'booth-19':'tour-6','booth-20':'tour-5'};
let work = oldWorks[params.get('work')] || params.get('work') || '';
const matchLabel = (choices,value) => choices.find(pair=>pair.some(label=>normalizeSearch(label)===normalizeSearch(value)))?.[1];
let project = matchLabel(projectNames,params.get('project') || '') || params.get('project') || '';
get('query').value = params.get('q') || '';

async function startLibrary() {
  const response = await fetch('catalog.json?v=archive30');
  if (!response.ok) throw Error();
  const records = await response.json();
  const choices = key => [...new Map(records.filter(row=>row[key]).map(row => [row[key][1], row[key]])).values()];
  const add = (tag, value, parent) => {
    const node = document.createElement(tag);
    node.textContent = value;
    parent.append(node);
    return node;
  };
  for (const [key,id] of Object.entries(fields)) {
    const select = get(id);
    select.add(new Option(english ? 'All' : '全部', ''));
    for (const pair of choices(key)) select.add(new Option(label(pair),pair[1]));
    select.value = matchLabel(choices(key),params.get(key) || '') || '';
    select.onchange = () => { work=''; render(); };
  }
  for (const pair of [['全部项目',''], ...projectNames]) {
    const button = add('button', pair[1] ? label(pair) : t('全部项目'), get('projects'));
    if (!pair[1] && english) button.textContent='All projects';
    button.dataset.project = pair[1];
    button.onclick = () => { if (project !== pair[1]) get('event').value=''; project = pair[1]; work=''; render(); };
  }
  const conference = 'GLA Global Logistics Conference';
  const editions = new Map(records.filter(row => row.project[1] === conference)
    .map(row => [row.edition[1], row.edition]));
  const ordered = [...editions.values()].sort((a,b) => parseInt(b[1]) - parseInt(a[1]));
  get('editionHeading').textContent = english ? 'Conference editions' : '大会届次';
  for (const [value,title] of [['', english ? 'All editions' : '全部届次'],
    ...ordered.map(pair => [pair[1],label(pair)])]) {
    const button = add('button',title,get('editionButtons'));
    button.dataset.edition = value;
    add('span','',button);
    button.onclick = () => { get('event').value=value; work=''; render(); };
  }
  function render() {
    const query = normalizeSearch(get('query').value);
    const url = new URL(location.href);
    const update = (k,v) => v ? url.searchParams.set(k,v) : url.searchParams.delete(k);
    update('work',work);
    update('project',project);
    update('q',get('query').value.trim());
    for (const [key,id] of Object.entries(fields)) update(key,get(id).value);
    history.replaceState(null,'',url);
    updateLanguageLinks();
    get('projects').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.project===project)));
    const candidates = records.filter(row => (!work || row.id===work) && (!project || row.project[1]===project)
      && Object.entries(fields).every(([key,id]) => key==='edition' || !get(id).value || get(id).value===row[key]?.[1])
      && query.split(/\s+/).every(word=>normalizeSearch([...keys,'title','keywords'].flatMap(key=>row[key] || []).concat(row.edition[0].split(' · ')[0]+row.project[0]).join(' ')).includes(word)));
    const edition = get('event').value;
    const matches = candidates.filter(row => !edition || row.edition[1] === edition);
    const showRail = project === conference;
    get('editionRail').hidden = !showRail;
    get('eventFilter').hidden = showRail;
    get('collection').classList.toggle('by-edition',showRail);
    if (showRail) {
      for (const button of get('editionButtons').children) {
        const value = button.dataset.edition;
        button.setAttribute('aria-pressed',String(value === edition));
        button.lastElementChild.textContent = value
          ? candidates.filter(row => row.edition[1] === value).length : candidates.length;
      }
    }
    const populated = new Set(matches.map(row=>row.project[1]));
    const emptyProjects = projectNames.filter(pair =>
      (!project || project===pair[1]) && !work &&
      !records.some(row=>row.project[1]===pair[1]) &&
      Object.values(fields).every(id=>!get(id).value) &&
      query.split(/\s+/).every(word=>normalizeSearch(pair.join(' ')).includes(word)));
    const projectCount = populated.size + emptyProjects.length;
    get('summary').textContent = english ? projectCount+(projectCount===1?' project · ':' projects · ')+matches.length+(matches.length===1?' work':' works') : projectCount+' 个项目 · '+matches.length+' 件定稿';
    const results = get('results');
    results.className = 'entries';
    results.replaceChildren();
    for (const pair of emptyProjects) {
      if (project || query) add('p',label(pair)+(english?' · No final artwork is available for public display.':' · 暂无可公开展示的定稿。'),results);
    }
    if (!matches.length && !emptyProjects.length) add('p',english?'Try another search term or clear the filters.':'请调整关键词或清空筛选。',results);
    for (const row of matches) {
      const card = add('article','',results);
      card.className = 'entry';
      const thumbLink = add('a','',card);
      const openPage = (event,page,index) => showArtwork(event,'assets/works/'+page.file,label(row.title),[label(row.project),editionLabel(row),page.width+' × '+page.height+(row.pages.length>1?' · '+(index+1)+'/'+row.pages.length:'')].join(' · '));
      thumbLink.href = 'assets/works/'+row.pages[0].file;
      thumbLink.onclick = event=>openPage(event,row.pages[0],0);
      thumbLink.setAttribute('aria-label',(english?'Preview ':'预览')+label(row.title));
      const img = add('img','',thumbLink);
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = 'assets/works/'+(row.thumbnail || row.id+'-thumb.webp');
      img.alt = label(row.title);
      const box = add('div','',card);
      box.className = 'labelBlock';
      add('small',label(row.project)+' / '+editionLabel(row),box);
      const heading = add('h3','',box);
      const permalink = add('a',label(row.title),heading);
      permalink.href = 'library.html?'+new URLSearchParams({lang:english?'en':'zh',work:row.id});
      add('p',[...(row.kind?[label(row.kind)]:[]),label(row.platform),(english?'Department · ':'部门 · ')+label(row.department)].join(' / '),box);
      if (row.eventDetails) add('p', label(row.eventDetails), box);
      if (row.photoCredit) {
        const credit = row.photoCredit;
        const line = document.createElement('p');
        const source = document.createElement('a');
        source.href = credit.source;
        source.textContent = credit.title;
        const license = document.createElement('a');
        license.href = credit.licenseUrl;
        license.textContent = credit.license;
        line.append(source, ' © ' + credit.author + ' · ', license, ' · ', credit.changes[english ? 1 : 0]);
        box.append(line);
      }
      if (row.source) {
        const source = add('a',english?'View published source ↗':'查看公开来源 ↗',box);
        source.href = row.source;
      }
      for (const [index,page] of row.pages.entries()) {
        const actions = add('div','',box);
        actions.className = 'actions';
        const number = row.pages.length>1 ? ' '+(index+1)+'/'+row.pages.length : '';
        const preview = add('a',(english?'Full preview':'完整预览')+number,actions);
        preview.href = 'assets/works/'+page.file;
        preview.onclick = event=>openPage(event,page,index);
        const download = add('a',(english?'Download':'下载')+number+' ↓',actions);
        download.href = preview.href;
        download.download = page.file.startsWith('GLA-')?page.file:'GLA-'+page.file;
        if (row.pdf && row.project[1] !== 'GLA Online Meetings' && index===0) {
          const pdf=add('a',row.priorPdf?(english?'Previous PDF ↓':'上一版 PDF ↓'):(english?'Download PDF ↓':'下载 PDF ↓'),actions);
          pdf.href='assets/works/'+row.pdf;pdf.download=row.pdf;
        }
      }
    }
  }
  get('clear').onclick = () => {
    work=''; project=''; get('query').value='';
    Object.values(fields).forEach(id=>get(id).value='');
    render();
  };
  get('query').oninput = () => { work=''; render(); };
  render();
}
startLibrary().catch(()=>get('summary').textContent=english?'Reload to try again.':'读取失败，请刷新重试。');
