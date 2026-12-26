# 同一 IP，如何分清两个沙箱

授权单位是一次 MicroVM 运行。沙箱里的 Agent、脚本和命令行工具共享该次运行的权限。需要不同权限的工具应分到不同沙箱。

## 用两组绑定核对

| VM 与运行 | 宿主入口 | 访问示例数据库端口 |
| --- | --- | --- |
| `vm-a` / `run-101` | `slot-a` 内的 `tap0` | 允许 |
| `vm-b` / `run-102` | `slot-b` 内的 `tap0` | 拒绝 |

在解压后的 Linux 发行包中，离线验证两个绑定。

```sh
for vm in vm-a vm-b
do
  ./anf decide --config examples/slots.json --vm "$vm" --dst 10.60.1.10:6379
done
```

依次得到 `allow_tcp` 和 `deny`。离线演算只验证规则。

## 自动接管时如何确认归属

编排器登记宿主启动标识、VMM 的 PID 和启动时刻。`anf` 固定进程身份，核验网络命名空间及 TAP 队列，再为该入口安装监听。来宾自行声明的 VM 名称无法选择另一套权限。

VMM 退出后，原运行的监听和连接关闭。即使槽位名称相同，恢复或重启虚拟机也应分配新运行标识。编排器还要防止其他进程共享 TAP 或引入额外网络路径。

[运行身份与归属检查](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/runtime.md)
