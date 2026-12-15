'use strict';
const keys = ['project','edition','platform','department'];
const fields = {edition:'event', platform:'channel', department:'department'};
const params = new URLSearchParams(location.search);
const get = id => document.getElementById(id);
const label = pair => pair[english ? 1 : 0];
let project = params.get('project') || '';
get('query').value = params.get('q') || '';

async function startLibrary() {
  const response = await fetch('catalog.json');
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
    select.onchange = render;
  }
  for (const pair of [['全部项目',''], ...choices('project')]) {
    const button = add('button', pair[1] ? label(pair) : t('全部项目'), get('projects'));
    if (!pair[1] && english) button.textContent='All projects';
    button.dataset.project = pair[1];
    button.onclick = () => { project = pair[1]; render(); };
  }
  function render() {
    const query = get('query').value.trim().toLowerCase();
    const url = new URL(location.href);
    const update = (k,v) => v ? url.searchParams.set(k,v) : url.searchParams.delete(k);
    update('project',project);
    update('q',get('query').value.trim());
    for (const [key,id] of Object.entries(fields)) update(key,get(id).value);
    history.replaceState(null,'',url);
    url.searchParams.set('lang',english ? 'zh' : 'en');
    document.querySelector('[data-language]').href=url;
    get('projects').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.project===project)));
    const matches = records.filter(row => (!project || row.project[1]===project)
      && Object.entries(fields).every(([key,id]) => !get(id).value || get(id).value===row[key][1])
      && [...keys,'title'].flatMap(key=>row[key]).join(' ').toLowerCase().includes(query));
    get('summary').textContent = english ? matches.length+' layout examples' : matches.length+' 个排版示例';
    const results = get('results');
    results.className = 'entries';
    results.replaceChildren();
    if (!matches.length) add('p',english?'Try another search term or clear the filters.':'请调整关键词或清空筛选。',results);
    for (const row of matches) {
      const card = add('article','',results);
      card.className = 'entry';
      const img = add('img','',card);
      img.src = 'assets/sample-'+row.id+'.svg';
      img.alt = label(row.title);
      const box = add('div','',card);
      box.className = 'labelBlock';
      add('small',label(row.project)+' / '+label(row.edition),box);
      add('h3',label(row.title),box);
      add('p',[label(row.platform),label(row.department), (row.platform[1]==='Website'?'1200 × 540':'1200 × 1200')].join(' · '),box);
      const link = add('a',english?'Download example SVG ↓':'下载示例 SVG ↓',box);
      link.href = img.src;
      link.download = 'GLA-'+row.id+'.svg';
    }
  }
  get('clear').onclick = () => {
    project=''; get('query').value='';
    Object.values(fields).forEach(id=>get(id).value='');
    render();
  };
  get('query').oninput = render;
  render();
}
startLibrary().catch(()=>get('summary').textContent=english?'Reload to try again.':'读取失败，请刷新重试。');
