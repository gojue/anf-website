# Publish a sandbox service to selected clients

To share an editor running in a sandbox, deploy `anf-ingress` independently. Starting the outbound service with `anf serve` opens no inbound application ports.

## Check before publishing

- Use separate client trust roots, server certificates, private keys, route manifests and a persistent version ledger. Authenticate visitors with mutual TLS.
- Map each visitor certificate fingerprint to a tenant. Bind the route to a node, VM, run and port. The backend address and port must uniquely identify that run within the ingress network.
- Exclude management ports. Ingress terminates external TLS. Protect the backend link through network isolation and keep application authorization in the service.

## Change or revoke a route

Use `init` on first deployment to establish the ledger. Check a candidate with `./anf-ingress check --config /etc/anf/inbound/routes.json` using the real manifest path. Once `serve` reserves a generation, a restart requires a higher generation and the original state.

Before moving a backend, verify ownership and wait for old connections to close and the new generation to take effect. A failed reload shuts down all publications and exits. See the [manifest and loopback test](https://github.com/gojue/AgentNetFence/blob/master/docs/features/inbound.md).
