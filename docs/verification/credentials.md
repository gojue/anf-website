# 凭据注入和响应回显验证

验证密钥保护需要同时观察两个位置。目标服务应收到为它分配的凭据，沙箱客户端只能看到通过检查的响应。使用隔离的回环目标与合成密钥，记录断言结果即可。

## 普通响应

[API 回环用例](https://github.com/gojue/AgentNetFence/blob/master/internal/proxy/api_tls_test.go)覆盖 HTTP/1.1、HTTP/2、授权范围和凭据轮换。`api-v1` 会先读完约定范围内的 JSON 或纯文本。若响应头、正文或 JSON 解码后的键值包含本次注入的密钥，应返回 `502`，不交付正文前缀。

## 流式响应

[SSE 回环用例](https://github.com/gojue/AgentNetFence/blob/master/internal/proxy/sse_tls_test.go)分别验证以下行为。

1. 上游等客户端读到第一个安全事件后再继续发送，确认首事件能及时交付。
2. 在传输中轮换合成密钥。原请求仍需检查它实际使用的旧密钥。
3. 把原密钥拆到连续事件中，检查代理是否暂存可疑片段并中断命中回显的流，同时观察其他 HTTP/2 流能否完成。

已交付的事件无法撤回。任意编码、其他新令牌或跨通道重组超出上述证据范围。写请求遇到响应拦截时，先核对上游操作结果，避免重复执行。

[完整响应契约](https://github.com/gojue/AgentNetFence/blob/master/docs/features/credentials.md)
