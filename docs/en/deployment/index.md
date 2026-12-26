# Choose a deployment model

Live deployment requires a trusted Linux host, a dedicated entry point per run and platform isolation until admission. To inspect decisions without those prerequisites, [run an offline check](../reference/cli.md).

| Goal | Policy source | Entry point management |
| --- | --- | --- |
| Test an existing single-host setup | Complete local snapshot | Orchestrator installs and verifies rules |
| Let `anf` take over a fixed set of VMs | Local snapshot and startup inventory | `--takeover --inventory` |
| Create, pause and move guests on demand | Controller-issued node snapshot | Dynamic registration and mandatory takeover |

## Deployment order

1. Check [Firecracker prerequisites](firecracker.md). For hostname inspection prepare [signing and client trust](issuer.md).
2. Choose [local policy](local.md) or set up the [controller](policy-server.md), [host agent](data-plane.md) and [scheduler integration](scheduler.md) in order.
3. Verify allowed, blocked and revoked paths with the [handoff checklist](checklist.md).

Host commands assume the binaries are on `PATH`. The release bundles a subset of the repository examples. Use your own process records, certificates and network ranges for live deployment.
