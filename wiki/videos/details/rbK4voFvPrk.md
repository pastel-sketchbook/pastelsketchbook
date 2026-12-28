---
type: video
videoId: rbK4voFvPrk
category: kubernetes
tags: [load balancing, kemp]
views: 1
date: 2026-12-28T00:00:38Z
summarized: 2026-12-28T00:13:00.000Z
---

# Enterprise Application Delivery and Load Balancing

> [kubernetes](../kubernetes.md) · 1 views · Dec 27, 2026
> [Watch on YouTube](https://youtu.be/rbK4voFvPrk)

## Summary

A comprehensive guide to enterprise application delivery controllers (ADCs), contrasting cloud-native load balancers (**AWS ELB**, **Google Cloud LB**, **Azure Front Door**), software proxies (**HAProxy**, **NGINX Plus**, **Envoy**), and hybrid ADCs (**F5 BIG-IP**, **Citrix NetScaler**, **Kemp LoadMaster**). It zooms into Kemp LoadMaster's Virtual Service and SubVS architecture, **Edge Security Pack (ESP)** pre-authentication with **Microsoft Entra ID** via **SAML 2.0**, **OIDC/OAuth 2.0**, **LDAPS**, and **Kerberos Constrained Delegation**, and **PCRE** content-switching regex rules over headers, paths, source IPs, and bodies. Finally, it provides a four-phase zero-downtime migration playbook from **Citrix NetScaler** to Kemp LoadMaster ahead of NetScaler's April 15, 2026 perpetual licensing sunset.

## Key Takeaways

- Modern load balancing spans three tiers: cloud-native managed services (AWS ELB, Google Cloud LB, Azure Front Door), hybrid L4–L7 ADCs (F5 BIG-IP, NetScaler, Kemp LoadMaster), and Kubernetes-friendly software proxies (HAProxy, NGINX Plus, Envoy).
- LoadMaster pairs a parent Virtual Service (VIP + SSL/TLS termination/re-encryption) with logical Sub Virtual Services (SubVS) for backends like Exchange OWA/ECP/AutoDiscover, distributing traffic via weighted round-robin, least-connection, or weighted response-time scheduling.
- Edge Security Pack (ESP) offloads pre-authentication and SSO—supporting SAML 2.0 (Entra ID), OIDC/OAuth 2.0, LDAP/LDAPS, and Kerberos Constrained Delegation—through a three-phase setup across Entra ID metadata/certificates, LoadMaster SSO domains, and virtual service ESP policies.
- Content rules invoke PCRE regex (prefixed with `/`) across host headers, URL paths, source IPs, cookies, and up to 50 KB of body payload, enabling anchored multi-path matching, subdomain scoping, client IP filtering, and back-reference URL rewrites.
- Migrating from NetScaler—driven by its April 15, 2026 perpetual/file-based licensing sunset—maps concepts nearly 1:1 (vServer→VS, service group→SubVS, members→real servers, monitors→health checks, CS policies→content rules, AAA vServer→ESP) using a four-phase discovery, parallel build, testing, and DNS/IP cutover plan.

## Topics Covered

`enterprise application delivery` · `kemp loadmaster architecture` · `edge security pack esp` · `entra id saml preauthentication` · `pcre content switching rules` · `netscaler to kemp migration` · `l4 l7 load balancing`

## Tags

[load balancing](../tags/load balancing.md) · [kemp](../tags/kemp.md)

## Related Videos

- [Modern Hybrid Identity ](https://youtu.be/nJ10P-fRqZQ) — Kubernetes · 8 views · Mar 17, 2026 · [Details](nJ10P-fRqZQ.md) (shared: `entra` · `saml` · `migration`)
- [Architecting the edge for HTTP/3 and QUIC](https://youtu.be/7Dchx829X_M) — Kubernetes · 93 views · Apr 4, 2026 · [Details](7Dchx829X_M.md) (shared: `architecture` · `edge` · `migration`)
- [Securely Exposing AKS Applications](https://youtu.be/A7eoKD5m6Ek) — Kubernetes · 11 views · Jan 8, 2026 · [Details](A7eoKD5m6Ek.md) (shared: `application` · `security`)
- [Bridging the Mainframe to the Cloud](https://youtu.be/7iWL5-0C66s) — Kubernetes · 27 views · Apr 4, 2026 · [Details](7iWL5-0C66s.md) (shared: `enterprise` · `migration`)
- [Kubernetes Services & Istio](https://youtu.be/OnwiaDRj1-k) — Kubernetes · 31 views · Jan 12, 2026 · [Details](OnwiaDRj1-k.md) (shared: `load` · `balancing`)

---
*Auto-generated on Dec 27, 2026. Back to [kubernetes](../kubernetes.md) · [index](../index.md).*
