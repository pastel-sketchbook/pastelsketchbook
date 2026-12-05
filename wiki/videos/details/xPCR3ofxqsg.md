---
type: video
videoId: xPCR3ofxqsg
category: kubernetes
tags: [k8s, partition, statefulsets]
views: 9
date: 2026-11-27T00:00:07Z
summarized: 2026-12-02T07:08:33.000Z
---

# Mastering StatefulSet Updates

> [kubernetes](../kubernetes.md) · 9 views · Nov 26, 2026
> [Watch on YouTube](https://youtu.be/xPCR3ofxqsg)

## Summary

StatefulSets trade Deployment-style parallel updates for stable identity and strictly ordered rollouts: the reverse-ordinal cascade upgrades pods from n-1 down to 0 so followers rejoin before the leader, and every pod reattaches to its own persistent volume claim. The partition field turns updates into progressive promotion - pods with ordinals at or above the partition take the new template while lower ordinals stay pinned and even recreate on the old revision. maxUnavailable and the OnDelete strategy cover the remaining spectrum, from accelerated parallel updates on fault-tolerant clusters to fully manual, operator-driven database upgrades.

## Key Takeaways

- Updates proceed in reverse ordinal order so higher-numbered followers are running and ready before downstream locks release, preserving quorum and each pod's stable identity and volume attachment.
- partition=n updates only pods with ordinal >= n, deleting a pod below the partition recreates it on the previous revision, and raising the partition above the highest ordinal stages template changes with zero rollout because kubectl has no rollout pause for StatefulSets.
- A canary sets the partition to the highest ordinal, verifies health and data consistency, then lowers it stepwise to zero; scaling up during a partition starts new pods on the new template while scale-down still deletes the highest ordinals first.
- maxUnavailable greater than one, combined with Parallel pod management, accelerates updates for tolerant systems such as Kafka and Redis, while OnDelete disables automation entirely for manual failovers, replication-lag checks, and schema migrations.
- StatefulSets know nothing about leader election, replication lag, or migrations, so production databases pair them with operators, choosing OrderedReady rolling updates, partition canaries, maxUnavailable, or OnDelete according to consistency requirements.

## Topics Covered

`statefulset partition rollouts` · `reverse ordinal cascade` · `persistent volume claim reattachment` · `canary promotion stateful workloads` · `maxunavailable parallel updates` · `ondelete update strategy` · `quorum safe upgrades` · `kubernetes operators`

## Tags

[k8s](../tags/k8s.md) · [partition](../tags/partition.md) · [statefulsets](../tags/statefulsets.md)

## Related Videos

- [From Stateful to Secure](https://youtu.be/0U-SUJCmKAU) — Kubernetes · 49 views · Jan 16, 2026 · [Details](0U-SUJCmKAU.md) (shared: `persistent` · `stateful` · `workloads`)
- [Mastering Hybrid CDC Architectures](https://youtu.be/KdLQEv3Tiiw) — Kubernetes · 28 views · Apr 7, 2026 · [Details](KdLQEv3Tiiw.md) (shared: `persistent` · `stateful` · `workloads`)
- [Architecting Kubernetes Operators](https://youtu.be/hvkvH7i8NLc) — Kubernetes · 21 views · May 31, 2026 · [Details](hvkvH7i8NLc.md) (shared: `stateful` · `kubernetes operators` · `kubernetes`)
- [Kubernetes Version Upgrade Strategy](https://youtu.be/ftODZr2_V5Q) — Kubernetes · 33 views · Dec 26, 2025 · [Details](ftODZr2_V5Q.md) (shared: `strategy` · `upgrades` · `kubernetes`)
- [Upgrading MKE with NFS Stateful Workloads](https://youtu.be/WeVWqluXtlA) — Kubernetes · 24 views · Aug 30, 2026 · [Details](WeVWqluXtlA.md) (shared: `stateful` · `workloads` · `quorum`)

---
*Auto-generated on Dec 2, 2026. Back to [kubernetes](../kubernetes.md) · [index](../index.md).*
