# 命令行速查

在 Linux 发行包解压目录运行。以下命令使用随包样例，所有地址均为离线输入，不会向示例域名发起请求。

## 检查与演算

```sh
./anf check --config examples/slots.json
./anf preview --config examples/slots.json --vm vm-a
for host in docs.example.test admin.example.test
do
  ./anf decide --config examples/slots.json --vm vm-a \
    --dst 10.60.1.20:443 --answers 10.60.1.20 \
    --domain "$host" --method GET --path /
done
```

检查 `decision`，依次应为 `allow_domain` 和 `deny`。`--method` 和 `--path` 必须配对并指定 `--domain`。路径不要携带查询串或片段。

## 解释待检查结果

```sh
./anf decide --config examples/sse.json --vm vm-a \
  --dst 8.8.8.8:443 --answers 8.8.8.8 \
  --domain llm.example.test --method POST --path /v1/chat/completions
```

模型请求应得到 `await_service_check`。所有 `await_*` 都还未放行。转发时还要在线检查受管服务、凭据和上游 TLS。

## 服务管理命令

| 命令 | 用途 |
| --- | --- |
| `diff`、`trial`、`batch` | [比较和分批生成快照](../operations/rollout.md) |
| `rules` | 输出单槽位初装 nftables 事务，不执行安装 |
| `update` | 校验版本并写入本地快照，需另行激活 |
| `fetch` | 拉取并检查节点的远程快照 |
| `serve`、`status` | 运行服务、读取已保存的检查点 |

使用 `./anf help serve` 查看启动参数。[完整命令行指南](https://github.com/gojue/AgentNetFence/blob/master/CLI.md)
