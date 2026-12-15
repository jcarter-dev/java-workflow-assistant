const {test}=require("node:test"),a=require("node:assert/strict");
const {firstError,parseDiff,report}=require("./logic.js"),fixture=require("./example.js");
test("real javac fixture returns first exact error and the added line in its Git hunk",()=>{
 const r=report(fixture.log,fixture.patch);
 a.equal(r.error.file,"Invoice.java");a.equal(r.error.line,4);a.match(r.error.evidence,/subTotal/);
 a.equal(r.match.kind,"added");a.equal(r.files[0].added,1);a.equal(r.files[0].removed,1);
 a.match(r.match.excerpt,/^> \+\s+return subTotal \+ 15;/m);
});
test("skips warnings, handles Windows path and quoted paths with spaces",()=>{
 const log="X.java:1: warning: unrelated\nC:\\work\\Folder With Space\\Main.java:7:5: error: incompatible types\nlater.java:20: error: unknown";
 const patch='--- "a/Folder With Space/Main.java"\n+++ "b/Folder With Space/Main.java"\n@@ -7,1 +7,1 @@\n-old\n+new';
 const r=report(log,patch);a.equal(r.error.line,7);a.equal(r.error.column,5);a.equal(r.match.state,"matched");
});
test("does not match ambiguous basename",()=>{
 const patch=["one","two"].map(d=>"diff --git a/"+d+"/Main.java b/"+d+"/Main.java\n--- a/"+d+"/Main.java\n+++ b/"+d+"/Main.java\n@@ -1 +1 @@\n-old\n+new").join("\n");
 a.equal(report("Main.java:1: error: broken",patch).match.state,"ambiguous");
 a.equal(report("two/Main.java:1: error: broken",patch).match.path,"two/Main.java");
});
test("reports unchanged context separately; no hunk when line is outside",()=>{
 const patch="--- a/Main.java\n+++ b/Main.java\n@@ -1,2 +1,2 @@\n unchanged\n-old\n+new";
 a.equal(report("Main.java:1: error: broken",patch).match.kind,"context");
 a.equal(report("Main.java:22: error: broken",patch).match.state,"file-only");
});
test("truncated hunk is never presented as a line match",()=>{
 const patch="--- a/Main.java\n+++ b/Main.java\n@@ -1,3 +1,3 @@\n-old\n+new";
 a.equal(report("Main.java:1: error: broken",patch).match.state,"file-only");
});
test("plus-prefixed Java lines are counted as changes, not file headers",()=>{
 a.equal(parseDiff("--- a/A.java\n+++ b/A.java\n@@ -0,0 +1 @@\n+++hello")[0].added,1);
});
test("deleted files are counted but are not matched to a compiler line",()=>{
 const patch="--- a/Main.java\n+++ /dev/null\n@@ -1 +0,0 @@\n-removed";
 a.equal(report("Main.java:1: error: broken",patch).match.state,"not-in-diff");
 a.equal(parseDiff(patch)[0].removed,1);
});
test("explicit fallback for unsupported, locationless, and oversized input",()=>{
 a.equal(firstError("Nothing happened"),null);a.equal(firstError("error: no source files").file,null);
 a.equal(firstError("A.java:2: error: a new error").known,false);
 a.equal(report("", "not a diff").unsupportedDiff,true);
 a.match(report("x".repeat(100001),"").problem,/over 100,000/);
});
