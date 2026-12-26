# Scenarios

List the destinations and operations a task needs. Choose the narrowest permissions that cover them. Test each rule with one request that should pass and one that should fail.

## Start with a task

| Task | Control |
| --- | --- |
| [Read docs while isolating the admin console](./domains.md) | Authorize one hostname on a shared IP |
| [Install dependencies](./dependencies.md) | Separate registry metadata, downloads and uploads |
| [Call a model](./model.md) | Restrict the endpoint, inject a host credential and check SSE |
| [Create a ticket from an issue](./multi-service.md) | Assign distinct credentials and rules to each site |
| [Run two tenants concurrently](./tenants.md) | Grant and revoke access independently despite reused addresses |

## Evaluate offline first

Run the examples in the [extracted release directory](../guide/quick-start.md) or a repository checkout containing a built `anf`. The `--answers` flag supplies synthetic DNS results. In a live environment, verify entry identity, TLS, destination receipts and isolation during failures.
