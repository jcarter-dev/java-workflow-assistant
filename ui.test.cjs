const {test}=require("node:test"),a=require("node:assert/strict");
const vm=require("node:vm"),fs=require("node:fs");
const workflow=require("./logic.js"),javaExample=require("./example.js");
const script=fs.readFileSync(__dirname+"/index.html","utf8").split("<script>").pop().split("</script>")[0];
function app(){
 const elements=new Map();
 function el(id){
  const handlers={};
  return {id,value:"",files:[],disabled:false,textContent:"",children:[],
   append(child){this.children.push(child)},replaceChildren(){this.children=[]},
   focus(){},addEventListener(type,fn){handlers[type]=fn},
   dispatch(type){return handlers[type]?.({currentTarget:this})}};
 }
 const get=id=>{if(!elements.has(id))elements.set(id,el(id));return elements.get(id)};
 vm.runInNewContext(script,{workflow,javaExample,document:{getElementById:get,createElement:el}});
 const result=()=>get("details").children.map(e=>e.textContent).join("\n");
 return {get,result};
}
test("edits to either input invalidate the previous analysis",()=>{
 const {get,result}=app();
 for(const id of ["log","patch"]){
  get("replay").onclick();
  a.match(result(),/Invoice.java:4/);
  get(id).value="new content";get(id).dispatch("input");
  a.doesNotMatch(result(),/Invoice.java:4/);
  a.match(result(),/Analyze build/);
 }
 get("log").value="Synthetic.java:13: error: incompatible types";
 get("run").onclick();
 a.match(result(),/Synthetic.java:13/);
});
test("file loading replaces stale results and does not overwrite a newer manual edit",async()=>{
 const {get,result}=app();get("replay").onclick();
 let resolve;
 const file={size:20,text:()=>new Promise(r=>resolve=r)};
 get("log-file").files=[file];
 const pending=get("log-file").dispatch("change");
 a.doesNotMatch(result(),/Invoice.java:4/);
 a.equal(get("run").disabled,true);
 get("log").value="Manual.java:2: error: incompatible types";get("log").dispatch("input");
 resolve("Old.java:1: error: cannot find symbol");await pending;
 a.match(get("log").value,/Manual.java/);
 a.equal(get("run").disabled,false);
 get("run").onclick();a.match(result(),/Manual.java:2/);
});
test("a successfully loaded patch requires fresh analysis, and clearing cancels a pending read",async()=>{
 const {get,result}=app();get("replay").onclick();
 get("patch-file").files=[{size:4,text:async()=> "patch"}];
 await get("patch-file").dispatch("change");
 a.doesNotMatch(result(),/Invoice.java:4/);
 a.equal(get("patch").value,"patch");a.equal(get("run").disabled,false);
 let resolve;
 get("log-file").files=[{size:3,text:()=>new Promise(r=>resolve=r)}];
 const running=get("log-file").dispatch("change");
 get("clear").onclick();resolve("old");await running;
 a.equal(get("log").value,"");a.equal(get("run").disabled,false);
 a.match(result(),/Add your inputs/);
});
test("new file wins over a delayed failure, and rejected data preserves the current input",async()=>{
 const {get,result}=app();get("replay").onclick();
 let reject;
 get("log-file").files=[{size:3,text:()=>new Promise((_,r)=>reject=r)}];
 const old=get("log-file").dispatch("change");
 get("log-file").files=[{size:20,text:async()=> "New.java:5: error: incompatible types"}];
 await get("log-file").dispatch("change");reject(Error("old failure"));await old;
 a.match(get("log").value,/New.java/);a.doesNotMatch(get("status").textContent,/Could not/);
 get("log-file").files=[{size:400001,text:async()=>{throw Error("must not read")}}];
 await get("log-file").dispatch("change");
 a.match(get("status").textContent,/Previous text kept/);a.match(get("log").value,/New.java/);
 a.equal(get("run").disabled,false);
 a.doesNotMatch(result(),/Invoice.java:4/);
});
