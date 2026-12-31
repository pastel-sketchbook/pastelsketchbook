---
type: video
videoId: ykfg8IbeMIk
category: security
tags: [idp, oidc, oauth2]
views: 14
date: 2026-11-28T00:00:16Z
summarized: 2026-12-02T07:08:33.000Z
---

# The Architecture of Identity

> [security](../security.md) · 14 views · Nov 27, 2026
> [Watch on YouTube](https://youtu.be/ykfg8IbeMIk)

## Summary

The architecture of identity separates authentication from authorization: clients never see credentials, the authorization server handles passwords, MFA, and passkeys, and OAuth 2.0 delegates resource access while OpenID Connect proves who signed in through signed ID tokens. Authorization Code flow with PKCE protects the handshake via code verifier, challenge, state, and nonce, and the discovery document supplies the authorize, token, and JWKS endpoints. On receipt, the client runs a five-stage validation - structure, header algorithm, JWKS-backed signature, claims, and only then a local session keyed on issuer plus subject.

## Key Takeaways

- ID tokens exist for the client alone and must never be sent to a back-end API as authorization; access tokens target resource servers and refresh tokens belong exclusively to the authorization server.
- PKCE's back-channel exchange hashes the code verifier against the original challenge, proving the client redeeming the code is the one that started the flow and neutralizing code interception.
- JWTs are signed rather than encrypted, so enforce RS256 or ES256, reject the none algorithm and symmetric-confusion attempts, and pick verification keys by kid from a JWKS cached until an unknown kid arrives.
- ES256 produces roughly 64-byte signatures with fast signing versus RS256's roughly 256 bytes and universal legacy support, making it the better default for high-throughput and resource-constrained systems.
- Validation must check issuer byte-for-byte, audience containing your client ID, expiration and issued-at freshness with about 30 seconds of clock skew, and the exact nonce, before mapping iss+sub to a local account and switching to an HTTP-only session cookie.

## Topics Covered

`openid connect authorization code pkce` · `jwt signature verification` · `jwks key rotation` · `id token claim validation` · `issuer subject composite identity` · `rs256 es256 tradeoffs` · `token replay prevention` · `local session cookies`

## Tags

[idp](../tags/idp.md) · [oidc](../tags/oidc.md) · [oauth2](../tags/oauth2.md)

## Related Videos

- [Unified Passwordless Identity](https://youtu.be/LGKBWq8g1u4) — Security · 11 views · Aug 16, 2026 · [Details](LGKBWq8g1u4.md) (shared: `jwt` · `identity`)
- [Obsolete by Design](https://youtu.be/NC5_Yru5k7Q) — Security · 23 views · Nov 5, 2026 · [Details](NC5_Yru5k7Q.md) (shared: `verification` · `local`)
- [The 25519 Cryptographic Family](https://youtu.be/MzdV5hjPdsI) — Security · 100 views · Jun 28, 2026 · [Details](MzdV5hjPdsI.md) (shared: `signature` · `key`)
- [Architecting Ephemeral Access](https://youtu.be/Hwa2vM9c2Xc) — Security · 6 views · Jun 29, 2026 · [Details](Hwa2vM9c2Xc.md) (shared: `token` · `session`)
- [2FA Orchestration in PingFederate](https://youtu.be/HxB-cJIbEgE) — Security · 12 views · Mar 29, 2026 · [Details](HxB-cJIbEgE.md) (shared: `identity`)

---
*Auto-generated on Dec 2, 2026. Back to [security](../security.md) · [index](../index.md).*
