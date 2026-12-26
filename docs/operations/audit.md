# 从拒绝日志找到请求

`anf serve` 将审计事件按 JSON 行写到标准错误。在可信管理环境使用日志副本 `guard.log`，先定位拒绝、错误和撤权。

```sh
jq -c 'select(.action == "deny" or .action == "error" or .action == "revoke") |
  {time, vm, run, installed, audit_session, connection_id, request_id, stage, reason_code}' guard.log
```

## 沿同一次请求追踪

1. 用 `audit_session` 和 `connection_id` 识别连接，再按 `request_id` 区分复用连接上的不同请求。进程重启后会话编号变化。
2. 比较 `original`、`target`、`peer`，区分原始目标、计划拨号地址和实际对端。若经过中转，还需查末跳记录。
3. 查找 `http response` 和目标业务回执。SSE 可能在收到响应头之后才出现 `managed_response_denied`，客户端可能已收到部分事件。确认业务结果再决定是否重试。

## 控制日志暴露范围

默认 `--audit-domain off` 不记录站名。`sha256` 输出的摘要仍可能识别常见站名，`plain` 适用于合成域名实验。限制日志访问与保存期。没有代理决策时核查入口和 `kernel drops`。槽位累计计数无法直接归因到单次请求。

[错误码排查](troubleshooting.md) · [完整字段映射](https://github.com/gojue/AgentNetFence/blob/master/docs/features/audit.md)
