# 调度与节点 API v2

[下载 OpenAPI 3.1 契约](/api/openapi.yaml) · [完整报文和时序图](https://github.com/gojue/AgentNetFence/blob/master/docs/api/README.md)

平台在每次生命周期操作中协调三类调用方。调度器和节点使用各自的管理 mTLS 证书，Worker 通过本机私有 Unix 套接字调用 `anf`。

## 八个接口

表中的 `BASE` 表示 `/v2/tenants/{tenant_id}/sandboxes/{sandbox_id}/operations`。

| 调用方 | 方法和路径 | 成功语义 |
| --- | --- | --- |
| 调度器 | `POST BASE` | `202` 操作已保存 |
| 调度器 | `GET BASE/{operation_id}` | `200` 查询进度 |
| 调度器 | `POST BASE/{operation_id}/proofs` | `200` 记录经核验的证据 |
| Worker | `PUT /v2/runs/{run_id}` | `204` 绑定入口，默认拒绝生效 |
| Worker | `POST /v2/runs/{run_id}/isolate` | `204` 入口关闭，连接已清理 |
| Worker | `POST /v2/runs/{run_id}/detach` | `204` 已核验退出并解绑 |
| 节点 | `GET /v2/current` | `200` 返回本节点完整快照 |
| 节点 | `POST /v2/receipts` | `204` 回执已持久化 |

## 首次创建示例

向 `/v2/tenants/tenant-red/sandboxes/sb-001/operations` 提交以下对象。示例假设策略已经审批，调度器具有相应权限。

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

使用 `GET BASE/op-create` 追踪操作。只有[交付条件](../architecture/control-plane.md)全部满足后才开放业务。

## 重试规则

超时保留原操作编号和内容。`403` 核对角色与权限，`409` 重新查询本次操作及当前代次，`503` 等待权威存储恢复。已被取代的操作不能用于放行新运行。
