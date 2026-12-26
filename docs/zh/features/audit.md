# 追查一次被拒绝的请求

`anf serve` 把数据面审计写入标准错误，每行一条 JSON。先确认 `vm`、`run` 和 `installed`，再用 `audit_session` 与 `connection_id` 找到连接，按 `request_id` 区分其中的多次请求。

## 从原因码定位问题

| `reason_code` | 优先检查 |
| --- | --- |
| `DEFAULT_DENY` | 原始地址与端口、平台禁区 |
| `DOMAIN_NOT_ALLOWED` | 具体站名、SNI 与运行授权 |
| `DNS_ADDRESS_DENIED` | 整组解析地址及内外网分区 |
| `API_NOT_ALLOWED` | 方法、规范路径、改写请求头 |
| `CERT_VERIFY_FAILED` | 上游证书链、主机名、有效期 |
| `RESPONSE_REJECTED` | 响应格式、大小及密钥回显 |

## 连接是否真的到达目标

`domain_forward` 表示代理准备提交请求。`upstream_headers` 表示已收到上游响应头。只有目标端的业务记录才能确认操作已完成。对于 SSE，收到响应头后仍可能发生 `managed_response_denied`。

没有代理决策时，检查入口身份、网关 DNS、内核丢包计数与 `audit_lost`。累计丢包数不能单独归因到某次请求。日志默认不记录站名，也不记录路径、密钥或正文。[完整日志字段](https://github.com/gojue/AgentNetFence/blob/master/docs/features/audit.md)
