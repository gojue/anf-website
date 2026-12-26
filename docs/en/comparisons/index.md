# Compare sandbox network controls

Consider an agent that reads documentation, calls a model and loses access when its task ends. Three decisions matter along that path. Who authorizes the destination? Who holds the secret? When do established connections lose access?

<ComparisonTable />

This comparison covers networking and credentials. OpenSandbox refers to **Fast Sandbox**. The project reviewed public documentation and test source around **December 25, 2026**, without running third-party instances. An unverified item calls for a check on your deployment. See [versions and methodology](./methodology.md).

## Start with your environment

| Environment | Question to investigate |
| --- | --- |
| [E2B](./e2b.md) | Which checks cover the TLS handshake, later request hosts and credential transforms? |
| [OpenSandbox](./opensandbox.md) | Where do container and Fast Sandbox rules run? Which connections undergo TLS inspection? |
| [CubeSandbox](./cubesandbox.md) | What happens to an idle connection after a policy change? Can a response echo an injected secret? |
| [An existing layer 4 firewall](./traditional.md) | Can the rules distinguish a documentation site from an admin console on the same address? |

## Check the deployment fit

AgentNetFence requires control of a trusted Linux host and a dedicated network entry point for each run. If your provider only exposes an application SDK, check the available controls with them. If you manage the host, use the [selection checklist](./selection.md) to identify mandatory tests and review the [validation results](../verification/index.md).
