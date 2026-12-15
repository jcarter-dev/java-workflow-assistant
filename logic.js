(function(root){
function analyze(mode, input) {
  const s = String(input).trim();
  if (!s) return "Paste compiler output or a unified Git diff first.";
  if (s.length > 100000) return "Input exceeds 100,000 characters. Paste a smaller excerpt.";
  if (mode === "diff") {
    const stats = new Map(); let file = null, hunk = false; const notes = [];
    for (const line of s.split(/\r?\n/)) {
      if (line.startsWith("diff --git ")) { file = null; hunk = false; }
      else if (!hunk && line.startsWith("+++ ")) {
        const label = line.slice(4).split("\t")[0].replace(/^b\//, "");
        file = label === "/dev/null" ? (file || "(deleted file)") : label;
      } else if (!hunk && line.startsWith("--- ")) {
        file = line.slice(4).split("\t")[0].replace(/^a\//, "");
      } else if (line.startsWith("@@ ") && file) {
        hunk = true;
        if (!stats.has(file)) stats.set(file, [0,0]);
      } else if (hunk && /^[+-]/.test(line)) stats.get(file)[line[0]==="+"?0:1]++;
      else if (/^(Binary files |GIT binary patch|rename (from|to) )/.test(line)) notes.push(line);
    }
    if (!stats.size && !notes.length) return "No supported text hunks found. Paste output from git diff or git diff --staged.";
    return "Changed lines by file (not a summary of behavior)\n\n"+[...stats].map(([f,[a,d]])=>f+"  +"+a+" / -"+d).concat(notes).join("\n");
  }
  const rules = [
    [/cannot find symbol/i,"Java couldn't resolve a name. Check the spelling, imports, scope, and that the dependency is on the compile classpath."],
    [/package .+ does not exist/i,"The package is not visible to the compiler. Check the package name and build dependencies."],
    [/';' expected/i,"A statement may be missing its semicolon. Inspect the indicated line and the line above it."],
    [/incompatible types/i,"The expression's type doesn't match the required type. Compare the compiler's found and required types before converting anything."],
    [/class .* is public, should be declared in a file named/i,"The public class and source filename must match, including case."],
    [/UnsupportedClassVersionError/i,"The JVM may be older than the version that compiled the class. Compare java -version and javac -version."]
  ];
  const out=s.split(/\r?\n/).flatMap(line=>{const match=rules.find(([rx])=>rx.test(line));return match?[line.trim()+"\n  "+match[1]]:[];});
  return out.length ? out.slice(0,30).join("\n\n") : "No known diagnostic matched. Keep the first error and the surrounding lines together when investigating.";
}
const examples=[
'Main.java:4: error: cannot find symbol\n    System.out.println(total);\n                       ^\n  symbol:   variable total',
'diff --git a/Main.java b/Main.java\n--- a/Main.java\n+++ b/Main.java\n@@ -1 +1,2 @@\n-int count = 0;\n+int count = 1;\n+System.out.println(count);'];
const api={analyze,examples}; if(typeof module!=="undefined")module.exports=api;
else root.lab={examples,run:(i,s)=>analyze(i===0?"compiler":"diff",s)};
})(globalThis);
