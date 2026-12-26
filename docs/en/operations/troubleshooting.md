# Troubleshooting

Determine the scope first. For a single request, find the [decision stage](audit.md). If several runs on one node disconnect together, check shared signing authorization, configuration, process health and controller connectivity.

## Start with the reason code

| `reason_code` | Inspect |
| --- | --- |
| `DEFAULT_DENY` | Original address, protocol, port and exclusions |
| `DOMAIN_NOT_ALLOWED` | The run’s hostname grants and public or internal zone |
| `SNI_HOST_MISMATCH` | TLS server name versus the current request’s Host |
| `DNS_ADDRESS_DENIED` | All candidate addresses, allowed network and exclusions |
| `API_NOT_ALLOWED` | Method, normalized path, rewrite headers and site rules |
| `CERT_VERIFY_FAILED` | Host upstream trust store, original name and certificate expiry |
| `RESPONSE_REJECTED` | Credential echo, content type, response contract and size |
| `POLICY_REVOKED` or `POLICY_EXPIRED` | Policy changes, lease, clock and synchronization records |

## Controller unreachable

Keep unconfirmed runs isolated. Ordinary grants last at most until their current deadline. Environment-bound and `online_only` runs close immediately and require a new run for admission. Preserve checkpoints and receipts. Check certificates, placement and versions before recovery. Never reset state or fall back to direct connections.

[Node recovery details](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/data-plane.md)
