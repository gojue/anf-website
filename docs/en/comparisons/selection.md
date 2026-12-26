# Choosing sandbox network controls

Start with one real task. List the sites the agent must reach, destinations it must never contact and permissions to revoke when the task ends. Use that list for every candidate.

## Check prerequisites first

1. **Can you control the host and the sandbox network entry point?** AgentNetFence requires a trusted Linux host, an exclusive entry point and orchestration support. With application SDK access alone, start with the provider's built-in controls.
2. **Can your images trust a proxy CA?** HTTPS request inspection requires client trust. Check SDKs that pin certificates before rollout.
3. **Which protocols do you need?** Transparent interception currently covers IPv4 TCP application traffic. Account for any ordinary UDP, QUIC or IPv6 requirements before deployment.

## Turn requirements into acceptance criteria

| Task | What to verify |
| --- | --- |
| Read documentation | Of [two sites on one IP](./traditional.md), only the authorized one receives a request |
| Call a model | [The host injects the secret](../verification/credentials.md) and stops a supported echo split across events |
| Remove one grant | [Revoked connections close](../verification/network.md) while others keep their original IDs |
| Move a paused sandbox | [The new run gets current policy](../verification/recovery.md) and cannot use access revoked during suspension |

Finally, [measure latency and throughput](../verification/performance.md) with your workload. Reproduce uncertain but critical cases in an authorized, isolated environment before rollout.
