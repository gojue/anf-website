# Local snapshot configuration

`--config` selects a complete node snapshot in JSON, limited to 8 MiB. Unknown fields, duplicate keys and `null` fail validation. Start from the [three-VM example](https://github.com/gojue/AgentNetFence/blob/master/examples/slots.json).

## A narrow grant

This fragment belongs inside one binding. Set `internal` at the top level to identify valid internal resolution ranges. To grant only the docs site, keep direct TCP 443 access to its shared IP closed.

```json
{
  "rules": {
    "tcp": [],
    "domains": [],
    "internal_domains": ["docs.example.test"]
  }
}
```

## Frequently used fields

| Field | Meaning |
| --- | --- |
| `generation` | Positive integer. Advance beyond persisted state on local restart or reload |
| `deny`, `internal` | Excluded targets and internal resolution ranges. A range alone grants no access |
| `bindings` | Required array. An empty array closes every run |
| `vm`, `run`, `slot` | VM, run and exclusive entry point, including namespace, TAP, addresses and port |
| `state`, `expires_at` | Defaults to `active`. Use an RFC 3339 deadline to limit lifetime |
| `rules.domains`, `rules.internal_domains` | Public and internal names. `*.example.test` excludes the apex |
| `rules.api` | Method and path restrictions for authorized sites |
| `services`, `credential_refs` | Node-managed services and per-run references |
| `ca`, `http2` | Proxy signing material and opt-in HTTP/2 support |

See the [configuration contract](https://github.com/gojue/AgentNetFence/blob/master/CLI.md#配置契约) for catalogs and templates. [Remote bootstrap](../deployment/data-plane.md) uses a separate schema.
