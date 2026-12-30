# Java Workflow Assistant

**[Try the live demo](https://jcarter-dev.github.io/java-workflow-assistant/)** · [Back to the portfolio](https://github.com/jcarter-dev)

Find the first error in a failed Java build and check whether that line appears in a Git diff. Click **Replay a real compiler error** to load a failed build and its matching diff without uploading anything.

1. Paste raw English `javac` output or open a local text log.
2. Optionally paste a unified diff from the same working copy, or open a local patch file.
3. Select **Analyze build**. You'll see the first error, its original context, and a suggested next check. If the diff includes the error line, the app shows whether it was added or just shown for context. Start there, but check the code before assuming that’s what broke the build. Editing or replacing either input clears the previous analysis; select Analyze build again. Local file reads never replace newer manual edits.

## Visual design

## A look at the workbench

The paper-and-ink layout puts the compiler log next to the patch on desktop. On a phone, the two inputs stack in order. The workbench follows system high-contrast preferences and doesn’t animate.

[Desktop screenshot](docs/images/java-interface-desktop.webp) · [Phone screenshot](docs/images/java-interface-mobile.webp)

## Run offline

Download the repository, unzip it, and open `index.html` in a modern browser. Keep `logic.js` and `example.js` next to it. The browser app doesn't need a JDK, server, account, or network. It does not run commands or store or upload inputs.

## Reproduce the example

`examples/fixed/Invoice.java` compiles. In `examples/broken/Invoice.java`, a case mismatch makes line 4 fail. The example runner uses the available JDK compiler and captures an actual Git diff in a temporary directory. It changes neither your source files nor your Git index.

```sh
node --test
node examples/reproduce.cjs
```

The tests need Node.js 18+. Reproducing the inputs also needs Java 11+ with the JDK compiler and Git. Use `node examples/reproduce.cjs --write` only when regenerating the checked-in example.

## Supported inputs

Designed for English javac output and ordinary unified text diffs. Maven/Gradle wrappers, localized output, binary patches, combined merge diffs, and Git's escaped filenames aren't fully supported. If a path is ambiguous or a hunk incomplete, the assistant doesn't guess. Always compare against a diff from the same checkout that generated the log.
