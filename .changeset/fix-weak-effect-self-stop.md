---
'@pico-html/core': patch
_:
  pr: 4
---

Updates `@xstd/signal` to `^1.2.3`, which now rejects stopping an effect from within its own function. `weakEffect` — and the reactive templates relying on it (`$if`, `$for`, `$switch`, `$reactiveTemplate`) — now defers its self-stop to a microtask when its captured arguments are garbage collected, with the same external behavior as before.
