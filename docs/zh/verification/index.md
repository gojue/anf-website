# 实验与验证

挑选与部署风险对应的证据。离线判定可以核对配置，目标端回执可以证明请求到达。要确认已有连接没有被重新建立，还得核对目标端分配的连接编号。

## 项目已经验证了什么

| 场景 | 验证环境 | 可核对的结果 |
| --- | --- | --- |
| [撤销单项权限](./network.md) | Linux 内核、真实 TCP、模拟 VMM | 8 条关闭，18 条保留原编号 |
| [凭据注入和回显](./credentials.md) | HTTP/1.1 与 HTTP/2 回环、合成密钥 | JSON 回显拒绝、SSE 跨事件检查 |
| [跨宿主恢复](./recovery.md) | 两台 Ubuntu 宿主、Firecracker、模拟调度器 | 4 次换主和 1 次暂停态销毁 |
| [达到连接上限后撤权](./performance.md) | 同一宿主上的两个 Firecracker 沙箱 | 三轮均关闭 2 条、保留 2 条，邻居交换成功 24 次 |

网络、恢复和满载结果来自项目 [2026-12-25 的实验记录](https://github.com/gojue/AgentNetFence/blob/master/docs/development/testing.md)。真实 E2B 接入、云端镜像跨物理机恢复和生产容量仍需验证。

## 本地运行常规回归

在主项目源码根目录准备 Go 1.26.x、Python 3.10 以上、Bash、OpenSSL 3 及[三个 Go 模块的依赖](https://github.com/gojue/AgentNetFence/blob/master/docs/development/testing.md#本地执行)，然后运行以下命令。

```sh
python3 e2e/run.py
```

入口会生成合成测试材料，并检查命令行、策略判定和代理行为。内核接管和双宿主验收另有独立环境要求。
