---
type: video
videoId: 1rE1YjZjoFQ
category: kubernetes
tags: [helm, kubernetes, ci/cd]
views: 17
date: 2026-12-07T00:00:11Z
summarized: 2026-12-08T12:26:54.000Z
---

# Designing and Deploying Helm Charts

> [kubernetes](../kubernetes.md) · 17 views · Dec 6, 2026
> [Watch on YouTube](https://youtu.be/1rE1YjZjoFQ)

## Summary

Helm packages interdependent Kubernetes manifests into one versioned chart, renders environment-specific values locally through a client-side engine, and stores release history as Secrets, eliminating the old Tiller server. A chart standardizes Chart.yaml metadata, default values.yaml, untemplated CRDs, dependency subcharts, and Go-templated manifests plus reusable helpers. Values resolve through a funnel from chart defaults to parent overrides, `-f` files, and finally `--set`, with optional JSON-schema validation, while rendering exposes `.Values`, `.Release`, `.Chart`, and `.Capabilities`. Helm 4 replaces the three-way client merge with server-side apply and field ownership, adds watcher-based readiness and `--atomic` rollback, and makes hook ordering, cleanup policies, and values hygiene the difference between predictable and fragile releases.

## Key Takeaways

- Helm 3 and later run entirely client-side with no in-cluster server; release metadata lives as Secrets in the target namespace and operations use standard Kubernetes client libraries.
- Chart.yaml needs `apiVersion: v2`, a SemVer 2.0 chart `version` that becomes immutable once published, a quoted `appVersion`, and an explicit application or library type.
- Values precedence runs chart defaults, then parent-chart overrides, then `-f` environment files, then `--set`, and `values.schema.json` can reject malformed input before rendering.
- Named templates in `_helpers.tpl` should be prefixed with the chart name to avoid collisions and use whitespace chomping to keep generated YAML clean.
- Helm 4 defaults new installs to server-side apply with field ownership, detecting conflicts instead of silently overwriting external controllers, and `--force-conflicts` handles intentional takeovers.
- `--dry-run=client` renders offline for CI, `--dry-run=server` enables API validation and live lookups, and `--hide-secret` must be appended in shared environments because secrets print by default.
- Hooks run at pre-install/pre-upgrade and post-install/post-upgrade, ordered by weight, then kind, then name; combine `before-hook-creation` with `hook-succeeded` cleanup and use `restartPolicy: Never`.
- Safe charts keep values flat, lowerCamelCase, and quoted; never hardcode namespaces or store raw secrets, keep CRDs exclusively in `crds/`, and avoid floating `latest` tags with static selectors.

## Topics Covered

`helm chart structure` · `go template rendering` · `values precedence hierarchy` · `helm dependency management` · `server side apply` · `helm hooks and weights` · `dry run validation` · `kubernetes release safety`

## Tags

[helm](../tags/helm.md) · [kubernetes](../tags/kubernetes.md) · [ci-cd](../tags/ci-cd.md)

## Related Videos

- [The 100+ Service Problem](https://youtu.be/_sxPf3tHq3s) — Kubernetes · 27 views · Jan 16, 2026 · [Details](_sxPf3tHq3s.md) (shared: `helm` · `chart` · `kubernetes`)
- [Bridging Helm and CUE for Deterministic Value Composition](https://youtu.be/7eoxSgjwYlM) — Kubernetes · 28 views · Feb 19, 2026 · [Details](7eoxSgjwYlM.md) (shared: `helm` · `management`)
- [K8s Services  AKS & Istio](https://youtu.be/C5HqbzLRYZ0) — Kubernetes · 107 views · Jan 10, 2026 · [Details](C5HqbzLRYZ0.md) (shared: `management` · `kubernetes`)
- [Kubernetes Auto-Scaling Strategies](https://youtu.be/y3WwL48DLYw) — Kubernetes · 30 views · Feb 23, 2026 · [Details](y3WwL48DLYw.md) (shared: `management` · `kubernetes`)
- [CUE: Navigating the Core Features](https://youtu.be/LUOX5xkSyi0) — Kubernetes · 31 views · Mar 16, 2026 · [Details](LUOX5xkSyi0.md) (shared: `management` · `validation`)

---
*Auto-generated on Dec 8, 2026. Back to [kubernetes](../kubernetes.md) · [index](../index.md).*
