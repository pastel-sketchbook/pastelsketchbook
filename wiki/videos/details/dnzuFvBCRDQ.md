---
type: video
videoId: dnzuFvBCRDQ
category: development
tags: [pdd, code review, intent review]
views: 80
date: 2026-11-30T00:00:19Z
summarized: 2026-12-02T07:08:33.000Z
---

# Scaling AI Code with Mathematical Rigor

> [development](../development.md) · 80 views · Nov 29, 2026
> [Watch on YouTube](https://youtu.be/dnzuFvBCRDQ)

## Summary

Proof-driven development (PDD), synthesized from Microsoft Research's Catalyst Lab and GitHub Next, answers the AI scaling paradox: agents now ship tens of thousands of lines per sitting while human review capacity stays flat, so correctness must be proven rather than eyeballed. The PDD kit turns natural-language intent into formal Verus specifications and uses Z3 to prove the generated code adheres for every input, falling back to empirical tests only where proofs cannot reach. It resolves ambiguity into strict contracts, separates the proven core from a trusted boundary of external libraries, and applies mutation testing to reject specifications too weak to constrain anything.

## Key Takeaways

- Self-testing agents drift from the original plan and write tests for their own flawed implementation, producing the illusion of coverage; formal proofs evaluate every possible input instead of sampled executions.
- The PDD kit behaves like an active reviewer, converting prompts such as "you only get a token with the right password" into explicit if-and-only-if implications, with an intent map and traceability panel linking English to formal code.
- ensures clauses can pin authentication to a single account variable so the build fails if Bob's password ever yields a token signed for Alice.
- The trusted computing base is drawn explicitly: Verus/Z3-proven internal logic, empirical tests for bcrypt, SQLite, clocks, and unpacking under assumed contracts, uninterpreted ghost functions that rustc erases, and the toolchain itself which must be assumed.
- Mutation testing plants one bug per ensures clause and requires Verus to reject every mutant; any surviving mutant proves the specification vacuous and gets it rejected, blocking LLM specification gaming.

## Topics Covered

`proof driven development` · `verus formal specification` · `z3 solver verification` · `trusted computing base` · `uninterpreted ghost functions` · `mutation tested invariants` · `ai code review gap` · `intent traceability`

## Tags

[pdd](../tags/pdd.md) · [code review](../tags/code%20review.md) · [intent review](../tags/intent%20review.md)

## Related Videos

- [The AI Systems Language Bubble](https://youtu.be/6bDTqNUkyBc) — Development · 14 views · Dec 23, 2026 · [Details](6bDTqNUkyBc.md) (shared: `proof` · `formal` · `verification`)
- [The Blueprint for Al-Augmented Agile](https://youtu.be/WCqusmhtteU) — Development · 55 views · Sep 20, 2026 · [Details](WCqusmhtteU.md) (shared: `invariants` · `code` · `review`)
- [How to Kill the Code Review](https://youtu.be/0HEqwk9UMOc) — Development · 146 views · Mar 18, 2026 · [Details](0HEqwk9UMOc.md) (shared: `code` · `review`)
- [Agent Skills for Flutter](https://youtu.be/TEGFwsAcxK8) — Development · 1.5K views · Apr 10, 2026 · [Details](TEGFwsAcxK8.md) (shared: `development` · `code`)
- [Reins: The Framework for Al-Assisted Development](https://youtu.be/zrP3muXzQX4) — Development · 85 views · Mar 23, 2026 · [Details](zrP3muXzQX4.md) (shared: `development` · `verification`)

---
*Auto-generated on Dec 2, 2026. Back to [development](../development.md) · [index](../index.md).*
