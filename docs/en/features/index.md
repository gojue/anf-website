# Core features

Establish run identity before deciding which networks and APIs to allow. For managed secrets, give each site its own credential and response contract.

## Define access

| Control | When to use it |
| --- | --- |
| [Network policy](./network-policy.md) | Limit addresses, ranges and TCP ports and understand evaluation order |
| [Domains and DNS](./domain.md) | Grant public, internal and subdomain access separately |
| [API permissions](./api-policy.md) | Constrain methods and paths |
| [HTTP/2 and gRPC](./protocols.md) | Check each multiplexed stream |
| [Fixed egress](./exits.md) | Bind a source address or delegate a specific read |
| [Inbound publishing](./inbound.md) | Let approved clients reach a sandbox service |

## Keep secrets on the host

1. [Inject credentials](./credentials.md) per site.
2. [Inspect complete responses](./secret-protection.md) for acknowledgments, JSON or plain text.
3. [Check SSE events](./streaming.md) and handle interrupted model streams.

## Manage change

Review [run isolation](./isolation.md), [revocation](./revocation.md) and [pause and recovery](./lifecycle.md). To diagnose failed requests, start with [audit records](./audit.md).
