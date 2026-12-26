# Operate a running node

Did the published change reach the connections it was meant to affect? Identify the node’s policy source, then compare the persisted checkpoint with live observations.

## Inspect the checkpoint

If the local service was started with `/var/lib/anf/node.state`, run the command below. The default path appends `.state` to the local configuration filename.

```sh
anf status --state /var/lib/anf/node.state
```

For a [remote node](../deployment/data-plane.md), read the dedicated state path supplied at startup.

| Observation | Next step |
| --- | --- |
| `generation` advanced while a run’s `installed` stayed unchanged | Check for an equivalent renewal or a change limited to a neighboring run |
| Local `phase` stuck at `installing` | Preserve evidence, inspect installation and entry points, recover with a higher generation |
| Remote `pending` keeps growing | Check management connectivity and controller receipt processing |
| Remote `rejected` is nonzero | Reconcile rejected isolation or detach receipts by operation and placement epoch |
| `audit_lost` increases | Check logging pressure and supplement with target records |

A checkpoint can outlive a process. Check the running process, network path, grant expiry and target receipts before handoff.

## Tasks

[Roll out a change](rollout.md) · [Trace a request](audit.md) · [Resolve a failure](troubleshooting.md) · [State fields](https://github.com/gojue/AgentNetFence/blob/master/docs/features/lifecycle.md)
