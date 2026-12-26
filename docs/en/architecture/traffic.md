# Follow a request out of the sandbox

![From a dedicated TAP through the host proxy to a service](/diagrams/agentnetfence-architecture-en.svg)

## Start with the original destination

Packets enter a dedicated namespace through the run’s TAP. After nftables checks the source and protocol, TPROXY and policy routing deliver TCP connections to the run’s listener with their original destinations intact.

1. The host checks run state and platform exclusions. Naming an excluded destination cannot override the exclusion.
2. A matching IP and TCP port grant opens a direct relay for arbitrary application bytes.
3. If no direct grant matches, HTTP on port 80 and HTTPS on 443 can proceed to hostname checks. Other unauthorized traffic is denied.

## Check the name and request

The host resolves the name again, validates all candidate addresses and checks each request against the allowed names and optional method and path rules. HTTPS inspection requires [client trust](../deployment/issuer.md). Managed requests receive the site credential only after upstream verification.

Suppose `docs.example.test` and `admin.example.test` both resolve to the sample IP `10.60.1.20`. In `slots.json`, `vm-a` can access the docs site only. **Adding a direct TCP 443 grant for that IP would give both sites a relay path.** Check for overlapping ranges before relying on hostname isolation.

[Try the decision](../reference/cli.md) · [Policy evaluation order](https://github.com/gojue/AgentNetFence/blob/master/docs/features/policy.md)
