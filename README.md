# Java Workflow Assistant

**[Try the live demo](https://jcarter-dev.github.io/java-workflow-assistant/)**

Paste a compiler diagnostic or a unified Git diff, then click **Analyze**. Compiler mode matches common errors and offers first checks. Diff mode counts added and removed lines by file and reports binary/rename markers when present. It never runs Java, reads Git history, edits source, or claims to understand code behavior.

## Run

Unzip, keep the files together, and open `index.html` in a modern browser. No build, account, or network required. Start with **Load sample**. You can also serve the folder as a static site without adding a backend.

## Test

With Node.js 18 or newer installed, run `node --test` from this folder. Node is not needed to use the app. Inputs are rendered as text and never sent or stored by the app.

## Scope

Version 0.1 is a small rule-based starter. It gives hints for supported inputs, not a complete diagnosis. The next release should expand based on real examples rather than adding a cloud dependency.

