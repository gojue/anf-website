# Start a host agent

Each remote node owns its management identity, signing material and persistent state. In the [bootstrap configuration](https://github.com/gojue/AgentNetFence/blob/master/examples/bootstrap.json) check the node ID, certificates, `min_generation` and URL ending in `/v2/current`. The file rejects `instances`. The Worker registers runs dynamically.

## Check an unassigned node

```sh
anf fetch --remote /etc/anf/bootstrap.json
```

Expect `bindings=0`, `policy_valid=true`, `processes_verified=false` and `applied=false`. The request can advance the controller version. No network entry point has been taken over yet.

## Start and inspect

Confirm [takeover prerequisites](firecracker.md). On first deployment prepare dedicated directories and launch as root on the host.

```sh
install -d -m 0700 /run/anf /var/lib/anf/remote
anf serve --remote /etc/anf/bootstrap.json --state /var/lib/anf/remote/node.json \
  --worker-socket /run/anf/worker.sock --takeover --audit-domain off
```

Check the persistent state from another terminal.

```sh
anf status --state /var/lib/anf/remote/node.json
```

The Worker registers a run over the private local socket. Confirm that the controller received a valid `applied` receipt and check the live process and entry point before handoff. Retain the same state path on restart.

[Connect the scheduler](scheduler.md) · [Versions, renewals and failures](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/data-plane.md)
