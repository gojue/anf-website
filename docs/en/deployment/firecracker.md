# Integrate Firecracker

The platform creates the VM and TAP. No Firecracker changes are required. Automatic takeover expects a fresh, dedicated network namespace.

::: warning Use an exclusive slot
Slot rules deny input, forwarding and output by default. Never install them in the host’s default namespace or a shared network.
:::

## Before startup

- Place each VMM process inside its assigned namespace with its own TAP queues. Inheriting a TAP descriptor from another namespace fails ownership checks.
- Bring up only loopback and a single unbridged TAP. Configure one gateway IPv4 address in the guest subnet. When specified, `dns` must match that gateway.
- Disable namespace and TAP forwarding. Keep only connected and local routes and default IPv4 policy rules. Automatic takeover requires an empty nft ruleset in the slot.
- The host needs `/usr/sbin/ip`, `/usr/sbin/nft`, TPROXY, pidfd support and namespace switching. The Worker and `anf` must see the same host PIDs.

## Bind the process

Record the host boot ID and VMM start time. For `start_ticks` read clock ticks from field 22 of `/proc/<pid>/stat`. Close alternate paths, launch `anf` in the original host namespace and verify the run and network entry point.

[Linux requirements](https://github.com/gojue/AgentNetFence/blob/master/CLI.md#自动接管) · [Local inventory](local.md) · [Dynamic registration](data-plane.md)
