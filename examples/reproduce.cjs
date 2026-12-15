"use strict";
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {spawnSync}=require("node:child_process"),assert=require("node:assert/strict");
const {report}=require("../logic.js");
const cwd=fs.mkdtempSync(path.join(os.tmpdir(),"java-workflow-fixture-"));
function run(program,args){
 const r=spawnSync(program,args,{cwd,encoding:"utf8",timeout:25000,env:{...process.env,LC_ALL:"C"}});
 if(r.error)throw r.error;
 return r;
}
function copy(variant){fs.copyFileSync(path.join(__dirname,variant,"Invoice.java"),path.join(cwd,"Invoice.java"));}
function compile(){return run("java",["-Duser.language=en","-Duser.country=US",path.join(__dirname,"CompileFixture.java"),"Invoice.java"]);}
function git(...args){const r=run("git",args);assert.equal(r.status,0,r.stderr);return r.stdout;}
try{
 git("init","-q");copy("fixed");assert.equal(compile().status,0,"Fixed source must compile.");
 git("-c","core.autocrlf=false","add","Invoice.java");
 copy("broken");const failed=compile();
 assert.equal(failed.status,1,failed.stderr);
 const log=failed.stderr,patch=git("-c","color.ui=false","diff","--no-ext-diff","--no-color","--","Invoice.java");
 const found=report(log,patch);
 assert.equal(found.error?.file,"Invoice.java");assert.equal(found.error?.line,4);
 assert.equal(found.match?.state,"matched");assert.equal(found.match.kind,"added");
 assert.match(found.match.excerpt,/\+\s+return subTotal \+ 15;/);
 if(process.argv.includes("--write")){
   const output="/* Captured from the real compiler and git diff by examples/reproduce.cjs. */\n"+
      "const javaExample = "+JSON.stringify({log,patch},null,2)+";\n"+
      'if(typeof module!=="undefined")module.exports=javaExample;\n';
   fs.writeFileSync(path.join(__dirname,"../example.js"),output);
 }
 console.log("Verified: fixed source compiles; broken Invoice.java:4 matches added Git line.");
}finally{fs.rmSync(cwd,{recursive:true,force:true});}
