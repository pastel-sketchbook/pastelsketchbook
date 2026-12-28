---
type: video
videoId: WxkqLrF4KXU
category: development
tags: [post quantum, cryptography, rust, pqc]
views: 11
date: 2026-12-10T00:00:14Z
summarized: 2026-12-11T15:36:49.000Z
---

# Rust, Post-Quantum Cryptography

> [development](../development.md) · 11 views · Dec 9, 2026
> [Watch on YouTube](https://youtu.be/WxkqLrF4KXU)

## Summary

The post-quantum transition has moved from planning to an active Rust ecosystem mobilization that began December 2, 2026, with the NSA, CISA, US government, Mozilla, AWS, Chrome, and Cloudflare all shortening timelines. The Rust response runs in three phases - alert on December 2, ecosystem mobilization on December 3, and ongoing execution backed by the Rust Foundation - and tracks readiness across cargo, rustup, rustls, hyper, reqwest, Quinn, and rcgen. Cargo has defaulted to PQC since 1.89 and rustls since 0.23.48, but ring has no PQC path, Quinn and rcgen still default to it, macOS native TLS and Windows cargo silently strip PQC, and `default-features = false` can disable it. The migration plan updates rustls, purges ring for aws-lc-rs, upgrades OpenSSL backends to 3.5+, and puts cargo-deny or cargo-audit in CI.

## Key Takeaways

- The transition timeline accelerated sharply around December 2, 2026, with NSA guidance calling for immediate PQC migration to protect systems against future quantum threats.
- Cargo 1.89 (August 2025) enables PQC by default except on Windows, which still needs manual configuration; rustup 1.28.0 has PQC but versions 1.28.0-1.29.3 carry a prioritization bug slated for the next release.
- rustls 0.23.48+ defaults to post-quantum key exchange and deprecates ring; hyper, reqwest, and similar stacks inherit PQC through rustls or native-tls features.
- ring has no PQC support planned and must be migrated away from immediately; Quinn and rcgen still default to the legacy ring backend and require explicit aws-lc-rs feature flags.
- Three blind spots silently strip PQC: macOS native TLS uses the deprecated Secure Transport API with zero PQC, Windows cargo has no default PQC, and downstream `default-features = false` disables it unless `prefer-post-quantum` is re-enabled or rustls is upgraded to 0.23.48+.
- The four-step migration is: move every rustls consumer to 0.23.48+, purge ring/Quinn/rcgen in favor of PQC-capable libraries, upgrade ureq and OpenSSL to 3.5+, and wire cargo-deny or cargo-audit into CI.
- Audit commands include filtering `cargo tree` for missing PQC features, hunting direct and indirect ring usage, checking for OpenSSL-sys older than 3.5, and using `strings` plus grep on compiled binaries.
- The Rust Foundation is coordinating with maintainers and offers help through the `#security` channel on the Rust Zulip.

## Topics Covered

`post quantum cryptography` · `rustls pqc defaults` · `ring deprecation` · `aws lc rs migration` · `cargo deny audit` · `openssl 3.5 upgrade` · `macos secure transport gap` · `pqc migration timeline`

## Tags

[post quantum](../tags/post%20quantum.md) · [cryptography](../tags/cryptography.md) · [rust](../tags/rust.md) · [pqc](../tags/pqc.md)

## Related Videos

- [The Post-Quantum Cryptography Mandate for Go](https://youtu.be/xDd_wAX4x0g) — Development · 36 views · Dec 22, 2026 · [Details](xDd_wAX4x0g.md) (shared: `post` · `quantum` · `cryptography`)
- [Rust 1.96 Ecosystem Release](https://youtu.be/cDNqrUa260k) — Development · 63 views · May 30, 2026 · [Details](cDNqrUa260k.md) (shared: `migration` · `cargo` · `macos`)
- [The Post-Quantum Pivot: TLS 1.3 & The Mandatory Shift to P-384](https://youtu.be/0A6-BkcUL6A) — Security · 28 views · Dec 16, 2026 · [Details](0A6-BkcUL6A.md) (shared: `post quantum cryptography` · `post` · `quantum`)
- [Math as the Ultimate Systems Optimization Tool](https://youtu.be/P_ITPKGLbc4) — Development · 64 views · Oct 3, 2026 · [Details](P_ITPKGLbc4.md) (shared: `ring` · `migration`)
- [Rust 1.100.0: The Milestone Release](https://youtu.be/mizmm0BAH2w) — Development · 214 views · Nov 13, 2026 · [Details](mizmm0BAH2w.md) (shared: `cargo` · `upgrade`)

---
*Auto-generated on Dec 11, 2026. Back to [development](../development.md) · [index](../index.md).*
