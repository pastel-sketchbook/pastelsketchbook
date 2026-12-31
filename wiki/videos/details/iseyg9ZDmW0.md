---
type: video
videoId: iseyg9ZDmW0
category: development
tags: [blood, curiosity]
views: 541
date: 2026-12-12T00:00:25Z
summarized: 2026-12-14T03:54:57.000Z
---

# Blood Systems Programming Language

> [development](../development.md) · 541 views · Dec 11, 2026
> [Watch on YouTube](https://youtu.be/iseyg9ZDmW0)

## Summary

Blood is a pre-release systems language that fuses four borrowed paradigms - Koka's algebraic effects, Unison's content-addressed code with Blake3 hashing, Vale/Hylo-style generational memory safety with value semantics, and Julia's multiple dispatch - under a deliberately familiar C/Rust-like syntax. There are no borrow-checker lifetimes, no try/catch, and no async/await; effects are declared in signatures (`/ IO`) and handlers resume suspended computations. Memory references are fat pointers carrying a generation counter, validated at dereference so use-after-free becomes a runtime panic rather than undefined behavior. A 197 KB native runtime handles memory and effect dispatch with zero Rust in the final binary, built by a three-generation self-hosting bootstrap from Rust through LLVM 18, with 713 golden tests passing and built-in reproducibility that maps source hashes to byte-identical binaries.

## Key Takeaways

- Blood synthesizes Koka (algebraic effects), Unison (content-addressed code, Blake3), Vale/Hylo (generational memory safety, value semantics), and Julia (multiple dispatch) into one platform aimed at safety-critical workloads.
- The surface syntax is intentionally C/Rust-like, but there is no borrow checker, no try/catch, and no async/await; side effects are tracked explicitly in function signatures via effect annotations such as `/ IO`.
- Generational memory safety combines escape analysis with runtime generation tags: each reference is a fat pointer holding base address plus generation, and every dereference is validated against the allocation's generation, turning stale views into a panic instead of undefined behavior.
- Algebraic effects let a `perform` call trigger an operation without knowing where it is handled; execution suspends up the stack to the nearest matching handler, which can print, log, or `resume` back to the exact suspension point.
- Multiple dispatch resolves methods on the runtime types of all arguments, so audited, safety-certified modules can gain new type implementations without editing already-certified source files.
- Strict linear types ensure resources are consumed exactly once, catching double-free and leaked hardware handles, sockets, or mutexes at compile time.
- Content addressing hashes source rather than paths, so identical sources yield byte-identical binaries and natively satisfy DO-178C (avionics) and IEC 62443 (industrial control) provenance expectations without extra tooling.
- The runtime is 197 KB with zero Rust dependencies; the compiler targets LLVM 18, passes 713 golden tests, and ships 68 complete example programs plus a proving-grounds test directory.
- The design is explicitly pre-release: M:N fiber scheduling, mutexes, and channels are not wired in, fingerprint-based runtime dispatch is deferred, and aggregate escape analysis plus stale-reference detection for `&str` slices are currently disabled.

## Topics Covered

`blood language` · `algebraic effects` · `generational memory safety` · `content addressed code` · `multiple dispatch` · `linear types` · `blake3 hashing` · `self-hosting compiler` · `safety critical software` · `llvm 18`

## Tags

[blood](../tags/blood.md) · [curiosity](../tags/curiosity.md)

## Related Videos

- [High-Performance Compute Meets Developer Ergonomics](https://youtu.be/Z_TABCzmoQ0) — Development · 95 views · Jun 15, 2026 · [Details](Z_TABCzmoQ0.md) (shared: `language` · `memory` · `compiler`)
- [The AI Systems Language Bubble](https://youtu.be/6bDTqNUkyBc) — Development · 48 views · Dec 23, 2026 · [Details](6bDTqNUkyBc.md) (shared: `blood language` · `blood` · `language`)
- [Swift Firefly](https://youtu.be/P58Zt8A_1Mc) — Development · 113 views · Jan 24, 2026 · [Details](P58Zt8A_1Mc.md) (shared: `language` · `memory` · `linear`)
- [Synthesizing Gleam Syntax with Rust Performance](https://youtu.be/DTb0syknVSQ) — Development · 39 views · Jul 15, 2026 · [Details](DTb0syknVSQ.md) (shared: `code` · `compiler` · `llvm`)
- [Mastering Memory in Rust](https://youtu.be/43UjmZtW2JU) — Development · 55 views · Jan 27, 2026 · [Details](43UjmZtW2JU.md) (shared: `memory` · `safety`)

---
*Auto-generated on Dec 14, 2026. Back to [development](../development.md) · [index](../index.md).*
