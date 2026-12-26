# A separate egress policy for every run

Two agents start from the same image. One needs a database connection. The other only fetches web pages. Even with identical guest IP and MAC addresses, the host can enforce different policies because each run owns a distinct network entry point.

![Two sandbox policies with a shared platform deny list](/diagrams/agentnetfence-product-en.svg)

## Who decides

| Component | Responsibility |
| --- | --- |
| Platform scheduler and Worker | Place and boot virtual machines, allocate exclusive interfaces, transfer snapshots and storage ownership |
| Host agent `anf` | Identify the run, authorize connections and requests, handle credentials, inspect responses and record decisions |
| Optional controller `anf-policy` | Issue short leases from approved policies and placement records, track installation and shutdown evidence |

Application traffic leaves directly from the host. A standalone host can use a local policy file.

## Start with a question

- [How can two guests share an IP but have different permissions?](identity.md)
- [When can a TCP rule bypass a domain check?](traffic.md)
- [How can I tell if a remote policy is active?](control-plane.md)
- [Can a restored snapshot recover an old permission?](recovery.md)

Live enforcement requires control over the Linux host, networking and orchestration. If you only have application access inside a hosted sandbox, review [integration requirements](../deployment/firecracker.md) with your provider.
