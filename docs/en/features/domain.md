# Domain grants and DNS

Place public names in `rules.domains` and private names in `rules.internal_domains`. The top-level `internal` setting declares private address ranges. It opens no ports on its own.

## Match exact hosts and wildcards

| Rule | Matches | Excludes |
| --- | --- | --- |
| `example.test` | `example.test` | `api.example.test` |
| `*.example.test` | `api.example.test` and `v2.api.example.test` | `example.test` |
| `*.svc.example.test` | `build.svc.example.test` | `build.example.test` |

Wildcards include future subdomains. Use them only for domains you control. Managed credentials and delegated egress require exact names.

## Verify the address set

The host resolves the name again. Every candidate must pass zone and platform checks, and at least one usable IPv4 address must exist. One forbidden address rejects the entire set. A permitted DNS answer grants no direct TCP access.

With `slot.dns` enabled, an approved A query receives one IPv4 address with TTL 0. An approved AAAA query returns an empty answer. Configuring the gateway and selecting separate upstream resolvers for private and public names are distinct steps. See [resolver zones and failover](https://github.com/gojue/AgentNetFence/blob/master/docs/features/policy.md).
