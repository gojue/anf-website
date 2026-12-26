# Command line

Run these examples from an extracted Linux release. The addresses are offline inputs. No requests go to the named services.

## Validate and simulate

```sh
./anf check --config examples/slots.json
./anf preview --config examples/slots.json --vm vm-a
for host in docs.example.test admin.example.test
do
  ./anf decide --config examples/slots.json --vm vm-a \
    --dst 10.60.1.20:443 --answers 10.60.1.20 \
    --domain "$host" --method GET --path /
done
```

Expect `allow_domain` and then `deny` in `decision`. Supply `--method` and `--path` together with `--domain`. Omit the query string and fragment from the path.

## Understand pending checks

```sh
./anf decide --config examples/sse.json --vm vm-a \
  --dst 8.8.8.8:443 --answers 8.8.8.8 \
  --domain llm.example.test --method POST --path /v1/chat/completions
```

Expect `await_service_check` for the model request. All `await_*` outcomes are pending. Forwarding requires live checks on the managed service, credentials and upstream TLS.

## Service commands

| Command | Purpose |
| --- | --- |
| `diff`, `trial`, `batch` | [Review and stage snapshots](../operations/rollout.md) |
| `rules` | Print a single slot’s initial nftables transaction without installing it |
| `update` | Check versions and write a local snapshot for separate activation |
| `fetch` | Retrieve and validate a remote node snapshot |
| `serve`, `status` | Run the service and inspect its persisted checkpoint |

Run `./anf help serve` for startup options. [Complete command reference](https://github.com/gojue/AgentNetFence/blob/master/CLI.md)
