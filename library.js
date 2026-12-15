'use strict';
const keys = ['project','edition','platform','department'];
const fields = {edition:'event', platform:'channel', department:'department'};
const params = new URLSearchParams(location.search);
const get = id => document.getElementById(id);
const label = pair => pair[english ? 1 : 0];
let work = params.get('work') || '';
let project = params.get('project') || '';
get('query').value = params.get('q') || '';

async function startLibrary() {
  const response = await fetch('catalog.json?v=archive1');
  if (!response.ok) throw Error();
  const records = await response.json();
  const choices = key => [...new Map(records.map(row => [row[key][1], row[key]])).values()];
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
    select.value = params.get(key) || '';
    select.onchange = () => { work=''; render(); };
  }
  for (const pair of [['全部项目',''], ...choices('project')]) {
    const button = add('button', pair[1] ? label(pair) : t('全部项目'), get('projects'));
    if (!pair[1] && english) button.textContent='All projects';
    button.dataset.project = pair[1];
    button.onclick = () => { project = pair[1]; work=''; render(); };
  }
  function render() {
    const query = get('query').value.trim().toLowerCase();
    const url = new URL(location.href);
    const update = (k,v) => v ? url.searchParams.set(k,v) : url.searchParams.delete(k);
    update('work',work);
    update('project',project);
    update('q',get('query').value.trim());
    for (const [key,id] of Object.entries(fields)) update(key,get(id).value);
    history.replaceState(null,'',url);
    url.searchParams.set('lang',english ? 'zh' : 'en');
    document.querySelector('[data-language]').href=url;
    get('projects').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.project===project)));
    const matches = records.filter(row => (!work || row.id===work) && (!project || row.project[1]===project)
      && Object.entries(fields).every(([key,id]) => !get(id).value || get(id).value===row[key][1])
      && query.split(/\s+/).every(word=>[...keys,'title'].flatMap(key=>row[key]).join(' ').toLowerCase().includes(word)));
    const projectCount = new Set(matches.map(row=>row.project[1])).size;
    get('summary').textContent = english ? projectCount+(projectCount===1?' project · ':' projects · ')+matches.length+(matches.length===1?' work':' works') : projectCount+' 个项目 · '+matches.length+' 件定稿';
    const results = get('results');
    results.className = 'entries';
    results.replaceChildren();
    if (!matches.length) add('p',english?'Try another search term or clear the filters.':'请调整关键词或清空筛选。',results);
    for (const row of matches) {
      const card = add('article','',results);
      card.className = 'entry';
      const thumbLink = add('a','',card);
      thumbLink.href = 'assets/works/'+row.pages[0].file;
      const img = add('img','',thumbLink);
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = 'assets/works/'+row.id+'-thumb.webp';
      img.alt = label(row.title);
      const box = add('div','',card);
      box.className = 'labelBlock';
      add('small',label(row.project)+' / '+label(row.edition),box);
      const heading = add('h3','',box);
      const permalink = add('a',label(row.title),heading);
      permalink.href = 'library.html?'+new URLSearchParams({lang:english?'en':'zh',work:row.id});
      add('p',[label(row.platform),(english?'Department · ':'部门 · ')+label(row.department)].join(' / '),box);
      for (const [index,page] of row.pages.entries()) {
        const actions = add('div','',box);
        actions.className = 'actions';
        const number = row.pages.length>1 ? ' '+(index+1)+'/'+row.pages.length : '';
        const preview = add('a',(english?'Full preview':'完整预览')+number,actions);
        preview.href = 'assets/works/'+page.file;
        const download = add('a',(english?'Download':'下载')+number+' ↓',actions);
        download.href = preview.href;
        download.download = 'GLA-'+page.file;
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
