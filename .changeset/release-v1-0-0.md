---
'@pico-html/core': major
_:
  pr: 3
---

First stable release. `@pico-html/core` renders HTML, SVG and text template strings into real DOM nodes and keeps them up to date with signals — no compiler, no virtual diffing, every feature is a small tree-shakable function. It ships fine-grained reactive bindings in text, attributes and properties, built-in reactive templates for control flow (`$if`, `$for`, `$switch`, `$reactiveTemplate`), a thin virtual DOM layer over the native node operations, scoped styles through `StyleTemplate` and adopted stylesheets, a minimal store, and reactive helpers (`clsx`, `stlx`, `stringBooleanAttribute`, `onConnected`).
