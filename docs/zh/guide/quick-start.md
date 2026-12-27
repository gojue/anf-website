# 快速开始

文档站和管理后台共用一个 IP，Agent 只能访问文档站。用两个离线请求验证这个结果，全程无需 root、真实密钥或运行中的沙箱。

## 下载并校验 {#_1-下载并校验}

在 Linux 上运行 `uname -m`。从[最新正式版](https://github.com/gojue/AgentNetFence/releases/latest)下载 `SHA256SUMS` 和一个压缩包，`x86_64` 选 `linux-amd64`，`aarch64` 或 `arm64` 选 `linux-arm64`。把这两个文件放到同一个空目录，进入该目录后执行以下命令。

```sh
sha256sum --check --ignore-missing SHA256SUMS &&
tar -xzf agentnetfence-*-linux-*.tar.gz &&
cd agentnetfence-*-linux-*/ &&
./anf preview --config examples/slots.json
```

校验结果应显示 `OK`。在输出的 `bindings` 中找到 `vm-a`，查看 `domains` 列表。文档站 `docs.example.test` 的 `internal` 值为 `true`。使用 macOS 或源码时可从[本地构建](./installation.md)开始。

## 只改变域名 {#_2-只改变域名}

在解压后的目录运行。两个请求使用同一沙箱、同一目标端口、同一模拟 DNS 结果与同一路径。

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

## 查看 decision {#_3-查看-decision}

| 域名 | 预期判定 | 原因 |
| --- | --- | --- |
| `docs.example.test` | `allow_domain` | 站名已获准，解析地址在允许的内网范围 |
| `admin.example.test` | `deny` | 这次运行没有管理后台的站名许可 |

`offline: true` 表示程序使用命令提供的地址模拟判定。它不会连接站点、验证证书或更改网络。若自己编写的策略出现 `allow_tcp`，请先检查能否直连同一地址的 443 端口。详见[共用 IP 时的域名限制](../scenarios/domains.md)。
