# Restore a sandbox on another host

Sandbox `sb-001` could reach the docs site when it was paused. An administrator revoked that permission while the sandbox was offline. Verify that the old connection closed and the new run cannot open another one.

## End the old run

1. Stop handing out access, submit `pause` and have the Worker call `isolate` locally. Confirm zero remaining connections in the `isolated` receipt.
2. Save the snapshot and stop the VMM. After process exit call `detach`, check for `detached` and submit verifiable shutdown evidence.
3. Wait for `paused` and independently validate the snapshot. If contact with the old node is lost, independent infrastructure must establish isolation of both networking and storage writes.

## Admit the new run

Keep the sandbox ID and assign a new `run_id`. The controller advances the placement epoch and resolves current approvals. The target node can warm up in isolation. Active authorization must wait for the previous lease and clock margin to expire.

Recheck [client trust](../deployment/issuer.md) and establish fresh connections. Test an allowed service, then compare the rejected docs request with target logs. Register separately published inbound routes again.

[Scheduler integration](../deployment/scheduler.md) · [Two-host validation scope](https://github.com/gojue/AgentNetFence/blob/master/docs/development/testing.md)
