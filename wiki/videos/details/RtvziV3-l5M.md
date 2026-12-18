---
type: video
videoId: RtvziV3-l5M
category: development
tags: [azure foundry, databricks, claude cowork]
views: 1
date: 2026-12-14T00:00:25Z
summarized: 2026-12-14T03:54:57.000Z
---

# Agentic Data Analytics with Claude & Databricks

> [development](../development.md) · 1 views · Dec 13, 2026
> [Watch on YouTube](https://youtu.be/RtvziV3-l5M)

## Summary

Anthropic's verified data plugin turns Claude into a full-stack data analyst that writes dialect-aware SQL, profiles datasets for quality and null rates, produces publication-quality charts and interactive HTML dashboards, and runs a Q&A pass for methodological flaws before sharing. The architecture spans three layers: Microsoft Foundry as the AI control plane for deploying Claude, building agents, tracing through Foundry IQ, and applying Entra ID and RBAC; Claude Opus and Sonnet as the reasoning engine; and Azure Databricks with Unity Catalog as the governed data foundation. MCP servers reached through the Unity Gateway connect the layers, with OAuth app authentication honoring existing Unity Catalog permissions and cloud-to-cloud routing between Anthropic and Databricks. The governing rule is that Claude only sees data the authenticated user is permitted to see.

## Key Takeaways

- The verified data plugin converts a natural-language prompt into a governed workflow: optimized SQL for any dialect, dataset profiling for quality and null rates, publication-quality visualizations, interactive HTML dashboards, and a final methodological Q&A review.
- Layer one is Microsoft Foundry as the unified control plane - Claude model deployments, agent construction, tracing via Foundry IQ, and enterprise controls through Entra ID and RBAC.
- Layer two is the Claude family (Opus and Sonnet) providing complex reasoning, long-context analysis, and structured tool use; layer three is Azure Databricks supplying ingestion, lakehouse analytics, and Unity Catalog permissions.
- Connectivity runs through managed MCP servers routed via the Unity Gateway, with Foundry agents reaching Claude Cowork datasets without bypassing governance.
- Three pillars make it work: OAuth app authentication with specific redirect URLs and scopes that respect Unity Catalog, cloud-to-cloud routing between Anthropic's infrastructure and managed Databricks MCP servers, and the golden rule that Claude only accesses data the authenticated user may see.
- Choose the connector by need: Genie MCP for high-level business questions over a semantic layer with trusted metrics; Databricks SQL MCP for custom queries under user-level Unity Catalog permissions; Sandbox MCP for arbitrary Python or shell in an isolated, no-egress environment; and Functions MCP for registered Python UDFs and proprietary scoring models.
- Three processing paths cover common analytical shapes: Create Viz queries data into Pandas and emits Matplotlib, Seaborn, or Plotly for quick exploration; Sandbox MCP runs arbitrary Python through `system.ai.sandbox` for complex transformations and statistics; Unity Catalog functions expose reusable business logic as invokable tools with the highest governance.
- A single prompt drives a four-step flow - define the goal, generate and execute SQL via SQL MCP, manipulate data in Python, then visualize - so the user never leaves natural language.
- The four-step integration is enablement (activate Databricks Genie and the Unity Gateway, install the verified data plugin in Claude Cowork), authentication (add a custom connector with the MCP server URL and authenticate via OAuth with Databricks credentials), network configuration (allow-list Anthropic's outbound IPs for workspaces with strict IP policy), and governance (promote critical Python logic to Unity Catalog functions and query fully governed ground-truth data).

## Topics Covered

`agentic data analytics` · `claude cowork` · `databricks` · `unity catalog` · `microsoft foundry` · `model context protocol` · `genie mcp` · `sql mcp` · `sandbox mcp` · `unity catalog functions` · `oauth connector auth` · `data governance`

## Tags

[azure foundry](../tags/azure%20foundry.md) · [databricks](../tags/databricks.md) · [claude cowork](../tags/claude%20cowork.md)

## Related Videos

- [Unifying AI, Copilot & Power BI](https://youtu.be/9oSUtndLto4) — Development · 13 views · Jan 10, 2026 · [Details](9oSUtndLto4.md) (shared: `model context protocol` · `model` · `context`)
- [Stitch Agent Skills](https://youtu.be/fv61JXUCbeo) — Development · 310 views · Apr 5, 2026 · [Details](fv61JXUCbeo.md) (shared: `model context protocol` · `model` · `context`)
- [The Open Market of Al Coding](https://youtu.be/T-NdEF6btbg) — Development · 99 views · Apr 5, 2026 · [Details](T-NdEF6btbg.md) (shared: `model context protocol` · `model` · `context`)
- [Parallel Agents in Zed](https://youtu.be/0wth_46Vtmo) — Development · 391 views · Aug 4, 2026 · [Details](0wth_46Vtmo.md) (shared: `model context protocol` · `model` · `context`)
- [The Complete Guide to Building Skills for Claude](https://youtu.be/JeqaHMmSh1s) — Development · 746 views · Feb 27, 2026 · [Details](JeqaHMmSh1s.md) (shared: `model context protocol` · `model` · `context`)

---
*Auto-generated on Dec 14, 2026. Back to [development](../development.md) · [index](../index.md).*
