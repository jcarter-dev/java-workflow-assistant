/* Captured from the real compiler and git diff by examples/reproduce.cjs. */
const javaExample = {
  "log": "Invoice.java:4: error: cannot find symbol\n        return subTotal + 15;\n               ^\n  symbol:   variable subTotal\n  location: class Invoice\n1 error\n",
  "patch": "diff --git a/Invoice.java b/Invoice.java\nindex dd66cdd..a4054a0 100644\n--- a/Invoice.java\n+++ b/Invoice.java\n@@ -1,6 +1,6 @@\n public class Invoice {\n     public static int total() {\n         int subtotal = 120;\n-        return subtotal + 15;\n+        return subTotal + 15;\n     }\n }\n"
};
if(typeof module!=="undefined")module.exports=javaExample;
