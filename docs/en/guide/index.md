# Meet AgentNetFence

A coding agent may need a package registry, a documentation server and a model endpoint. AgentNetFence runs on a trusted Linux host. It decides which destinations each sandbox run can reach and which HTTPS requests receive a credential from the host.

## Choose an outcome

| Goal | Start here |
| --- | --- |
| Authorize two sites on the same IP independently | [Compare two domains offline](./quick-start.md) |
| Give a coding agent a restricted network | [Allow dependency sources](../scenarios/dependencies.md) |
| Use a model without storing its key in the guest | [Check the endpoint and stream](../scenarios/model.md) |
| Understand the impact of a policy change | [Check existing connections and neighboring sandboxes](../features/revocation.md) |

## Who controls access?

The platform gives each run a dedicated network entry point and binds it to a trusted identity. The host rules out forbidden destinations before relaying TCP or inspecting HTTP and HTTPS requests. The destination service still enforces accounts, resource ownership and quotas.

Scripts and agents in a sandbox share the same run permissions. If two tools need mutually exclusive permissions, put them in separate runs. See [isolation boundaries](../features/isolation.md).

## From evaluation to deployment

The [quick start](./quick-start.md) uses a local executable and example policies. Before intercepting live traffic, check the [host, network and certificate requirements](./requirements.md) and choose a [scenario](../scenarios/index.md) close to your workload.
