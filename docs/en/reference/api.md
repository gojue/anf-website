# Scheduling and node APIs v2

[Download the OpenAPI 3.1 contract](/api/openapi.yaml) · [Complete examples and sequence diagrams](https://github.com/gojue/AgentNetFence/blob/master/docs/api/README.md)

The scheduler and each node authenticate with separate management mTLS credentials. The Worker talks to `anf` over a private local Unix socket.

## Eight endpoints

`BASE` stands for `/v2/tenants/{tenant_id}/sandboxes/{sandbox_id}/operations`.

| Caller | Method and path | Success |
| --- | --- | --- |
| Scheduler | `POST BASE` | `202` Operation persisted |
| Scheduler | `GET BASE/{operation_id}` | `200` Current progress |
| Scheduler | `POST BASE/{operation_id}/proofs` | `200` Verified evidence recorded |
| Worker | `PUT /v2/runs/{run_id}` | `204` Entry bound with default denial |
| Worker | `POST /v2/runs/{run_id}/isolate` | `204` Entry closed and connections drained |
| Worker | `POST /v2/runs/{run_id}/detach` | `204` Process exit confirmed and binding released |
| Node | `GET /v2/current` | `200` Complete snapshot for this node |
| Node | `POST /v2/receipts` | `204` Receipt persisted |

## First creation

Submit this object to `/v2/tenants/tenant-red/sandboxes/sb-001/operations`. The example assumes an approved policy and an authorized scheduler.

```json
{
  "operation_id": "op-create",
  "action": "create",
  "expected_epoch": 0,
  "node_id": "node-a",
  "run_id": "run-a1",
  "policy_id": "policy-web"
}
```

Track progress with `GET BASE/op-create`. Release the sandbox only after all [delivery conditions](../architecture/control-plane.md) are met.

## Retries

Keep the same operation ID and content after a timeout. For `403` check role and scope. For `409` query the operation and current epoch again. For `503` wait for authoritative storage to recover. A superseded operation cannot authorize a new run.
