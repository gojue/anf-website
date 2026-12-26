# Frequently asked questions

## Can I deploy with only application access to a hosted sandbox?

Transparent interception requires control of a trusted Linux host and an orchestrator that assigns a dedicated network entry point to each run. The project tested Firecracker guests. Actual E2B integration remains unverified. [Check deployment fit](../comparisons/selection.md).

## Can two sandboxes reuse an IP and MAC address?

Yes. The host distinguishes runs by identity and network entry point. The platform must enforce the correct path and isolate the previous run before reusing a slot. [Review the network experiment](../verification/network.md).

## Why can I reach another site after configuring a domain allowlist?

Look for a direct TCP grant covering the same endpoint. The relay can pass traffic to other sites sharing the address. Narrow the direct grant and check both the offline decisions and actual target receipts. [See an example](../comparisons/traditional.md).

## Does HTTPS inspection need a certificate?

Per-request HTTPS inspection requires clients to trust the proxy CA. Direct TCP relay works without a proxy CA and enforces network-level grants only. It cannot inspect encrypted API methods or paths.

## Can a run use managed secrets and a direct database connection?

A managed run can reach only bound HTTPS sites. Use a separately authorized sandbox for direct database access. The agent and scripts in a single run share that run's calling privileges.

## Can I retry an interrupted model stream automatically?

Check the server receipt and the last complete event received by the client first. The upstream may already have acted and the client may have partial output. Verify idempotency and application state before retrying writes. [Review response inspection limits](../verification/credentials.md).

## Does revocation affect neighboring sandboxes?

When a run loses a subset of its grants, the host reviews individual connections. Changes to identity, entry point or managed services may affect the entire run. A shared CA or resolver change can affect multiple runs. [Review the quota experiment](../verification/performance.md).
