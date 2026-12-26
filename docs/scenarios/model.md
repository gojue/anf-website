# 调用模型，密钥留在宿主机

用随包的 [credentials.json](https://github.com/gojue/AgentNetFence/blob/master/examples/credentials.json) 演算一次流式模型请求。`llm` 服务只接受 `llm.example.test` 上的 `POST /v1/chat/completions`，宿主使用 `Api-Key` 请求头并按 `sse-v1` 检查响应。

## 验证接口权限

```sh
./anf decide --config examples/credentials.json \
  --vm vm-a --dst 8.8.8.8:443 --answers 8.8.8.8 \
  --domain llm.example.test --method POST \
  --path /v1/chat/completions
```

预期为 `await_service_check`，表示还需在线核验。保持其他参数不变，把方法改为 `GET` 会得到 `deny`。这两个测试均不读取真实密钥，也不会发出请求。

## 接入实际模型

- 在宿主配置实际站点、接口、凭据文件与响应模式，沙箱内只需信任代理 CA。检查 SDK 是否支持不带真实密钥发送请求。
- 让客户端发送包含 `"stream": true` 的请求。目标必须返回未压缩的 `text/event-stream`。同一受管站点不能按请求切换普通 JSON 与 SSE。
- 同时检查首事件、结束标记和读取错误。限制可用模型、费用与账户权限仍由模型服务负责。

参阅[凭据注入](../features/credentials.md)与[流式回显检查](../features/streaming.md)。
