---
type: video
videoId: oy3TyFA7Rzk
category: kubernetes
tags: [terraform, helm, curiosity]
views: 20
date: 2026-11-22T00:00:21Z
summarized: 2026-11-23T08:45:00.000Z
---

# The Zero Cost Kubernetes Playbook

> [kubernetes](../kubernetes.md) · 20 views · Nov 22, 2026
> [Watch on YouTube](https://youtu.be/oy3TyFA7Rzk)

## Summary

This session is a 2026 strategic guide to mastering Kubernetes, Terraform, and Helm with zero cloud spend. It maps three paths (permanent infrastructure, zero-friction labs, infinite local control), compares free-tier providers and their credit-card gates, details Oracle Always Free's 4 OCPU / 24 GB ARM tier and GCP/Civo credit mechanics, then walks the local Kind + Terraform + Helm stack, the three-phase ascension track, and the build-local → test-in-browser → host-on-free-cloud workflow.

## Key Takeaways

- Pick the path for the need: permanent infrastructure (multi-node, public IPs, identity verification) for long-lived clusters; zero-friction labs (5-minute spin-ups, guided scenarios, time-limited) for ephemeral testing; infinite control (Kind on your laptop) for unlimited Terraform/Helm practice at only local-compute cost.
- Clear the identity barrier knowingly: Civo, Play with Kubernetes, and Killer Coda need no credit card (GitHub/Docker logins, student exceptions); Oracle Always Free, Google Cloud, Civo, and IBM Cloud require one strictly as bot protection even on free tiers.
- Exploit Oracle Always Free: up to 4 OCPUs and 24 GB RAM on ARM — enough to self-manage K3s or OKE with free load balancers and storage — but always set billing alerts and stay strictly within Always Free shapes to avoid auto-charges.
- Stretch credits and permanent freebies: GCP's $300/90-day trial plus one permanently free zonal or autopilot control plane (~$74/month saved) with an E2-micro worker; Civo's $250 credit and free control plane with K3s clusters in under 90 seconds; IBM's 30-day single-node light plan for short tests.
- Build the infinite local sandbox in three steps: Kind or Minikube for the base cluster (5-10 minutes), Terraform's Kubernetes provider for namespaces/RBAC/deployments, then Terraform's Helm provider with the `helm_release` resource for complex applications.
- Follow the three-phase ascension track: (1) pure Helm mastery — install Nginx/Prometheus, author custom charts, practice values overrides, upgrades, rollbacks; (2) Terraform × Kubernetes — namespaces, config maps, services, and RBAC as code (HashiCorp's official tutorial as the primary reference); (3) Terraform × Helm — deploy charts through `helm_release` while keeping state tracked and passing values dynamically between variables and charts.
- Run the zero-overhead workflow: build locally with Kind/Terraform/Helm (no latency, no network), test ephemeral multi-node scenarios in browser labs like kublebs.com in five-minute bursts, then host the perfected code on a permanent Oracle Always Free 4-OCPU ARM cluster — Kubernetes mastery without unpredictable cloud bills.

## Topics Covered

`three zero-cost paths` · `free-tier identity barriers` · `oracle always free arm tier` · `gcp and civo credits` · `kind local cluster` · `terraform kubernetes provider` · `terraform helm_release` · `build-test-host workflow`

## Tags

[terraform](../tags/terraform.md) · [helm](../tags/helm.md) · [curiosity](../tags/curiosity.md)

## Related Videos

- [The Complete Local Azure Environment](https://youtu.be/u_ooo1WDAc8) — Kubernetes · 24 views · May 16, 2026 · [Details](u_ooo1WDAc8.md) (shared: `arm` · `local` · `terraform`)
- [Amp Orbs: The Architectural Blueprint](https://youtu.be/wvErp3B-75E) — Kubernetes · 73 views · Nov 7, 2026 · [Details](wvErp3B-75E.md) (shared: `tier` · `local` · `provider`)
- [Architecting AKS Node Auto-Provisioning](https://youtu.be/3hSdKvqPcSE) — Kubernetes · 100 views · Feb 25, 2026 · [Details](3hSdKvqPcSE.md) (shared: `cluster` · `terraform`)
- [Zero Trust in Kubernetes](https://youtu.be/4b-H6ZaoNUE) — Kubernetes · 53 views · Jan 17, 2026 · [Details](4b-H6ZaoNUE.md) (shared: `identity` · `kubernetes`)
- [Modern Hybrid Identity ](https://youtu.be/nJ10P-fRqZQ) — Kubernetes · 8 views · Mar 17, 2026 · [Details](nJ10P-fRqZQ.md) (shared: `identity` · `terraform`)

---
*Auto-generated on Nov 23, 2026. Back to [kubernetes](../kubernetes.md) · [index](../index.md).*
