# OpenSandbox 与 AgentNetFence

选型时先确认自己用的是容器还是 Fast Sandbox。项目在 2026-12-24 审阅了 OpenSandbox `ed8ad962402c` 与对应的 Fastlet 驱动 `02da5c9800db`，以下说明限于这组源码和文档。

## 不同模式的执行位置

- **容器**。业务容器和出站代理共享网络命名空间。隔离效果依赖业务容器权限、代理注入方式及实际启用的网络模式。
- **Fast Sandbox**。出站策略在 Firecracker 外执行。同一 Fastlet Pod 内的 VM 可以共用出站进程，各自保留策略与凭据状态。要核对网络入口如何对应运行身份，以及槽位复用时的清理顺序。

[完整架构分析与代码位置](https://github.com/gojue/AgentNetFence/blob/master/docs/comparisons/opensandbox.md)

## 两个容易遗漏的验收点

**共享 IP 的域名。** 项目审阅的 Fast Sandbox 普通域名路径会根据 DNS 结果临时授权地址。透明代理能否再检查请求取决于解密条件。AgentNetFence 进行逐请求站名检查的前提是这条流量进入域名代理。两种环境都应使用共享 IP 的站点做一次[对照验证](../verification/network.md)。

**响应正文。** 在审阅的 OpenSandbox [响应处理代码](https://github.com/opensandbox-group/OpenSandbox/blob/ed8ad962402ccd741ca5f2050742c902ccaba7cf/components/egress/mitmscripts/system.py#L3303-L3387)中可见响应头脱敏。正文和跨事件回显仍需单独验证。参阅 [AgentNetFence 的合成凭据测试](../verification/credentials.md)。

本次对照未运行 OpenSandbox 集群，也未测量其隔离效果或吞吐量。
