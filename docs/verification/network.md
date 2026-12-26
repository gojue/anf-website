# 从域名判定到存量连接撤权

## 两个域名共用一个 IP

在解压后的 Linux 发布包目录执行。两次判定使用相同的沙箱、地址、端口、方法和路径，只更换域名。`--answers` 提供模拟的解析结果，不会向目标发送请求。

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

[示例策略](https://github.com/gojue/AgentNetFence/blob/master/examples/slots.json)只把文档站列入 `vm-a` 的内网域名白名单。预期 `docs.example.test` 返回 `allow_domain`，`admin.example.test` 返回 `deny`。若出现 `allow_tcp`，请检查是否有覆盖该地址和端口的 TCP 直连授权。

## 如何确认撤权没有误断其他连接

2026-12-25 的独立 Linux ARM64 实验使用两个模拟 VMM 和真实 TCP。两个运行的沙箱内地址相同，入口独立。目标服务为每条新连接分配唯一编号。

| 连接组 | 变更前 | 撤销 A 对 TCP 6379 的权限后 |
| --- | --- | --- |
| A 的 6379 端口 | 8 条 | 全部关闭，新请求未到达目标 |
| A 的 6380 端口 | 6 条 | 仍收到原编号 |
| B 的全部连接 | 12 条 | 仍收到原编号 |

目标累计接受的连接数保持在 26。另一次使用真实 Firecracker 的双沙箱回归中，自动接管基线通过 53 项检查。复用旧槽位的新进程获批前没有继承旧权限。

[Linux 实验记录](https://github.com/gojue/AgentNetFence/blob/master/docs/development/testing.md#linux-接管与撤权验证记录) · [双沙箱实验](https://github.com/gojue/AgentNetFence/blob/master/e2e/lab/README.md)
