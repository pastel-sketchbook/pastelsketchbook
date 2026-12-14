---
type: video
videoId: yAc0B3OQHuA
category: kubernetes
tags: [k8s, openshell, agents]
views: 27
date: 2026-12-13T00:00:23Z
summarized: 2026-12-14T03:54:57.000Z
---

# OpenShell on Kubernetes: The Platform Engineer's Guide

> [kubernetes](../kubernetes.md) · 27 views · Dec 12, 2026
> [Watch on YouTube](https://youtu.be/yAc0B3OQHuA)

## Summary

OpenShell, a CNCF sandbox project initiated by NVIDIA, gives platform engineers a way to run untrusted AI agents inside Kubernetes with per-request, per-binary policy. Instead of replacing the scheduler, it builds on the SIG Apps agent-sandbox backend so each agent becomes ordinary Kubernetes objects - pods, services, PVCs, secrets, and network policies - behind a trusted supervisor. Enforcement rests on four pillars: Landlock filesystem limits with read-only `/usr` and a writable `/sandbox`, a non-root process with zero capabilities and seccomp, default-deny Layer 7 egress keyed on binaries, hosts, ports, and methods, and credential placeholders swapped for real keys only at provider-approved destinations. A gateway over mTLS owns sandbox creation so clients never touch the Kubernetes API directly, while Kyverno supplies the cluster-level admission guardrails that RBAC cannot.

## Key Takeaways

- AI agents are not ordinary API clients: they run shell commands, install packages, ingest scraped internet text, and hold live credentials, so they must be treated as untrusted code with broad environmental access rather than sandboxed like conventional services.
- OpenShell is a CNCF sandbox project initiated by NVIDIA that runs in-cluster on the SIG Apps agent-sandbox backend, representing each agent as standard pods, services, PVCs, secrets, and network policies so existing RBAC and kubectl workflows keep working.
- The filesystem pillar uses Landlock to keep paths such as `/usr` read-only and confine writes to designated areas like `/sandbox`; the process pillar drops the agent to non-root with zero capabilities and a default seccomp profile.
- The network pillar enforces default-deny egress with Layer 7 rules filtered by binary, host, port, and HTTP method, so an agent can be allowed to read from an API while being blocked from writing to it.
- The credentials pillar exposes only placeholders to the agent; the supervisor substitutes real API keys at provider-approved endpoints, keeping secrets out of the workload's environment.
- The OpenShell Gateway sits between clients and the Kubernetes API over mTLS and fully owns sandbox creation; the running agent pod has zero independent network access, so all egress passes through the supervisor for L7 checks before reaching upstreams such as the GitHub API.
- The lifecycle runs gateway request (resolve image, policy, resources, record sandbox), default-deny network policies created before the sandbox object exists, workload suspended with pod and PVC held behind a scheduling gate, admission verification of non-root UID, seccomp, and no added capabilities, then supervisor unlock that applies filesystem and DNS controls and lifts the gate.
- Policy updates load a new version and wait for sandbox confirmation with zero pod restarts, which makes tightening an agent's permissions a routine operation instead of a redeploy.
- RBAC only governs who may create a sandbox - for example restricting creation to the Gateway service account - and cannot control what happens inside it: image hygiene, resource caps, raw API keys injected via env, or added OpenShell role permissions all need admission policy.
- Kyverno closes that gap with policies that neutralize privileged containers, block wildcard RBAC, verify the OpenShell network boundary, require immutable SHA-256 image digests, and enforce resource and credential bounds under a `sandbox-pod-security` style policy set.
- OpenShell and agent-substrate represent two CNCF sandbox approaches: OpenShell answers what an agent may do with strict per-request policy and full Kubernetes-native visibility, while agent-substrate answers how to run thousands of mostly idle agents densely using shared worker pods, a custom worker-pool CRD, internal PostgreSQL state, and gVisor or hypervisor snapshots for sub-second resume.
- The convergence path is RFC 0012 making isolation a pluggable backend in OpenShell with proposal 3362 adding agent-substrate as that backend, so enterprises can combine OpenShell's L7 policy, credential swapping, and audit controls with agent-substrate's density and memory-saving suspend/resume.
- The full stack - gateway, agent sandbox, supervisor, and Kyverno policies - can be exercised locally on a kind cluster from the project repository.

## Topics Covered

`openshell` · `ai agent sandboxing` · `kubernetes security` · `landlock filesystem` · `seccomp capabilities` · `l7 egress policy` · `credential swapping` · `kyverno admission control` · `sig apps agent sandbox` · `agent substrate` · `gvisor isolation` · `zero trust platform engineering`

## Tags

[k8s](../tags/k8s.md) · [openshell](../tags/openshell.md) · [agents](../tags/agents.md)

## Related Videos

- [Securing AI Agents in Kubernetes](https://youtu.be/3ToD8QxIQaI) — Kubernetes · 14 views · Dec 2, 2026 · [Details](3ToD8QxIQaI.md) (shared: `agent` · `kubernetes` · `security`)
- [Zero Trust in Kubernetes](https://youtu.be/4b-H6ZaoNUE) — Kubernetes · 52 views · Jan 17, 2026 · [Details](4b-H6ZaoNUE.md) (shared: `kubernetes` · `security` · `policy`)
- [Securing Service-to-Service Communication in Kubernetes](https://youtu.be/A4-foXsdQiA) — Kubernetes · 24 views · Jan 14, 2026 · [Details](A4-foXsdQiA.md) (shared: `kubernetes security` · `kubernetes` · `security`)
- [The Kubernetes Agent Operating System](https://youtu.be/wZUGqLOEEuA) — Kubernetes · 85 views · Sep 8, 2026 · [Details](wZUGqLOEEuA.md) (shared: `agent` · `sandbox` · `substrate`)
- [The Golden Path](https://youtu.be/ORjARjbukhY) — Kubernetes · 25 views · Feb 21, 2026 · [Details](ORjARjbukhY.md) (shared: `kubernetes` · `security` · `platform`)

---
*Auto-generated on Dec 14, 2026. Back to [kubernetes](../kubernetes.md) · [index](../index.md).*
