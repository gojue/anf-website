# Validation results

Match evidence to deployment risk. An offline decision checks configuration. A receipt at the target shows that a request arrived. To verify that a retained connection survived without reconnecting, compare the IDs assigned by the target.

## What the project checked

| Scenario | Environment | Observation |
| --- | --- | --- |
| [Revoke one grant](./network.md) | Linux kernel, real TCP, simulated VMMs | 8 connections closed and 18 kept their IDs |
| [Injection and echoes](./credentials.md) | HTTP/1.1 and HTTP/2 loopback, synthetic secrets | JSON echo rejection and cross-event SSE checks |
| [Cross-host recovery](./recovery.md) | Two Ubuntu hosts, Firecracker, simulated scheduler | 4 host moves and 1 destruction while paused |
| [Revocation at a connection limit](./performance.md) | Two Firecracker guests on one host | 2 closed and 2 retained per round, 24 successful exchanges for the neighbor |

The network, recovery and quota results come from the project's [December 25, 2026 lab records](https://github.com/gojue/AgentNetFence/blob/master/docs/development/testing.md). Actual E2B integration, cloud image recovery across physical machines and production capacity remain open.

## Run the regular suite locally

From the AgentNetFence source root, prepare Go 1.26.x, Python 3.10 or later, Bash, OpenSSL 3 and [dependencies for all three Go modules](https://github.com/gojue/AgentNetFence/blob/master/docs/development/testing.md#本地执行). Run the following command.

```sh
python3 e2e/run.py
```

The runner creates synthetic fixtures and checks the CLI, policy decisions and proxy behavior. Kernel interception and cross-host acceptance have separate environment requirements.
