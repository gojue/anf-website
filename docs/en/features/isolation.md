# Isolate permissions by run

Each run has its own VM process and network entry point. Two clones may reuse a guest IP, MAC and interface name. The host selects policy from the receiving slot and the trusted identity of the run.

## Bind the platform’s identity records

| Layer | Verify |
| --- | --- |
| Scheduler | Tenant, VM and run identifiers |
| Process | Runtime, host boot identity, PID and process start time |
| Entry point | Dedicated network namespace, TAP, guest address and listener port |

Automatic takeover verifies VMM and TAP ownership. The orchestrator must still prevent shared devices, control hot-plug changes and close alternate paths. Even when the agent has root access in the guest, the external host enforces egress policy.

## Understand shared privileges

All tools in a run can exercise that run’s grants. Keeping token files private still lets a script invoke an approved endpoint. For distinct permissions, separate tasks as in the [two-sandbox example](../scenarios/tenants.md). See [runtime identity](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/runtime.md).
