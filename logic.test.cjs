const test=require("node:test"); const assert=require("node:assert/strict");
const {analyze,examples}=require("./logic.js");
test("explains a real javac diagnostic with evidence",()=>assert.match(analyze("compiler", examples[0]),/variable|resolve a name/));
test("summarizes a unified diff line count",()=>assert.match(analyze("diff", examples[1]),/Main.java  \+2 \/ -1/));
test("does not mistake an added plus-prefixed line for metadata",()=>assert.match(analyze("diff","--- a/A.java\n+++ b/A.java\n@@ -0,0 +1 @@\n+++hello"),/A.java  \+1 \/ -0/));
test("handles unsupported and oversized input",()=>{assert.match(analyze("diff","plain text"),/No supported/);assert.match(analyze("compiler","x".repeat(100001)),/exceeds/);});

