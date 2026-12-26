# Reference

Network policy, management requests and application API calls use separate identities. Start with the task you need to perform.

| Task | Reference |
| --- | --- |
| Preview grants and simulate domain or API access | [Command line](cli.md) |
| Check JSON fields, defaults and exclusions | [Local configuration](configuration.md) |
| Integrate sandbox lifecycle operations | [Scheduling and node APIs](api.md) · [OpenAPI 3.1](/api/openapi.yaml) |
| Investigate a rejected request | [Audit fields](../operations/audit.md) · [Reason codes](../operations/troubleshooting.md) |

## Release binaries

- `anf` performs offline checks and host egress enforcement.
- `anf-policy` handles placement, approved snapshots and short leases.
- `anf-ingress` [publishes inbound services](https://github.com/gojue/AgentNetFence/blob/master/docs/features/inbound.md).
- `anf-exit` handles [controlled outbound delivery](https://github.com/gojue/AgentNetFence/blob/master/docs/features/exits.md).

Before deployment check `VERSION` in the extracted package and read the corresponding [release notes](https://github.com/gojue/AgentNetFence/releases). Source links here point to the main development branch.
