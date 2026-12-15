'use strict';
const languageURL = new URL(location.href);
const english = (languageURL.searchParams.get('lang') || localStorage.getItem('gla-language')) === 'en';
localStorage.setItem('gla-language', english ? 'en' : 'zh');
document.documentElement.lang = english ? 'en' : 'zh-CN';
const uiEnglish = {
  "项目定稿": "Final artwork",
  "品牌中心": "Brand Center",
  "GLA品牌视觉中心": "GLA Brand Visual Center",
  "品牌概览": "Overview",
  "视觉规范": "Identity guidelines",
  "视觉应用": "Brand in use",
  "项目标准库": "Standards library",
  "项目视觉标准库": "Project standards library",
  "创作工作台": "Creative studio",
  "创作工作台 ↗": "Creative studio ↗",
  "浏览品牌手册": "Brand guidelines",
  "品牌手册": "Brand guidelines",
  "项目应用": "Applications",
  "选择项目": "Browse by project",
  "搜索物料": "Search assets",
  "城市、英文别名或物料名称": "City, event or asset name",
  "平台 / 载体": "Platform / format",
  "部门": "Department",
  "物料类型": "Artwork type",
  "清空筛选": "Clear filters",
  "返回GLA品牌视觉中心": "Back to GLA Brand Visual Center",
  "返回项目选择 ↑": "Back to projects ↑",
  "基础识别规范": "Visual identity guidelines",
  "标志、色彩与字体的使用标准": "Using the logo, color palette and typography",
  "品牌标志": "Brand logo",
  "标准色彩": "Brand colors",
  "品牌字体": "Typography",
  "选择官方版本": "Choose an official version",
  "标志语言": "Logo language",
  "中文": "Chinese",
  "背景与标志": "Background and logo",
  "浅色背景 · 蓝色标志": "Light background · blue logo",
  "深色背景 · 反白标志": "Dark background · white logo",
  "四周留白至少为标志高度的 ¼。等比缩放，并保留完整图形与字标。": "Leave clear space of at least one quarter of the logo height on all sides. Scale proportionally and keep the entire lockup.",
  "下载官方 SVG ↓": "Download official SVG ↓",
  "白色或浅底约占 55–70%，主蓝占 20–35%，辅助蓝占 5–15%。辅助蓝用于细线、图标和小面积强调。": "Use white or light backgrounds for 55–70% of the layout, primary blue for 20–35%, and accent blue for 5–15%. Use accent blue for fine lines, icons and small highlights.",
  "示例文字": "Sample text",
  "字重": "Weight",
  "使用物流模板 ↗": "Use logistics template ↗",
  "使用活动模板 ↗": "Use event template ↗",
  "返回顶部 ↑": "Back to top ↑",
  "主品牌蓝": "Primary blue",
  "辅助蓝": "Accent blue",
  "白色": "White",
  "主画布": "Main canvas",
  "正文色": "Text",
  "深色正文": "Body copy",
  "次级文字": "Secondary text",
  "辅助说明": "Supporting copy",
  "浅色底": "Light background",
  "分区背景": "Section background",
  "分隔线": "Divider",
  "表格与边框": "Tables and borders",
  "Bold · 标题": "Bold · headings",
  "Medium · 标签": "Medium · labels",
  "Regular · 正文": "Regular · body",
  "输入中文、English 或数字": "Enter Chinese, English or numerals",
  "规范模板": "Template",
  "物流业务": "Logistics",
  "会议活动": "Conference",
  "画布": "Canvas",
  "竖版海报 · 1080 × 1440": "Portrait poster · 1080 × 1440",
  "社交方图 · 1080 × 1080": "Square post · 1080 × 1080",
  "标题": "Title",
  "正文": "Body",
  "行动提示": "Call to action",
  "导出 PNG ↓": "Export PNG ↓",
  "共筑一个更加美好的物流世界": "Connecting the global logistics community",
  "GLA全球物流联盟网": "GLA Global Logistics Alliance",
  "字体预览": "Type preview",
  "建议使用鸿蒙 Sans SC。此处优先使用设备已安装的字体。": "HarmonyOS Sans SC is recommended. This preview uses fonts installed on your device.",
  "选择模板并编辑文字，预览与 PNG 导出均在浏览器中完成。": "Choose a template and edit the copy. Preview and PNG export run in your browser.",
  "国际物流伙伴交流": "Global logistics exchange",
  "GLA全球物流企业大会": "GLA Global Logistics Conference",
  "围绕跨境运输与港口协作，交流业务需求，探索伙伴合作。": "Explore cross-border transport, port operations and new partnerships.",
  "了解合作机会": "Explore partnerships",
  "物流伙伴交流会": "Logistics partner forum",
  "与行业伙伴面对面交流，分享业务经验与合作需求。": "Meet industry partners to share experience and explore new opportunities.",
  "了解活动详情": "Explore the event",
  "按项目、场次、平台和负责部门查找定稿。": "Find final artwork by project, event, platform and responsible department.",
  "届次 / 场次": "Edition / session",
  "已复制": "Copied",
  "请手动复制": "Copy manually",
  "预览素材加载失败，请刷新页面。": "Refresh to reload the preview.",
  "导出失败，请重新加载页面。": "Export failed. Please reload and try again."
};
function translation(value) {
  return uiEnglish[value] || value;
}
function t(value) { return english ? translation(value) : value; }
if (english) {
  const walker = document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (n.parentElement.closest('script,style')) continue;
    const key = n.data.trim();
    if (key && translation(key) !== key) n.data = n.data.replace(key,translation(key));
  }
  document.querySelector('nav').setAttribute('aria-label','Primary navigation');
  for (const input of document.querySelectorAll('[placeholder]')) input.placeholder=t(input.placeholder);
  const logo=document.querySelector('.brand img'); logo.src='assets/GLA-Logo-EN-Blue.svg';logo.alt='GLA Global Logistics Alliance';
  document.title = location.pathname.includes('library') ? 'Project Standards Library · GLA Brand Visual Center' : 'GLA Brand Visual Center';
}
function updateLanguageLinks() {
  const current=new URL(location.href);
  document.querySelector('.locale').setAttribute('aria-label',english?'Language':'语言');
  for(const link of document.querySelectorAll('[data-language]')) {
    current.searchParams.set('lang',link.dataset.language);
    link.href=current.href;
    if(link.dataset.language===(english?'en':'zh')) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
}
updateLanguageLinks();
window.addEventListener('hashchange',updateLanguageLinks);
const projectNames = [
  ['GLA全球行','GLA Global Tour'],
  ['GLA全球物流企业大会','GLA Global Logistics Conference'],
  ['GLA线上会议','GLA Online Meetings'],
  ['GLA官网','GLA Official Website'],
  ['GLA内部培训','GLA Internal Training']
];
function normalizeSearch(text) {
  return text.toLowerCase().replace(/gla\s+(?=[\u3400-\u9fff])/g,'gla').replace(/([\u3400-\u9fff])\s+gla/g,'$1gla').trim();
}
