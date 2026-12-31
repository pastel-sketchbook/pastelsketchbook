---
type: video
videoId: vZdx5dhAbBU
category: kubernetes
tags: [idp, terraform, aws]
views: 11
date: 2026-12-21T00:00:14Z
summarized: 2026-12-21T17:39:12.000Z
---

# The Fully Automated Kubernetes Edge

> [kubernetes](../kubernetes.md) · 11 views · Dec 20, 2026
> [Watch on YouTube](https://youtu.be/vZdx5dhAbBU)

## Summary

Closing the last-mile infrastructure-as-code gap at the Kubernetes edge means eliminating manual Route 53 updates by combining ExternalDNS, IRSA, cert-manager, and Terraform into a single declarative pipeline. Managing Kubernetes-created ALBs in Terraform creates state-sync friction when load balancers are recreated; moving DNS management into the cluster lets a single annotated Ingress trigger both the AWS Load Balancer Controller and ExternalDNS. Instead of static AWS access keys in pods, IRSA federates EKS OIDC tokens with an IAM role scoped strictly to authorized hosted zone ARNs. Putting the EKS cluster, OIDC provider, IRSA roles, and Helm releases inside one Terraform state - plus a dedicated IRSA role for cert-manager DNS-01 validation - turns a Git commit into zero-touch compute, ALB routing, Route 53 records, and wildcard Let's Encrypt TLS certificates.

## Key Takeaways

- Automating the cluster with Terraform while leaving Route 53 records to console clicks breaks IaC guarantees, introduces configuration drift across dev/staging/prod, and erases auditability for who created each DNS record.
- DNS management progresses across three tiers: console updates fail state sync with high risk; Terraform with an ALB data source breaks DNS whenever an ALB is recreated; Kubernetes-native ExternalDNS delivers declarative, immediate sync with low risk.
- A single declarative Ingress resource with AWS ALB Controller and ExternalDNS annotations provisions the Application Load Balancer, routing rules, and Route 53 DNS records from one manifest with zero manual intervention.
- IRSA (IAM Roles for Service Accounts) replaces risky static AWS keys inside pods: the EKS OIDC issuer URL is registered in AWS IAM, and pods exchange ServiceAccount tokens via `sts:AssumeRoleWithWebIdentity` for short-lived credentials.
- The IRSA trust bridge pairs an IAM trust policy pinned to the exact Kubernetes namespace and ServiceAccount name with a ServiceAccount role-ARN annotation; least-privilege IAM policies must restrict Route 53 access to specific hosted zone ARNs rather than wildcards.
- `eksctl create iamserviceaccount` automates the multi-step manual IRSA setup (OIDC verification, trust policy, IAM role, policy attachment, and ServiceAccount annotation) in a single command.
- Safe ExternalDNS Helm `values.yaml` configuration relies on three guardrails: `domainFilters` to bound managed zones, `policy: upsert-only` initially before graduating to full `sync`, and a unique `txtOwnerId` per cluster to prevent multi-cluster record collisions.
- Three common ExternalDNS failure patterns: WebIdentity errors point to trust-policy namespace/ServiceAccount typos; AccessDenied indicates a missing ServiceAccount role-ARN annotation; and stale behavior after IAM/annotation fixes requires deleting and restarting the pod because ExternalDNS caches credentials.
- Unifying `module.eks` (with OIDC enabled), IAM IRSA role modules, and `helm_release` resources in one Terraform state wires cluster creation, ALB Controller, and ExternalDNS role ARNs end to end.
- Granting cert-manager its own Route 53 IRSA role unlocks automated DNS-01 `_acme-challenge` TXT validation through recursive resolvers so Let's Encrypt issues wildcard TLS certificates with zero manual touch.

## Topics Covered

`kubernetes edge automation` · `external-dns route 53` · `aws irsa oidc` · `aws load balancer controller` · `terraform eks helm` · `cert-manager dns-01` · `wildcard lets encrypt tls` · `least privilege iam` · `declarative ingress`

## Tags

[idp](../tags/idp.md) · [terraform](../tags/terraform.md) · [aws](../tags/aws.md)

## Related Videos

- [Deploying Istio Service Mesh on AWS](https://youtu.be/hs7CiLpLgnY) — Kubernetes · 9 views · Jul 23, 2026 · [Details](hs7CiLpLgnY.md) (shared: `aws` · `irsa` · `load`)
- [Deploying and Operating ClickHouse on AWS EKS](https://youtu.be/NCL_9PdUCc8) — Kubernetes · 45 views · Aug 19, 2026 · [Details](NCL_9PdUCc8.md) (shared: `aws` · `eks` · `tls`)
- [Architecting Kubernetes Operators](https://youtu.be/hvkvH7i8NLc) — Kubernetes · 21 views · May 31, 2026 · [Details](hvkvH7i8NLc.md) (shared: `kubernetes` · `automation` · `controller`)
- [The Blueprint for Resilient Kubernetes-Native PostgreSQL](https://youtu.be/O4Gjs6BPIBw) — Kubernetes · 16 views · Dec 29, 2026 · [Details](O4Gjs6BPIBw.md) (shared: `kubernetes` · `aws` · `irsa`)
- [The 100+ Service Problem](https://youtu.be/_sxPf3tHq3s) — Kubernetes · 27 views · Jan 16, 2026 · [Details](_sxPf3tHq3s.md) (shared: `kubernetes` · `helm`)

---
*Auto-generated on Dec 21, 2026. Back to [kubernetes](../kubernetes.md) · [index](../index.md).*
