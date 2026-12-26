# 接入 Firecracker

无需修改 Firecracker。平台负责创建 TAP 和虚拟机。自动接管需要独占的、全新配置的网络命名空间。

::: warning 只在专属槽位接管
槽位规则默认拒绝输入、转发和输出。不要安装到宿主默认网络命名空间或现有共享网络中。
:::

## 启动前逐项核对

- 每台 VMM 进程位于其专属命名空间，持有该 TAP 的队列。只继承其他命名空间的 TAP 描述符无法通过核验。
- 槽位里只有已启用的 `lo` 和一张未桥接的 TAP。TAP 仅配置一个与来宾同网段的网关 IPv4。配置 `dns` 时必须等于网关地址。
- 关闭槽内 IPv4 转发和 TAP 转发。仅保留内核直连、本地路由和默认 IPv4 策略规则。自动接管前槽内 nft 规则集为空。
- 宿主提供 `/usr/sbin/ip`、`/usr/sbin/nft`，支持 TPROXY、pidfd 和网络命名空间切换。Worker 与 `anf` 必须看到相同的宿主 PID。

## 绑定进程

读取宿主启动标识和 VMM 的启动时刻。`start_ticks` 使用 `/proc/<pid>/stat` 第 22 字段的时钟滴答数。平台先封闭旁路，在宿主原始网络命名空间启动 `anf`，再核验运行归属和实际入口。

[Linux 接管清单](https://github.com/gojue/AgentNetFence/blob/master/CLI.md#自动接管) · [本地运行清单](local.md) · [远程登记](data-plane.md)
