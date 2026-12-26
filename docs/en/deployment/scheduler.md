# Connect the scheduler and Worker

This design uses E2B-style scheduling. The project tested a Go scheduler simulator with real Firecracker instances. Integration with an actual E2B platform still needs validation. The platform owns snapshots, storage handoff, VMs and user-facing APIs.

## Place network actions in the lifecycle

| Platform event | Scheduler and Worker sequence | Completion |
| --- | --- | --- |
| Create | `create` → isolated boot → local registration | `active`, valid lease and verified entry point |
| Pause | `pause` → isolate → save and stop → detach → proof | `paused` and a usable snapshot |
| Resume | `resume` → fresh run → isolated warmup → revalidate | Old lease safely expired and new run `active` |
| Destroy | `destroy` → isolate and reclaim → proof | `destroyed`, with storage cleanup handled separately |

## Recover from a timeout

Query by the original `operation_id` and keep the same ID and payload when retrying. Concurrent restore requests should wait for one result. If a lease was issued but the receipt is missing, assume it could have taken effect and reconcile under isolation.

Use an independent platform source for shutdown evidence. An unreachable host requires evidence of both network and storage-write isolation. A `fenced` proof cannot shorten the previous lease.

[Endpoints and payloads](../reference/api.md) · [Integration sequence](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/README.md)
