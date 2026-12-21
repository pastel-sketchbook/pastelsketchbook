---
type: video
videoId: GRzdDdWXRGY
category: kubernetes
tags: [idp, jvm]
views: 10
date: 2026-12-19T00:00:17Z
summarized: 2026-12-21T17:39:12.000Z
---

# The Modern JVM Architectural Playbook

> [kubernetes](../kubernetes.md) · 10 views · Dec 18, 2026
> [Watch on YouTube](https://youtu.be/GRzdDdWXRGY)

## Summary

Running modern Java workloads on Kubernetes requires aligning container sizing, native memory headroom, and garbage collection strategy rather than micro-tuning legacy flags. Stop-the-world pauses hurt latency, but allocation stalls - where mutator threads allocate faster than concurrent GC reclaims space - freeze the application just as hard. Generational ZGC (introduced in JDK 21 and the sole default mode in JDK 24+) uses colored 64-bit pointers and read barriers for sub-millisecond pauses with better CPU efficiency than Shenandoah's Brooks forwarding pointers, shifting human tuning from `NewRatio`/`SurvivorRatio` to macro heap sizing (`-Xms`, `-Xmx`, `-XX:SoftMaxHeapSize`). In containers, roughly 30% of memory goes to non-heap structures (metaspace, code cache, direct buffers, thread stacks), so heap should be capped at 70-75% of cgroup limits via `-XX:MaxRAMPercentage` alongside `-Xss512k` and a strict one-pod-per-WAR architecture.

## Key Takeaways

- Stop-the-world compaction pauses of hundreds of milliseconds degrade latency-sensitive services, while allocation stalls happen when object allocation outpaces concurrent GC reclamation and freeze all application threads until heap space is freed.
- ZGC matured from experimental in JDK 11 to production-ready in JDK 17 and generational in JDK 21; by JDK 24+, generational mode is the default and the `-XX:+ZGenerational` flag is retired.
- ZGC embeds lifecycle metadata (`Marked0`, `Marked1`, `Remapped`) directly in 64-bit colored pointers checked by load/read barriers, avoiding the extra object-indirection cost of Shenandoah's Brooks forwarding pointers.
- Collector trade-offs: G1 GC offers the highest CPU efficiency and lowest memory overhead with tens-of-milliseconds pauses; ZGC delivers sub-millisecond pauses with moderate memory and higher CPU cost; Shenandoah targets single-digit millisecond pauses with the highest memory overhead.
- Modern GC philosophy replaces micro-tuning (`NewRatio`, `SurvivorRatio`, `MaxTenuringThreshold`) with five macro ZGC pillars: lock `-Xms` equal to `-Xmx`, set `-XX:SoftMaxHeapSize` below max for burst headroom (e.g. 48 GB target / 64 GB max), grow heap first when allocation stalls appear, enable `-XX:+UseNUMA` and `-XX:+UseLargePages` on two-socket EPYC/Xeon servers, and tune `-XX:ConcGCThreads` on 96-128 core hosts.
- Never allocate 100% of a pod's memory limit to `-Xmx` (e.g. 4 GB heap in a 4 GB pod): thread stacks, direct buffers, metaspace, code cache, and OS overhead take ~30% and trigger `OOMKilled`; size relative to cgroups with `-XX:MaxRAMPercentage=70` (or `75` on baseline G1 pods).
- App servers like Tomcat and TomEE default to 1 MB native stack per thread (500 threads = 500 MB off-heap); setting `-Xss512k` immediately halves stack native memory to 250 MB.
- Replace legacy multi-WAR shared application servers with a strict one-pod-per-WAR Kubernetes pattern so memory leaks cannot cascade across services, Horizontal Pod Autoscaling scales each workload independently, and GC sees uniform object lifecycles.
- Pod-size GC guide: keep G1 GC under 8 GB (e.g. 4 GB pod / ~2.8 GB heap) and as the default for 8-16 GB enterprise services unless strict P99 SLAs justify benchmarking ZGC; use generational ZGC at 16-32 GB+ for large caches, search engines, trading platforms, and large session stores.
- Always enable `-Xlog:gc*:stdout:time,level,tags` and triage along three paths: allocation stalls -> raise pod limit and heap; high CPU with sub-millisecond pauses -> expected ZGC behavior (tune `ConcGCThreads` or fall back to G1 if CPU-starved); `OOMKilled` with a non-full heap -> native memory leak (lower `MaxRAMPercentage`, set `-Xss512k`, audit direct buffers).
- Drop-in templates: under-8 GB Spring Boot/Tomcat CRUD services use G1 with `-XX:MaxRAMPercentage=75`, `-XX:InitialRAMPercentage=75`, `-Xss512k`, and `-XX:+ParallelRefProcEnabled`; 16 GB+ low-latency services use generational ZGC (`-XX:+UseZGC` plus `-XX:+ZGenerational` on JDK 21, omitted on JDK 24+) with `-Xms32g -Xmx32g -XX:SoftMaxHeapSize=28g`.

## Topics Covered

`jvm on kubernetes` · `generational zgc` · `g1 vs zgc vs shenandoah` · `colored pointers` · `allocation stalls` · `container memory sizing` · `max ram percentage` · `native thread stack xss512k` · `one pod per war` · `gc logging diagnostics`

## Tags

[idp](../tags/idp.md) · [jvm](../tags/jvm.md)

## Related Videos

- [kube-log-viewer](https://youtu.be/aiYBPCkvhes) — Kubernetes · 26 views · Mar 5, 2026 · [Details](aiYBPCkvhes.md) (shared: `kubernetes` · `pod` · `logging`)
- [Orchestrating Kubernetes Resilience](https://youtu.be/ZECKRFPN8BA) — Kubernetes · 31 views · Aug 25, 2026 · [Details](ZECKRFPN8BA.md) (shared: `kubernetes` · `max` · `pod`)
- [Kubernetes Cluster Architecture](https://youtu.be/rJTUB-u8U2Y) — Kubernetes · 13 views · Jan 9, 2026 · [Details](rJTUB-u8U2Y.md) (shared: `kubernetes` · `pod`)
- [Kubernetes Auto-Scaling Strategies](https://youtu.be/y3WwL48DLYw) — Kubernetes · 30 views · Feb 23, 2026 · [Details](y3WwL48DLYw.md) (shared: `kubernetes` · `pod`)
- [Architecting AKS Networking - Trade-offs](https://youtu.be/F09-7mNt3F4) — Kubernetes · 17 views · Mar 12, 2026 · [Details](F09-7mNt3F4.md) (shared: `kubernetes` · `sizing`)

---
*Auto-generated on Dec 21, 2026. Back to [kubernetes](../kubernetes.md) · [index](../index.md).*
