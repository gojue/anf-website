# Pause, recover and retire a run

Pause a run to suspend access while retaining its identity. Retirement permanently ends that identity. A replacement needs a new run ID.

## Read the current state

| State | Meaning |
| --- | --- |
| `warm` | The entry point stays isolated pending activation |
| `active` | Approved traffic may flow while bindings, expiry and other conditions hold |
| `paused` | Identity is retained and grants and credential references are withdrawn |
| `retired` | The run identity cannot be activated again |

Use `./anf status --state /var/lib/anf/node.state` with your actual persistent node state file. Check `generation`, `phase`, `runs` and sample age. Confirm process liveness independently. After publishing a file, wait for the node’s installation acknowledgment.

## Recover on another host

1. Isolate the old entry point. Verify revocation, process exit and drained connections. Losing contact with the old host alone is insufficient.
2. Prepare a new ID and dedicated slot on the new host. Verify the client’s certificate trust.
3. Request grants using current policy. Release the run only after the new host confirms installation. Reconnect the application.

Local `resume` also requires explicit rules. See [state files and incremental operations](https://github.com/gojue/AgentNetFence/blob/master/docs/features/lifecycle.md).
