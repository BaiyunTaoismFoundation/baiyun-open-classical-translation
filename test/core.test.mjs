import test from 'node:test';
import assert from 'node:assert/strict';
import { segmentText, newProject, validateProject, saveTranslation, exportMarkdown, buildPrompt, sampleProject } from '../core.mjs';
import { createServer } from '../server.mjs';

test('preserves punctuation and splits mixed classical/modern source',()=>{
  assert.deepEqual(segmentText('甲。乙？\n丙；丁!'),['甲。','乙？','丙；','丁!']);
  assert.deepEqual(segmentText(' \n '),[]);
});
test('empty projects are rejected',()=>assert.throws(()=>newProject('','','','')));
test('review requires text and a real supplied reviewer label',()=>{
  const s=sampleProject().segments[0];
  assert.throws(()=>saveTranslation(s,'English','draft','','','reviewed'));
  assert.throws(()=>saveTranslation(s,'English','','','Editor','reviewed'));
  saveTranslation(s,'English','Reviewed wording','','Editor','reviewed');
  assert.equal(s.translations.English.status,'reviewed');
});
test('revisions preserve previous wording and invalidate reviewed state',()=>{
  const s=sampleProject().segments[0];
  saveTranslation(s,'English','Version A','note','Editor','reviewed');
  saveTranslation(s,'English','Version B','note','Editor','draft');
  assert.equal(s.translations.English.status,'draft');
  assert.equal(s.translations.English.history.at(-1).draft,'Version A');
  assert.equal(s.translations.English.history.at(-1).status,'reviewed');
});
test('project JSON round trip retains separate language records',()=>{
  const p=sampleProject();saveTranslation(p.segments[0],'Español','Una alegría.','','','draft');
  const loaded=validateProject(JSON.parse(JSON.stringify(p)));
  assert.equal(loaded.segments[0].translations.Español.draft,'Una alegría.');
  assert.ok(loaded.segments[0].translations.English);
});
test('malformed imports and duplicate IDs rejected',()=>{
  assert.throws(()=>validateProject({schemaVersion:99}));
  const p=sampleProject();p.segments.push(structuredClone(p.segments[0]));assert.throws(()=>validateProject(p));
  const q=sampleProject();q.segments[0].translations.English.history=[{draft:1}];assert.throws(()=>validateProject(q));
});
test('reviewed-only exports omit unreviewed source and translation',()=>{
  const p=sampleProject();assert.ok(!exportMarkdown(p,'English',true).includes('## 1'));
  saveTranslation(p.segments[0],'English','Accepted translation','','Editor','reviewed');
  assert.match(exportMarkdown(p,'English',true),/Accepted translation/);
});
test('prompt retains IDs, provenance and review instructions',()=>{
  const p=sampleProject(),prompt=buildPrompt(p,'English');
  assert.ok(prompt.includes('[1] 学而时习之'));assert.ok(prompt.includes(p.source));assert.match(prompt,/human review/);
});
test('Markdown exports escape embedded raw HTML',()=>{
  const p=newProject('<script>','<img src=x>','<iframe>','unknown');
  assert.ok(!exportMarkdown(p,'English').includes('<img'));assert.match(exportMarkdown(p,'English'),/&lt;img/);
});
test('localhost server serves only allowlisted assets and rejects mutations',async t=>{
  const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(()=>new Promise(r=>server.close(r)));
  const url=`http://127.0.0.1:${server.address().port}`;
  const index=await fetch(url);assert.equal(index.status,200);assert.match(await index.text(),/白云古籍/);
  assert.match(index.headers.get('content-security-policy'),/connect-src 'self'/);
  for(const file of ['/app.mjs','/core.mjs','/style.css'])assert.equal((await fetch(url+file)).status,200);
  assert.equal((await fetch(url+'/LICENSE')).status,404);
  assert.equal((await fetch(url+'/api/translate',{method:'POST',body:'test'})).status,405);
});
