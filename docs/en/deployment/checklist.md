# Handoff checklist

Use isolated infrastructure and observable test services. Prepare an allowed request, a blocked request and a neighboring connection that should remain unaffected.

## Before handoff

- Match the live VMM, exclusive entry point, policy revision and expiry. Close alternate paths.
- Confirm allowed traffic with a target receipt. Match rejected traffic to an audit event and verify no new connection or application receipt at the target.
- Check both TLS sessions. Use synthetic credentials to exercise response checks without logging secrets or bodies.
- In remote mode verify `applied`, the current `active` operation and any pending or rejected receipts.

## After a change

Revoke the test grant and compare existing connections, fresh requests and neighboring runs. On migration, confirm loss of access on the old host and application of the latest policy on the new run. When evidence is incomplete, keep the sandbox isolated and preserve checkpoints and audit data for [troubleshooting](../operations/troubleshooting.md).

[Validation scope and remaining gaps](https://github.com/gojue/AgentNetFence/blob/master/docs/development/testing.md)
