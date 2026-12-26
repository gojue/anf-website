# Deploy the policy controller

`anf-policy` tracks ownership, approvals and leases. The ledger permits a single active writer. Independent ledgers could issue conflicting grants for the same sandbox.

## Initial setup

1. Provision separate management mTLS identities for the server, scheduler and each node. Replace the sample fingerprints in the [controller configuration](https://github.com/gojue/AgentNetFence/blob/master/examples/policy-server.json). Verify the server SAN and tenant, node and policy scopes.
2. Install the configuration at `/etc/anf-policy/server.json`. Prepare the ledger directory, approval catalog and evidence directory. Use a dedicated service account, mode `0700` for directories and `0600` for files. Deny the scheduling API caller write access to approvals and evidence.
3. Initialize only once in a new environment.

```sh
anf-policy init --config /etc/anf-policy/server.json
```

## Check and start

```sh
anf-policy check --config /etc/anf-policy/server.json
anf-policy serve --config /etc/anf-policy/server.json
```

Reuse the original ledger on restart. The check validates configuration, ledger and approvals. [Fetch from an empty node](data-plane.md) to test connectivity. Increase `policy_version` when an approval changes. Removing a catalog entry revokes permission for all runs referencing it.

[Controller deployment and capacity limits](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/policy-server.md)
