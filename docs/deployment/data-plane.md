# 启动宿主节点

远程模式下，每台宿主持有自己的管理证书、代理签发材料和持久状态。按[节点配置](https://github.com/gojue/AgentNetFence/blob/master/examples/bootstrap.json)核对节点名、服务证书、`min_generation` 和以 `/v2/current` 结尾的 URL。启动文件不接受 `instances`。运行由 Worker 动态登记。

## 验证尚未分配运行的节点

```sh
anf fetch --remote /etc/anf/bootstrap.json
```

预期 `bindings=0`、`policy_valid=true`、`processes_verified=false`、`applied=false`。拉取可能推进控制器版本，但尚未接管任何入口。

## 启动并读取状态

确认[接管条件](firecracker.md)已满足。首次部署由宿主管理员准备私有目录，以 root 启动。

```sh
install -d -m 0700 /run/anf /var/lib/anf/remote
anf serve --remote /etc/anf/bootstrap.json --state /var/lib/anf/remote/node.json \
  --worker-socket /run/anf/worker.sock --takeover --audit-domain off
```

在另一终端核对检查点。

```sh
anf status --state /var/lib/anf/remote/node.json
```

Worker 通过本机私有套接字登记运行。交付前检查控制器收到有效 `applied` 回执，核对实际进程和网络入口。重启时保持原状态路径。

[连接调度器](scheduler.md) · [版本、续租和故障](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/data-plane.md)
