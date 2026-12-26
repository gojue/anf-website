# Inject credentials per site

Register each service on the host with a `vm`, `run`, exact hostname, scope, private credential file and response mode. Reference these records through `credential_refs`. Check the mapping with `./anf preview --config examples/credentials.json`.

## When the credential enters the request

The host verifies the site, endpoint, service policy, upstream address and TLS certificate before reading the credential file. It strips client authentication fields and builds a header according to `injection`.

| Setting | Header |
| --- | --- |
| `bearer` or omitted | `Authorization` with a Bearer token |
| `x-api-key` | `X-API-Key` |
| `api-key` | `Api-Key` |

## Rotation and limits

A trusted issuer manages the file with mode `0400` or `0600`. Rotate by atomic replacement in the same private directory. New requests use the new value. In-flight responses are checked against the value used for their request. See [file fields](https://github.com/gojue/AgentNetFence/blob/master/docs/features/credentials.md).

A managed run requires `online_only`, a finite expiry and bound HTTPS sites on port 443. It cannot combine raw TCP, wildcard grants or delegated egress. Put direct database access in a separate run.
