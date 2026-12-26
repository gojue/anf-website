# OpenSandbox and AgentNetFence

Identify whether you run containers or Fast Sandbox first. The project reviewed OpenSandbox `ed8ad962402c` and its Fastlet driver `02da5c9800db` on December 24, 2026. The findings apply to those sources and the documentation reviewed then.

## Enforcement by mode

- **Containers.** The workload and egress sidecar share a network namespace. Check the workload's capabilities, sidecar injection and actual network mode.
- **Fast Sandbox.** Enforcement runs outside Firecracker. VMs in one Fastlet Pod can share an egress process while retaining separate policy and credential state. Check how traffic maps to a run and how the platform clears state before slot reuse.

[Architecture review and source references](https://github.com/gojue/AgentNetFence/blob/master/docs/comparisons/opensandbox.md)

## Two checks worth running

**Sites on one IP.** The reviewed Fast Sandbox domain path can temporarily authorize addresses from DNS answers. Additional request checks depend on which connections the proxy decrypts. AgentNetFence checks the request hostname when traffic reaches its domain proxy. Test [two sites on one address](../verification/network.md) in each environment.

**Response bodies.** The reviewed [OpenSandbox response handler](https://github.com/opensandbox-group/OpenSandbox/blob/ed8ad962402ccd741ca5f2050742c902ccaba7cf/components/egress/mitmscripts/system.py#L3303-L3387) includes header redaction. Check body echoes and secrets split across events independently. See [the synthetic credential tests](../verification/credentials.md).

The project did not run an OpenSandbox cluster or measure its isolation or throughput.
