# Feature overview {#core-features}

Identify each sandbox run, then decide which networks and APIs it can reach. When a site needs a secret, the host injects credentials and checks the response.

## Define access

| Feature | When to use it |
| --- | --- |
| [Network policy](./network-policy.md) | Limit IP addresses, ranges and TCP ports and check rule order |
| [Domains and DNS](./domain.md) | Grant access to public sites, internal sites and subdomains separately |
| [API permissions](./api-policy.md) | Restrict request methods and paths |
| [HTTP/2 and gRPC](./protocols.md) | Check each stream on a shared connection |
| [Fixed egress](./exits.md) | Bind a source address or let the host send specific read requests |
| [Inbound publishing](./inbound.md) | Let only approved clients reach a sandbox service |

## Keep secrets on the host

1. [Inject credentials](./credentials.md) per site.
2. [Inspect complete responses](./secret-protection.md) for acknowledgments, JSON or plain text.
3. [Check SSE events](./streaming.md) and handle interrupted model streams.

## Manage change

Review [run isolation](./isolation.md), [revocation](./revocation.md) and [pause and recovery](./lifecycle.md). To diagnose failed requests, start with [audit records](./audit.md).
