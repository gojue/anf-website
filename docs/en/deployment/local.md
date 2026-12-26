# Run with a local snapshot

Use this mode when one orchestrator owns both VMs and policy. Put all node bindings, platform exclusions and actual slot details in `node.json`. Add [signing configuration](issuer.md) for hostname rules. The bundled `slots.json` is an offline example.

## Choose one entry point owner

Prepare a trusted configuration directory and a dedicated persistent state directory. Validate the configuration first.

```sh
anf check --config /etc/anf/node.json
anf preview --config /etc/anf/node.json
```

**Manual setup.** The orchestrator installs and validates rules and routes in each slot and handles process exit. After meeting the [manual setup requirements](https://github.com/gojue/AgentNetFence/blob/master/CLI.md#linux-接入边界), start the service on the host.

```sh
anf serve --config /etc/anf/node.json --state /var/lib/anf/node.state
```

**Automatic takeover.** For fresh exclusive slots without manual rules, register the actual processes and slots using the [inventory format](https://github.com/gojue/AgentNetFence/blob/master/examples/inventory.json). Use this alternative command.

```sh
anf serve --config /etc/anf/node.json --state /var/lib/anf/node.state \
  --takeover --inventory /etc/anf/inventory.json
```

## Confirm installation

From a second terminal run `anf status --state /var/lib/anf/node.state`. Check for `active`, the run list, entry points and target receipts. Keep both the state and lock files. Increase the local snapshot generation on restart or reload. Inventory changes require a restart affecting all bindings in that process.
