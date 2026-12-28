---
type: video
videoId: xDd_wAX4x0g
category: development
tags: [go, pqc, post quantum, cryptography]
views: 22
date: 2026-12-23T00:00:05Z
summarized: 2026-12-24T16:14:57.000Z
---

# The Post-Quantum Cryptography Mandate for Go

> [development](../development.md) · 22 views · Dec 22, 2026
> [Watch on YouTube](https://youtu.be/xDd_wAX4x0g)

## Summary

Following December 2, 2026 cryptographic disclosures and an urgent NSA post-quantum mandate targeting active harvest-now, decrypt-later (HNDL) collection of X25519 and P-256 traffic, the Go project shipped emergency ML-DSA and ML-KEM protections in Go 1.27.5 and Go 1.26.12 on December 8, 2026. Go's defense spans the full lifecycle: dual-signed checksum database transparency logs (legacy Ed25519 plus ML-DSA-44), TLS 1.3 hybrid key exchanges (`X25519MLKEM768` plus P-384) and SSH post-quantum defaults, private-root ML-DSA certificates ahead of the March 15, 2027 browser distrust of P-256 CAs, and FIPS 140-3 validated ML-DSA via `gofips140=v1.26.0`. Because proactive PQ key shares raise client CPU overhead (26-33% to PQ-capable servers, 110-147% to non-PQ TLS 1.3, 129-175% to TLS 1.2), teams should tune carefully with `GODEBUG` flags rather than reverting PQ defaults.

## Key Takeaways

- Harvest-now, decrypt-later (HNDL) adversaries already record X25519 and P-256 encrypted traffic for future decryption; Go responded six days after the December 2, 2026 NSA mandate by releasing Go 1.27.5 and Go 1.26.12 with post-quantum defaults.
- Go secures four layers: supply chain (dual-signed checksum database transparency logs), TLS (hybrid key exchange and ML-DSA certificates), SSH (post-quantum key exchange and composite host keys), and compliance (FIPS 140-3 validated Go cryptographic module `v1.26.0`).
- New `go.sum` entries carry dual signatures - legacy Ed25519 for older clients and ML-DSA-44 for Go 1.27.5+ - verified natively by `cmd/go`, making immediate toolchain upgrades essential for both local dev machines and CI/CD runners.
- In `crypto/tls`, `X25519MLKEM768` has been favored since Go 1.24, and updated clients send only `X25519MLKEM768` and P-384 key shares for TLS 1.3; do not override `tls.Config.CurvePreferences` manually or you risk disabling PQ key exchange.
- For SSH (`x/crypto/ssh` since `0.62.0`), post-quantum exchanges paired with P-384, P-521, and 3072+-bit DH are preferred over classical exchanges; explicitly configure SSH key exchanges to preserve PQ defaults.
- Proactive large PQ key shares incur measurable client CPU costs per handshake: +26-33% against PQ-capable servers, +110-147% against other TLS 1.3 servers, and +129-175% against legacy TLS 1.2 servers (plus an extra round trip on fallback).
- Rather than disabling PQ blindly, control trade-offs with `GODEBUG`: `tlskex=no256ecc` (recommended) disables standalone X25519 and P-256; `tlskex=pq` enforces strict PQ TLS 1.3; combining `tlskex=no256ecc` with `tlsdemote256ecc=0` keeps reachability to P-384/P-521 TLS 1.3 servers at the cost of an extra RTT.
- Ahead of March 15, 2027 browser distrust of P-256 CAs, public roots await Go's Merkle-tree certificate support, while private roots can adopt ML-DSA (supported since Go 1.27), RSA, P-384, or P-521 and enforce `tlsauth=no256ecc` or `tlsauth=pq`; note Go 1.27.4's middlebox workaround broke interoperability with ML-DSA TLS servers (tracked under issue 84037).
- For regulated FIPS 140-3 environments, opt in explicitly with `gofips140=v1.26.0` (shipped in Go 1.27.5 and 1.26.12 with CMVP-validated ML-DSA), because `gofips140=certified` still selects the older `v1.0.0` module lacking ML-DSA until Go 1.28.
- Rollout checklist: upgrade dev toolchains and CI runners to Go 1.27.5/1.26.12, audit `tls.Config.CurvePreferences`, enable `tlskex=no256ecc` via `GODEBUG`, update SSH key exchange settings, distribute composite SSH host keys, and rotate private root CAs off P-256.

## Topics Covered

`go post quantum cryptography` · `go 1.27.5 1.26.12` · `ml-dsa ml-kem` · `x25519mlkem768` · `go checksum database dual signing` · `godebug tlskex` · `fips 140-3 gofips140` · `harvest now decrypt later` · `ssh post quantum kex` · `p-256 ca deprecation`

## Tags

[go](../tags/go.md) · [pqc](../tags/pqc.md) · [post quantum](../tags/post%20quantum.md) · [cryptography](../tags/cryptography.md)

## Related Videos

- [Rust, Post-Quantum Cryptography](https://youtu.be/WxkqLrF4KXU) — Development · 27 views · Dec 9, 2026 · [Details](WxkqLrF4KXU.md) (shared: `post` · `quantum` · `cryptography`)
- [The Post-Quantum Pivot: TLS 1.3 & The Mandatory Shift to P-384](https://youtu.be/0A6-BkcUL6A) — Security · 28 views · Dec 16, 2026 · [Details](0A6-BkcUL6A.md) (shared: `post` · `quantum` · `cryptography`)
- [Go 1.27: Future-Proofing the Foundation](https://youtu.be/g0b4WhDKyE8) — Development · 428 views · Aug 20, 2026 · [Details](g0b4WhDKyE8.md) (shared: `ml-dsa` · `fips`)
- [The Rules and The Rebellion](https://youtu.be/dDtVuJXVYJk) — Development · 35 views · Apr 6, 2026 · [Details](dDtVuJXVYJk.md) (shared: `database`)
- [Modern Cryptography Standards: A Guide to AEAD](https://youtu.be/QBUQvfZJpaM) — Development · 365 views · Feb 18, 2026 · [Details](QBUQvfZJpaM.md) (shared: `cryptography`)

---
*Auto-generated on Dec 24, 2026. Back to [development](../development.md) · [index](../index.md).*
