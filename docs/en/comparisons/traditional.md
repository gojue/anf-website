# Port rules and domain policy

Here a layer 4 firewall means rules that evaluate only IP addresses, transport protocols and ports. Evaluate devices with an application proxy or TLS inspection according to their actual configuration.

## Two sites on one address

Suppose `docs.example.test` and `admin.example.test` both resolve to `10.60.1.20` on HTTPS port 443. Both present the same destination address and port to a layer 4 rule. A TCP grant opens a network path to both sites.

To give `vm-a` access to the documentation site alone, grant its internal domain in AgentNetFence. Remove any direct TCP grant covering that address on port 443. The client must trust the proxy CA for the host to terminate TLS and inspect HTTPS requests. [Compare both domains offline](../verification/network.md).

## Combine rules by workload

| Workload | Suggested grant | Boundary |
| --- | --- | --- |
| Database on a dedicated address | IP and TCP port | The database enforces accounts and query permissions |
| Documentation on a shared IP | Domain grant | Check the network zone of resolved addresses too |
| One model endpoint | Exact host, method, path and managed credential | The upstream checks model choice, body and quota |

A run using managed credentials can reach only bound HTTPS sites. Give direct database access to a separate sandbox. See [policy evaluation order](https://github.com/gojue/AgentNetFence/blob/master/docs/features/policy.md).
