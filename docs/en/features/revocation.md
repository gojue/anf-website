# Revoke access on existing connections

When permissions narrow within a run, the host rechecks existing connections. Authorized connections can continue. Connections that lose permission or cannot be verified close, including idle ones.

## A port revocation experiment

On Linux ARM64 the project used a simulated VMM with real TCP connections for two sandboxes. Only A’s grant on port 6379 was revoked.

| Group | Before | After |
| --- | ---: | --- |
| A on TCP 6379 | 8 | All closed |
| A on TCP 6380 | 6 | Original connection IDs retained |
| B connections | 12 | Original connection IDs retained |

After A tried the revoked port again, the destination’s cumulative accepted count stayed at 26. The [test records](https://github.com/gojue/AgentNetFence/blob/master/docs/development/testing.md) describe the setup and procedure. Measure revocation latency separately in your deployment.

## Estimate the impact

Changes to run identity, entry point or managed service bindings can close every connection in the run. Shared certificate or resolver changes can affect multiple runs. In remote mode, verify the generation actually installed on the node and the lease. See [lifecycle](./lifecycle.md) and [audit records](./audit.md).
