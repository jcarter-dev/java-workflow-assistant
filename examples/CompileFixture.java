import javax.tools.ToolProvider;

// Reproduce javac diagnostics with the installed JDK compiler.
class CompileFixture {
    public static void main(String[] args) {
        var compiler = ToolProvider.getSystemJavaCompiler();
        if (compiler == null) throw new IllegalStateException("A JDK with a Java compiler is required.");
        System.exit(compiler.run(null, System.out, System.err, args));
    }
}
