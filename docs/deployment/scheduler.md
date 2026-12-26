# 接入调度器与 Worker

以下接入设计以 E2B 架构为例。项目已使用 Go 模拟调度器和真实 Firecracker 联调，真实 E2B 平台仍需验证。平台负责快照、磁盘交接、虚拟机和外部用户接口。

## 将网络动作放进生命周期

| 平台动作 | 调度器和 Worker 的顺序 | 完成条件 |
| --- | --- | --- |
| 创建 | `create` → 隔离启动 → 本机登记 | 操作为 `active`，授权未过期，入口核验通过 |
| 暂停 | `pause` → 隔离 → 保存并停机 → 解绑 → 证明 | `paused` 且快照可用 |
| 恢复 | `resume` → 分配新运行 → 隔离预热 → 重新核验 | 旧租期安全结束，新运行 `active` |
| 销毁 | `destroy` → 隔离并回收 → 证明 | `destroyed`，另行清理存储 |

## 超时后如何继续

按原 `operation_id` 查询，重试保留同一编号和内容。并发恢复请求应等待同一个结果。已签发租约但未收到安装回执时，按可能已经生效处理，保持隔离并对账。

停止证明由独立平台来源提供。失联时需同时证明旧节点网络与存储写权已隔离。`fenced` 证明不能缩短旧租期。

[接口与报文](../reference/api.md) · [调度接入流程](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/README.md)
