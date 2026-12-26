# 允许文档站，隔离管理后台

假设文档站和管理后台共用 `10.60.1.20:443`。给整个端点开放 TCP，会让两个站点都能通过该端口传输数据。只授权文档站时，先保留 HTTPS 的站名检查路径。

## 核对已有策略

[slots.json](https://github.com/gojue/AgentNetFence/blob/master/examples/slots.json) 把 `10.60.0.0/16` 列为内网。`vm-a` 的 `rules.internal_domains` 只包含 `docs.example.test`。它的 TCP 许可覆盖其他端点，没有覆盖这里的共享地址和端口。

```sh
for host in docs.example.test admin.example.test
do
  echo "$host"
  ./anf decide --config examples/slots.json \
    --vm vm-a --dst 10.60.1.20:443 \
    --domain "$host" --answers 10.60.1.20 \
    --method GET --path /
done
```

文档站返回 `allow_domain`，管理后台返回 `deny`。两次测试的 IP、端口、方法和路径相同，改变的是请求域名。

## 在线验收

请在自有测试环境使用实际站点和已信任代理 CA 的客户端。检查文档站的请求回执，再确认管理后台未收到对应业务请求。如果拒绝发生在网关 DNS，可能只有 DNS 审计事件。参阅[审计字段](../features/audit.md)和[域名解析](../features/domain.md)。
