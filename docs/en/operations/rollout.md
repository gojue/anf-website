# Preview and stage policy changes

From the extracted Linux release, use `jq` to create a candidate snapshot in a temporary directory. This example moves database access from `vm-a` to `vm-c` without touching a live node.

## Revoke before granting access

```sh
work="$(mktemp -d)"
jq '.generation = 3 |
    .bindings[0].rules.tcp[0] as $grant |
    del(.bindings[0].rules.tcp[0]) |
    .bindings[2].rules.tcp = [$grant]' examples/slots.json > "$work/next.json"

./anf diff --config examples/slots.json --candidate "$work/next.json"
./anf batch --config examples/slots.json --candidate "$work/next.json" \
  --vms vm-a --out "$work/first.json"
./anf check --config "$work/first.json"
```

Expect removal of `10.60.1.10:6379` from A and its addition to C. The first batch produces generation 2 with only A’s revocation. C gains access in generation 3. Selecting C first would delay a revocation and the tool rejects it.

## Publish to a live node

- For local deployments, review the complete snapshot and version in a trusted directory. `anf update` writes changes to existing runs. After `published`, have the orchestrator signal the verified instance with SIGHUP and check `active`, live connections and audit events.
- For remote nodes, the approver updates the catalog and increments `policy_version`. Keep local deltas out of this path.
- Roll out shared resolver, template or exclusion changes together. Stop after a failed batch. Keep all completed revocations in the higher recovery generation.

[Trial with recorded observations](https://github.com/gojue/AgentNetFence/blob/master/docs/features/rollout.md)
