import { LANGUAGES, newProject, validateProject, sampleProject, saveTranslation, buildPrompt, exportMarkdown } from './core.mjs';
const $ = id => document.getElementById(id);
const KEY = 'baiyun.translation.v1';
let project = null;
let dirty = false;
let activeLanguage = LANGUAGES[0];
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
function message(text) { $('status').textContent = text; }
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(project)); message('已保存到本地浏览器。建议同时导出 JSON 备份。'); }
  catch { message('本地保存失败（可能空间不足），请立即导出 JSON 备份。'); }
}
function download(name, text, mime='text/plain') {
  const url = URL.createObjectURL(new Blob([text], {type: `${mime};charset=utf-8`}));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 3000);
}
function element(tag, text, cls) { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
function field(label, tag, value) { const wrap = element('label', label); const input = element(tag); input.value = value; if(tag === 'textarea') input.rows = 3; wrap.append(input); return [wrap,input]; }
function requireProject(fn) { return () => { try { if (!project) throw new Error('请先建立项目或载入示例。'); fn(); } catch(e) {message(e.message);} }; }
function replace(p) {
  if(project && !confirm('这会替换当前项目。未保存的编辑会丢失，是否已备份并继续？')) return;
  project = validateProject(p); dirty=false; $('title').value=p.title; $('source').value=p.source; $('rights').value=p.rights; $('original').value=p.segments.map(s=>s.original).join('\n'); $('glossary').value=p.glossary; render(); persist();
}
function render() {
  const container = $('segments'); container.replaceChildren();
  if(!project) return;
  const lang = $('language').value;
  $('progress').textContent = `${project.segments.length} 段原文 · ${project.segments.filter(s=>s.translations[lang]?.status === 'reviewed').length} 段已审核 · ${lang}`;
  for(const s of project.segments) {
    const t=s.translations[lang] || {draft:'',note:'',reviewer:'',status:'draft',history:[]};
    const row=element('article',undefined,'segment'), head=element('div',undefined,'segment-head');
    head.append(element('h3',`段落 ${s.id}`),element('span',t.status === 'reviewed'?'已审核':'待审核','tag'));
    row.append(head,element('p',s.original,'source-text'));
    const [dw,draft]=field('译文草稿','textarea',t.draft), [nw,note]=field('译注／疑义','textarea',t.note),[rw,reviewer]=field('审核人','input',t.reviewer);
    const review=element('div',undefined,'review-fields'); review.append(nw,rw); row.append(dw,review);
    const actions=element('div',undefined,'actions');
    for(const [text,status] of [['保存草稿','draft'],['确认人工审核','reviewed']]) {
      const b=element('button',text); b.addEventListener('click',()=>{try{saveTranslation(s,lang,draft.value,note.value,reviewer.value,status);persist();render();}catch(e){message(e.message);}}); actions.append(b);
    }
    const history=element('details'),summary=element('summary',`历史版本（${t.history.length}）`); history.append(summary);
    for(const h of [...t.history].reverse()) history.append(element('p',`${h.at}\n${h.draft}`));
    row.append(actions,history);container.append(row);
    for(const input of [draft,note,reviewer]) input.addEventListener('input',()=>{
      dirty=true;
      saveTranslation(s,lang,draft.value,note.value,reviewer.value,'draft');
      persist();
      dirty=false;
      head.lastChild.textContent='待审核';
      $('progress').textContent=`${project.segments.length} 段原文 · ${project.segments.filter(s=>s.translations[lang]?.status === 'reviewed').length} 段已审核 · ${lang}`;
    });
  }
}
for(const lang of LANGUAGES) {const o=element('option',lang);o.value=lang;$('language').append(o);}
$('language').addEventListener('change',()=>{activeLanguage=$('language').value;if(project) render();});
$('sample').addEventListener('click',()=>replace(sampleProject()));
$('create').addEventListener('click',()=>{try{replace(newProject($('title').value,$('original').value,$('source').value,$('rights').value));}catch(e){message(e.message);}});
$('glossary').addEventListener('input',()=>{if(project){project.glossary=$('glossary').value;persist();}});
$('backup').addEventListener('click',requireProject(()=>download('baiyun-project.json',JSON.stringify(project,null,2),'application/json')));
$('prompt').addEventListener('click',requireProject(()=>download('translation-prompt.txt',buildPrompt(project,$('language').value))));
$('export').addEventListener('click',requireProject(()=>download('translation.md',exportMarkdown(project,$('language').value,$('reviewedOnly').checked),'text/markdown')));
$('import').addEventListener('change',async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>5*1024*1024)throw new Error('项目文件请小于5MB。');const p=validateProject(JSON.parse(await f.text()));replace(p);}catch(err){message(`导入失败：${err.message}`);}finally{e.target.value='';}});
try {const saved=localStorage.getItem(KEY);if(saved){project=validateProject(JSON.parse(saved));$('title').value=project.title;$('source').value=project.source;$('rights').value=project.rights;$('original').value=project.segments.map(s=>s.original).join('\n');$('glossary').value=project.glossary;render();}}catch{message('无法读取本地项目，请导入备份或建立新项目。');}
