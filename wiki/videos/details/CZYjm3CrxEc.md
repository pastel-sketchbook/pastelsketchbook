---
type: video
videoId: CZYjm3CrxEc
category: development
tags: [a2a, nats]
views: 12
date: 2026-12-18T00:00:26Z
summarized: 2026-12-18T15:27:42.000Z
---

# Agent-to-Agent Architecture with NATS

> [development](../development.md) · 12 views · Dec 17, 2026
> [Watch on YouTube](https://youtu.be/CZYjm3CrxEc)

## Summary

Autonomous agents talk through a centralized NATS cluster that supplies low-latency messaging with back pressure, TTL-based cleanup at both broker and application level, and deterministic dead-letter handling so no task is silently lost. A canonical topology has agent A producing work, agent B consuming and re-publishing intermediate steps, and agent C finalizing, all on subjects such as `a2a.research.plan.v1`. Four patterns cover the interactions: fire-and-forget over core NATS with short TTL, request-reply with 5-30 second windows, work queues on JetStream pull consumers with queue groups, and orchestrated multi-step workflows with per-step TTLs. Messages carry a four-part envelope - identity (UUIDv7, correlation ID, causation ID), routing (workflow ID, step, from/to), timing (created timestamp, expiresAt, TTLms), and observability (retry count, W3C trace) - and the architecture rests on five rules: JetStream with durable pull consumers, short TTLs, dual TTL enforcement, a standard envelope, and a dedicated DLQ stream.

## Key Takeaways

- A centralized NATS bus gives agent systems three properties: reliable low-latency communication with built-in back pressure, automatic cleanup of stale messages through broker and application TTLs, and clear ownership through deterministic dead-letter handling and orchestrated retries.
- The reference topology is agent A as producer, agent B as both consumer and producer for intermediate steps, and agent C as the final stage, with the NATS cluster owning persistence, consumer groups, and dead-letter subjects.
- Enforce a subject convention such as `a2a.research.plan.v1` so routing stays structured and scalable as agents are added.
- Fire-and-forget fits notifications and events using core NATS with a short message TTL; request-reply fits synchronous handoffs with a 5-30 second TTL in both directions; work queues fit durable processing using JetStream queue groups with pull consumers and combined message TTL plus stream max-age; orchestrated workflows fit multi-step pipelines using JetStream, chained subjects, and per-step TTLs scaled to task complexity.
- Choose core NATS for ephemeral fan-out and maximum throughput where loss on disconnect is tolerable, and JetStream for production A2A work that needs at-least-once delivery, redelivery timeouts, consumer groups, replay, and per-stream retention.
- The envelope separates identity (UUIDv7, correlation ID, causation ID), routing (workflow ID, current step, from/to agent), timing (creation timestamp, absolute `expiresAt`, relative `TTLms`), and observability (`metadata.retryCount`, W3C `metadata.trace`), which keeps workflows traceable across agent boundaries.
- The lifecycle is plan-and-publish with a 30-second clock, execute-consume-validate where agent B checks the TTL and either publishes the next step or increments the retry count, and complete-and-finalize at agent C; expired or retry-exhausted messages route to the DLQ.
- JetStream durable pool consumers let multiple agent instances bind to the same durable name for server-side load balancing, tuned by `ackWait` (time before redelivery), `maxDeliver` (attempts before poison), and `maxAckPending` (in-flight back pressure).
- TTL enforcement is defense in depth: core NATS header-based drop for messages expiring in transit or in buffers, JetStream `maxAge` plus discard-old so the broker prunes stale data, and an application check of `expiresAt` on receipt that aborts processing and routes to the DLQ with reason `ttl_expired`.
- A DLQ should be a separate JetStream stream with long retention and a limits policy; the final worker must publish to the DLQ before issuing a terminal ack on the original message, and the DLQ envelope must preserve the payload plus delivery counts, failure reasons, worker IDs, and raw errors.
- Reprocessing options are manual selective replay (the safe production default), bulk requeue after a systemic fix (fast but risks poison messages), replay with modification for malformed upstream data, and automatic retry through delayed workers only with strict loop prevention.
- Failure handling maps cleanly: agent crashes are recovered by `ackWait` redelivery, slow downstream APIs are absorbed by `maxAckPending` back pressure and longer downstream TTLs, network partitions are survived by durable pull consumers catching up with zero loss, and repeated execution loops exhaust `maxDeliver` into the DLQ.
- The five golden rules are JetStream durable pull consumers for stateful at-least-once isolation, short per-message TTLs, dual broker-and-application TTL enforcement, a standard envelope with correlation ID, workflow ID, and `expiresAt`, and always routing exhausted messages to a dedicated DLQ stream instead of dropping them.

## Topics Covered

`agent to agent messaging` · `nats jetstream` · `a2a envelope` · `dead letter queue` · `ttl enforcement` · `durable pull consumers` · `consumer groups` · `back pressure` · `message replay` · `workflow orchestration` · `w3c tracing` · `poison messages`

## Tags

[a2a](../tags/a2a.md) · [nats](../tags/nats.md)

## Related Videos

- [Production-Ready RabbitMQ in Go](https://youtu.be/CXtHwJQphLI) — Development · 230 views · Mar 19, 2026 · [Details](CXtHwJQphLI.md) (shared: `dead` · `letter` · `message`)
- [Building Production-Grade RabbitMQ in Go](https://youtu.be/IYfTi_HNDl4) — Development · 103 views · Apr 6, 2026 · [Details](IYfTi_HNDl4.md) (shared: `messaging` · `queue` · `message`)
- [Copilot-Backed Code Review Architecture](https://youtu.be/JMk8y25qo2M) — Development · 21 views · Jun 2, 2026 · [Details](JMk8y25qo2M.md) (shared: `pull` · `orchestration` · `w3c`)
- [The Compensating Transaction Pattern](https://youtu.be/xlwu0YwE3_Q) — Development · 63 views · Apr 30, 2026 · [Details](xlwu0YwE3_Q.md) (shared: `workflow orchestration` · `workflow` · `orchestration`)
- [AX: The Distributed Agent Runtime](https://youtu.be/xiTVDbJscik) — Development · 97 views · May 23, 2026 · [Details](xiTVDbJscik.md) (shared: `agent` · `durable` · `orchestration`)

---
*Auto-generated on Dec 18, 2026. Back to [development](../development.md) · [index](../index.md).*
