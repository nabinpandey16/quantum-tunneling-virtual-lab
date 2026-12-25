/* UI logic smoke test with DOM/canvas stubs; not a browser rendering test. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},ctx=new Proxy({},{get:(o,k)=>o[k]||noop});
class Element{
 constructor(id='',value='',checked=false){Object.assign(this,{id,value,checked,hidden:false,width:960,height:460,children:[],dataset:{},style:{},classList:{toggle:noop}});this._html=''}
 set innerHTML(s){this._html=s;this.children=[];for(const m of s.matchAll(/<(input|output)[^>]*>/g)){let el=new Element(m[0].match(/id="([^"]+)"/)?.[1]||'',m[0].match(/value="([^"]+)"/)?.[1]||'');el.tag=m[1];this.children.push(el);if(el.id)els[el.id]=el}}
 get innerHTML(){return this._html}
 querySelectorAll(s){return s==='button'?this.children.filter(e=>e.dataset.mode):s==='input'?this.children.filter(e=>e.tag==='input'):[]}
 append(x){this.children.push(x)}setAttribute(){}getContext(){return ctx}click(){this.onclick?.()}
}
let html=fs.readFileSync('index.html','utf8'),els={};for(let m of html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"[^>]*>/g)){let tag=m[1],id=m[2],v=m[0].match(/\bvalue="([^"]+)"/)?.[1]||'';if(tag==='select')v=html.slice(m.index+m[0].length).match(/<option(?: value="([^"]+)")?>([^<]+)/)?.[1]||'';els[id]=new Element(id,v,m[0].includes('checked'))}
for(let mode of ['single','double','packet']){let el=new Element();el.dataset.mode=mode;els.modes.children.push(el)}
const sandbox={QT:require('./model.js'),document:{getElementById:id=>els[id],createElement:()=>new Element(),querySelectorAll:()=>els.modes.children},URL:{createObjectURL:()=>'',revokeObjectURL:noop},Blob:class{},setTimeout:noop,requestAnimationFrame:()=>1,cancelAnimationFrame:noop,console};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync('app.js','utf8'),sandbox);
for(let mode of ['single','double','packet']){
 els.modes.children.find(e=>e.dataset.mode===mode).click();assert(els.title.textContent);
 if(mode==='packet'){els.step.click();assert.notEqual(els.time.textContent,'t = 0');els.rewind.click();assert.equal(els.time.textContent,'t = 0');els.geometry.value='double';els.geometry.onchange();assert(els['p-gap'])}else{els.detect.click();assert.match(els.detectResult.textContent,/Wilson/);if(mode==='double'){els.resonance.click();assert(els.resNote.textContent)}}
 els.record.click();assert.match(els.rowCount.textContent,/records/);els.blind.checked=true;els.blind.onchange();assert(els.exportSpectrum.disabled);els.blind.checked=false;els.blind.onchange();els.reference.click();assert.match(els.referenceNote.textContent,/Saved/);els.export.click();els.exportSpectrum.click();els.report.click();els.clear.click();assert.equal(els.rowCount.textContent,'0 records');console.log(mode,'UI runtime passed');
}
