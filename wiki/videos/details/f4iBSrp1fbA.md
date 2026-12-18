---
type: video
videoId: f4iBSrp1fbA
category: development
tags: [a2a, agents, sdk, protocol]
views: 19
date: 2026-12-16T00:00:29Z
summarized: 2026-12-18T15:27:42.000Z
---

# The Standard Language for Multi-Agent Collaboration

> [development](../development.md) · 19 views · Dec 15, 2026
> [Watch on YouTube](https://youtu.be/f4iBSrp1fbA)

## Summary

A2A v1.0 is the interoperability protocol for multi-agent systems, drawing a clean line against MCP: MCP connects an agent to its tools, data, and utility functions, while A2A connects an agent to external specialized agents so stateful work can be delegated without exposing internal prompts, memory, or proprietary logic. Agents act as black boxes across company boundaries, languages, and deployment environments, relying only on declared capabilities. Discovery starts at `/.well-known/agent-card.json`, an unauthenticated card describing identity, interfaces (JSON-RPC, gRPC, REST and versions), features such as streaming and push notifications, and default modalities; skills are descriptive metadata for routing, never invocation targets. Work runs as a stateful task that moves from submitted to working through interrupted states like input-required and auth-required, ending in completed, failed, canceled, or rejected, with outputs returned as artifacts rather than chat messages. Transport options are JSON-RPC 2.0 over HTTP, REST, gRPC, and SLIM RPC, with Go and Rust SDKs and a CLI.

## Key Takeaways

- The connectivity matrix separates MCP (agent to tools, data access, and utility functions inside one agent's environment) from A2A (agent to external specialized agents, delegating stateful tasks without sharing prompts, memory, or proprietary logic).
- Client and server agents are complete black boxes to each other: they share no internal state, memory, or prompts, and communicate across company boundaries, programming languages, and deployment environments through declared capabilities rather than hard-coded vendor frameworks.
- Discovery begins at the well-known URI `/.well-known/agent-card.json`; the card is deliberately unauthenticated so clients can inspect suitability and capabilities before committing to a secure connection.
- The agent card has four parts: identity (name, description, version), interfaces (endpoints, protocol bindings such as JSON-RPC, gRPC, REST, and protocol versions), features (streaming, push notifications, extended card schemas), and modalities (default input and output MIME types such as `text/plain` and `application/json`).
- Skills are purely descriptive metadata for human or algorithmic routing - there is no A2A operation that invokes a skill by identifier; the client reads the skills array (names, descriptions, tags) and sends a standard message so the remote agent decides how to handle it.
- Individual skills can declare their own input/output MIME types or security requirements, overriding the agent card defaults.
- A task provides a stateful, auditable lifecycle for asynchronous execution, contrasting with a stateless message used for immediate conversational exchange; tasks track message history, current status, and produced artifacts.
- A completed task cannot be restarted; refinements create a new task that typically shares the previous context ID.
- Tasks start in `submitted`, move to `working`, may pause at `input-required` or `auth-required`, and end in one of four terminal states: `completed`, `failed`, `canceled`, or `rejected`.
- Messages carry dialogue - instructions, questions, intermediate status, requests for input - while artifacts carry authoritative deliverables such as documents, images, code, and structured JSON; protocol mandate requires task outputs to be artifacts, never stuffed into conversation.
- Both messages and artifacts are built from four modular part types - `text`, `raw` inline binary, `url` references, and `data` structured JSON - which keeps the protocol modality agnostic.
- Streaming uses server-sent events: the first update has `append=false` to establish the artifact, later updates set `append=true` to add parts to the same artifact ID, and the final chunk sets both `append=true` and `lastChunk=true`; the remote agent card must declare streaming support.
- The worked example has a LangGraph agent discover a traffic-aware route optimizer skill exposed by a Go SDK agent, spawn a task in `submitted`, pause on an input-required question about tolls, and finish by streaming a JSON map artifact.
- Four transports cover different infrastructures: JSON-RPC 2.0 over HTTP/HTTPS as the primary standard, HTTP with JSON/REST as a stateless wire-compatible alternative, gRPC with Protobuf for low-latency backends, and SLIM RPC for constrained or specialized agent environments.
- The Go SDK offers high-level `A2A server` and `A2A client` APIs, pluggable transports, authentication middleware, and messaging backends, plus an A2A CLI for discovery, messaging, task inspection, and wrapping local shell scripts as A2A agents.
- The Rust workspace splits into `a2a-server`/`a2a-client` on Axum with REST and JSON-RPC bindings, `a2a-grpc`/`a2a-pb` on tonic for Protobuf and gRPC, and `a2a-slimrpc` for SLIM bindings including the Go CLI transport plugin.
- The protocol was announced in April 2025, integrated across Google Cloud ADK, Microsoft Foundry, AWS Bedrock AgentCore, and Salesforce Agentforce, and is an Apache 2.0 open standard governed as a growth-stage project in the Agentic AI Foundation under the Linux Foundation.

## Topics Covered

`a2a protocol` · `agent card discovery` · `mcp vs a2a` · `task lifecycle` · `artifacts and messages` · `streaming server-sent events` · `json-rpc grpc rest transports` · `go sdk` · `rust workspace` · `agent interoperability` · `agentic ai foundation`

## Tags

[a2a](../tags/a2a.md) · [agents](../tags/agents.md) · [sdk](../tags/sdk.md) · [protocol](../tags/protocol.md)

## Related Videos

- [The GitHub Copilot SDK Blueprint](https://youtu.be/Jf1VkCXsmwU) — Development · 149 views · May 28, 2026 · [Details](Jf1VkCXsmwU.md) (shared: `agent` · `lifecycle` · `json-rpc`)
- [The Microservices Communication Playbook](https://youtu.be/L9ypC5863yA) — Development · 132 views · Apr 24, 2026 · [Details](L9ypC5863yA.md) (shared: `streaming` · `grpc` · `rest`)
- [Architecture Blueprint: tn-svs](https://youtu.be/o3ba6XdMQA0) — Development · 10 views · Jun 23, 2026 · [Details](o3ba6XdMQA0.md) (shared: `sse` · `streaming` · `grpc`)
- [AX: The Distributed Agent Runtime](https://youtu.be/xiTVDbJscik) — Development · 97 views · May 23, 2026 · [Details](xiTVDbJscik.md) (shared: `agent` · `streaming` · `grpc`)
- [TanStack Al Composes the Modern Audio Stack](https://youtu.be/xvqZFPf5X60) — Development · 68 views · Apr 25, 2026 · [Details](xvqZFPf5X60.md) (shared: `sse` · `server-sent` · `events`)

---
*Auto-generated on Dec 18, 2026. Back to [development](../development.md) · [index](../index.md).*
