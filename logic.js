(function(root){
"use strict";
const LIMIT=100000;
const rules=[
 [/cannot find symbol/i,"Check the exact spelling, declaration, scope, and imports. If the highlighted name was just renamed, check that its references were updated."],
 [/package .+ does not exist/i,"Check the import and whether the dependency is on the compile classpath."],
 [/';' expected/i,"Inspect the indicated line and the one above for a missing semicolon."],
 [/incompatible types/i,"Compare the compiler’s found and required types before converting either value."],
 [/class .* is public, should be declared in a file named/i,"Match the source filename to the public class name, including case."]
];
const lines=s=>String(s).replace(/\x1b\[[0-?]*[ -/]*[@-~]/g,"").split(/\r?\n/);
const diag=/^\s*(.+?\.java):(\d+)(?::(\d+))?:\s*(error|warning):\s*(.+)$/i;
function firstError(s){
 const parts=lines(s);
 for(let i=0;i<parts.length;i++){
   const m=diag.exec(parts[i]);
   const global=/^\s*error:\s*(.+)$/i.exec(parts[i]);
   if(!(m?.[4].toLowerCase()==="error"||global))continue;
   const file=m?.[1]?.trim()??null,line=m?Number(m[2]):null,column=m?.[3]?Number(m[3]):null,message=m?m[5]:global[1];
   const evidence=[parts[i]];
   for(let j=i+1;j<Math.min(i+8,parts.length);j++){
     if(diag.test(parts[j])||/^\s*(?:\d+ (?:errors?|warnings?)|(?:error|warning):)/i.test(parts[j])||!parts[j].trim())break;
     evidence.push(parts[j]);
   }
   const hint=rules.find(([rx])=>rx.test(message));
   return {file,line,column,message,evidence:evidence.join("\n"),hint:hint?.[1]??"No rule matches this message. Start at the reported line, read the surrounding code, and fix this first error before chasing later ones.",known:!!hint};
 }
 return null;
}
function pathName(raw){
 const token=raw.split("\t")[0].trim();
 // Git can C-escape unusual names. Support simple quoted paths, not escapes.
 if(token.startsWith('"')&&(!token.endsWith('"')||token.includes("\\")))return null;
 const p=token.startsWith('"')?token.slice(1,-1):token;
 return p==="/dev/null"?null:p.replace(/^[ab]\//,"");
}
function parseDiff(s){
 const files=[];let previous=null,file=null,hunk=null;
 for(const line of lines(s)){
   if(line.startsWith("diff --git ")){previous=file=hunk=null;continue;}
   // While a hunk still has lines to consume, leading signs are source, not headers.
   if(hunk&&(hunk.oldLeft>0||hunk.newLeft>0)){
     const sign=line[0];
     if(sign==="\\")continue;
     const oldUsed=sign==="-"||sign===" ",newUsed=sign==="+"||sign===" ";
     if((oldUsed||newUsed)&&(!oldUsed||hunk.oldLeft>0)&&(!newUsed||hunk.newLeft>0)){
       const number=newUsed?hunk.next++:null;
       if(oldUsed)hunk.oldLeft--;if(newUsed)hunk.newLeft--;
       if(sign==="+")file.added++;if(sign==="-")file.removed++;
       hunk.rows.push({sign,number,text:line});continue;
     }
     hunk.valid=false;hunk=null;
   }
   if(line.startsWith("--- ")){previous=pathName(line.slice(4));file=hunk=null;continue;}
   if(line.startsWith("+++ ")){
     const current=pathName(line.slice(4));
     if(current||previous){file={old:previous,path:current,added:0,removed:0,hunks:[]};files.push(file);}
     hunk=null;continue;
   }
   const m=/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
   if(m&&file){hunk={header:line,oldLeft:Number(m[2]??1),newLeft:Number(m[4]??1),next:Number(m[3]),valid:true,rows:[]};file.hunks.push(hunk);}
 }
 return files.filter(f=>f.hunks.length>0);
}
function normalizePath(path){return path.replace(/\\/g,"/").replace(/^(\.\/)+/,"");}
function correlate(error,files){
 if(!error?.file || !error.line)return {state:"no-location"};
 const path=normalizePath(error.file);
 const candidates=files.filter(f=>f.path);
 const exact=candidates.filter(f=>normalizePath(f.path)===path);
 const hits=exact.length?exact:candidates.filter(f=>{
   const p=normalizePath(f.path);return path.endsWith("/"+p)||p.endsWith("/"+path);
 });
 if(hits.length!==1)return {state:hits.length?"ambiguous":"not-in-diff"};
 const file=hits[0];
 for(const h of file.hunks){
   const index=h.rows.findIndex(r=>r.number===error.line);
   if(index<0||!h.valid||h.oldLeft||h.newLeft)continue;
   const batch=h.rows.slice(Math.max(0,index-4),index+5);
   return {state:"matched",path:file.path,kind:h.rows[index].sign==="+"?"added":"context",
      excerpt:h.header+"\n"+batch.map(r=>(r.number===error.line?"> ":"  ")+r.text).join("\n")};
 }
 return {state:"file-only",path:file.path};
}
function report(log,patch){
 if(log.length>LIMIT||patch.length>LIMIT)return {problem:"One input is over 100,000 characters. Paste a smaller excerpt."};
 const files=parseDiff(patch),error=firstError(log);
 return {error,match:patch.trim()?correlate(error,files):null,files,
  unsupportedDiff:!!patch.trim()&&!files.length};
}
const api={LIMIT,firstError,parseDiff,correlate,report};
if(typeof module!=="undefined")module.exports=api;else root.workflow=api;
})(globalThis);
