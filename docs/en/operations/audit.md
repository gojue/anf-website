# Trace a rejected request

`anf serve` emits audit events as JSON lines on standard error. Use a protected log copy named `guard.log` to find denials, errors and revocations.

```sh
jq -c 'select(.action == "deny" or .action == "error" or .action == "revoke") |
  {time, vm, run, installed, audit_session, connection_id, request_id, stage, reason_code}' guard.log
```

## Follow a request

1. Pair `audit_session` with `connection_id`, then use `request_id` to separate requests on reused connections. The session changes on process restart.
2. Compare `original`, `target` and `peer` for the original destination, planned dial address and observed peer. Check the final hop separately if a relay is involved.
3. Find `http response` and the application’s receipt. An SSE stream can produce `managed_response_denied` after upstream headers arrived. The client may have received some events. Confirm the business outcome before retrying.

## Limit log exposure

The default `--audit-domain off` omits names. Digests in `sha256` mode may still identify common names. Reserve `plain` for controlled tests with synthetic names. Restrict log access and retention. If a proxy decision is missing, check the entry point and `kernel drops`. A cumulative slot counter cannot identify a single request.

[Troubleshooting](troubleshooting.md) · [Audit field reference](https://github.com/gojue/AgentNetFence/blob/master/docs/features/audit.md)
