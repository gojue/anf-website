# Create a ticket from a repository issue

Give the repository a read-only token and the ticket service a separate API key. A single agent can call both sites during a run. Each credential has its own site and endpoint restrictions.

## Check the bindings

Run `./anf preview --config examples/credentials.json` and locate these two entries in `managed`.

| Site | Endpoint | Host injection |
| --- | --- | --- |
| `code.example.test` | `GET /v1/repos/demo/issues/42` | `Authorization` with Bearer |
| `tickets.example.test` | `POST /v1/tickets` | `X-API-Key` |

## Try the same request at both sites

```sh
for host in tickets.example.test code.example.test
do
  echo "$host"
  ./anf decide --config examples/credentials.json \
    --vm vm-a --dst 8.8.8.8:443 --answers 8.8.8.8 \
    --domain "$host" --method POST --path /v1/tickets
done
```

The ticket service returns `await_service_check` and still needs online verification. The repository returns `deny` because its grant excludes ticket creation. The example also includes a model service. Keep only the sites and matching references your workflow needs.

All processes in a run can exercise both grants. Put a read-only tool in a [separate sandbox](./tenants.md) if it must never create a ticket. After an interrupted response, check for an existing ticket before retrying.
