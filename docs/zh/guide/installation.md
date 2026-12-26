# 下载与安装

想先查看访问结果，只需使用 `anf` 和随包的 `examples/`。无需把程序安装到系统目录，也无需启动后台服务。

## Linux 发布包

从[发布页](https://github.com/gojue/AgentNetFence/releases/latest)选择与机器架构匹配的压缩包和同一版本的 `SHA256SUMS`，按照[校验步骤](./quick-start.md)解压。保留 `VERSION` 文件，方便日后核对问题出现在哪个版本。

| 程序 | 用途 |
| --- | --- |
| `anf` | 预览策略、离线演算、运行宿主代理 |
| `anf-policy` | 远程模式下分发与回收策略 |
| `anf-ingress` | 向指定客户端发布沙箱服务 |
| `anf-exit` | 对登记的 HTTPS 读请求执行受控代发 |

如果校验没有匹配文件，先核对文件名和发布版本。校验失败时停止解压，重新获取可信的归档和校验表。

## macOS 或从源码构建

准备 Git 和 Go 1.26 或更新版本。首次构建可能下载 Go 依赖。

```sh
git clone https://github.com/gojue/AgentNetFence.git
cd AgentNetFence
go build -mod=readonly -o ./anf ./cmd/anf
./anf preview --config examples/slots.json
```

看到包含 `bindings` 的 JSON 后，即可继续[对比域名](./quick-start.md)。在 macOS 上可做离线演算，透明接管需要符合[部署条件](./requirements.md)的 Linux 宿主。
