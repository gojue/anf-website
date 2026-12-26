# 从代码仓库读取 Issue 并创建工单

一个 Agent 可以在一次运行中访问多个服务。给代码仓库分配只读令牌，工单系统使用独立 API Key。每个凭据都有自己的适用站点和接口。

## 确认绑定

运行 `./anf preview --config examples/credentials.json`，在 `managed` 中核对以下两项。

| 站点 | 接口 | 宿主注入 |
| --- | --- | --- |
| `code.example.test` | `GET /v1/repos/demo/issues/42` | `Authorization`，Bearer |
| `tickets.example.test` | `POST /v1/tickets` | `X-API-Key` |

## 交叉测试

```sh
for host in tickets.example.test code.example.test
do
  echo "$host"
  ./anf decide --config examples/credentials.json \
    --vm vm-a --dst 8.8.8.8:443 --answers 8.8.8.8 \
    --domain "$host" --method POST --path /v1/tickets
done
```

工单站返回 `await_service_check`，还需完成在线检查。代码站返回 `deny`，因为该站没有创建工单的许可。示例另有一个模型服务，实际部署请只保留工作流需要的站点和对应引用。

同一运行的所有进程共享这两项调用权限。若只读工具无权创建工单，请用[独立沙箱](./tenants.md)。写操作响应中断时，先检查工单系统中是否已有记录，再决定是否重试。
