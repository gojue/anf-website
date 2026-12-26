# Distinguish guests with identical addresses

The unit of authorization is a single MicroVM run. Its agents, scripts and command-line tools share egress permissions. Put tools with different privileges in separate sandboxes.

## Compare two bindings

| VM and run | Host entry point | Sample database port |
| --- | --- | --- |
| `vm-a` / `run-101` | `tap0` in `slot-a` | Allowed |
| `vm-b` / `run-102` | `tap0` in `slot-b` | Denied |

Run this offline check from an extracted Linux release.

```sh
for vm in vm-a vm-b
do
  ./anf decide --config examples/slots.json --vm "$vm" --dst 10.60.1.10:6379
done
```

Expect `allow_tcp` followed by `deny`. This checks policy logic only.

## How automatic takeover establishes ownership

The orchestrator registers the host boot ID, VMM process ID and process start time. The host agent pins the process identity, checks its network namespace and TAP queues, and installs a listener for the entry point. A name supplied by guest software cannot select another policy.

When the VMM exits, its listeners and connections close. Assign a new run ID on restart or restore, even if the slot name is reused. The orchestrator must prevent other processes from sharing the TAP or adding alternate routes.

[Runtime identity and ownership checks](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/runtime.md)
