# HTTP/2 与 gRPC

需要在一条连接中为多次调用分别授权时，可在宿主配置顶层设置 `"http2": true`。默认关闭，变更会重建监听与会话。先确认长连接客户端能够重连。

## 协商与授权

- 域名代理通过 TLS ALPN 与客户端协商。仅提供 HTTP/1.1 的客户端可以继续使用原协议。
- 每条 h2 流核对 `:authority` 与连接的 SNI，重新检查策略和 DNS 答案，并独占一条上游 TLS 连接。
- 若上游无法协商 h2，代理返回 502。明文 h2c、CONNECT 和跨站复用不受支持。已放行的普通 TCP 中继不经过流检查。

## gRPC 与排障

普通 gRPC 转发保留消息分帧与尾字段。代理不解析 protobuf 业务语义。受管凭据模式不支持 gRPC。

单个客户端连接最多 32 条并发流。排查时用 `connection_id` 定位父连接，按 `request_id` 区分子流。撤销整个站名时，父连接和所有子流都会关闭。[协议约束与测试](https://github.com/gojue/AgentNetFence/blob/master/docs/features/protocols.md)
