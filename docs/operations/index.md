# 运行维护

策略已经发布，实际连接是否切换到了新版本？先确认当前节点采用哪种策略来源，再将持久化记录与实时信号对照。

## 查看状态

本地模式下，如果部署时显式指定了 `/var/lib/anf/node.state`，可使用以下命令。没有显式指定时，在配置文件路径后加 `.state`。

```sh
anf status --state /var/lib/anf/node.state
```

[远程节点](../deployment/data-plane.md)使用远程服务启动时指定的独立状态路径。

| 观察结果 | 下一步 |
| --- | --- |
| `generation` 前进，某个运行的 `installed` 没变 | 查这次是否只续租或更新了相邻运行 |
| 本地 `phase` 停在 `installing` | 保留现场，检查安装中断和入口状态，恢复时提高版本 |
| 远程 `pending` 持续增加 | 核对管理链路及控制器是否接收回执 |
| 远程 `rejected` 非零 | 检查遭拒的隔离或解绑回执，按操作和归属代次对账 |
| `audit_lost` 增加 | 排查日志采集压力，使用目标端记录补充核验 |

持久化采样可能早于进程退出。交付前检查实际进程、入口、授权期限和目标回执。

## 操作入口

[更新与分批发布](rollout.md) · [审计追踪](audit.md) · [异常处理](troubleshooting.md) · [状态字段详解](https://github.com/gojue/AgentNetFence/blob/master/docs/features/lifecycle.md)
