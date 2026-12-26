# Trace a denied request

`anf serve` writes data-plane audit events to standard error as JSON lines. Confirm `vm`, `run` and `installed`. Locate a connection by `audit_session` and `connection_id`, then use `request_id` to separate requests within it.

## Start with the reason code

| `reason_code` | Check first |
| --- | --- |
| `DEFAULT_DENY` | Original address, port and forbidden ranges |
| `DOMAIN_NOT_ALLOWED` | Concrete hostname, SNI and run grants |
| `DNS_ADDRESS_DENIED` | All DNS candidates and public or private zones |
| `API_NOT_ALLOWED` | Method, canonical path and rewrite headers |
| `CERT_VERIFY_FAILED` | Upstream certificate chain, hostname and validity |
| `RESPONSE_REJECTED` | Response format, size and credential echoes |

## Did the operation succeed?

`domain_forward` means the proxy is ready to submit the request. `upstream_headers` means it saw response headers. Only the destination’s business records can confirm completion. For SSE, `managed_response_denied` may appear after the headers arrive.

When there is no proxy decision, check entry identity, gateway DNS, kernel drop counters and `audit_lost`. A cumulative drop counter cannot identify one specific request. Hostname logging is off by default. Logs omit request paths, keys and bodies. [Full audit fields](https://github.com/gojue/AgentNetFence/blob/master/docs/features/audit.md)
