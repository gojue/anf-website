# 参考手册

按任务选择入口。网络授权、管理 API 和业务 API 使用不同的身份。

| 我要做什么 | 查阅 |
| --- | --- |
| 在发行包中预览权限、演算域名和 API 决策 | [命令行](cli.md) |
| 确认 JSON 字段、默认值和互斥条件 | [本地配置](configuration.md) |
| 将沙箱生命周期接入控制器 | [调度与节点 API](api.md) · [OpenAPI 3.1](/api/openapi.yaml) |
| 查一次请求的拒绝原因 | [审计字段](../operations/audit.md) · [原因码](../operations/troubleshooting.md) |

## 发行包中的可执行文件

- `anf` 负责离线演算和宿主出站管控。
- `anf-policy` 负责动态调度、审批快照和短租约。
- `anf-ingress` 用于[发布入站服务](https://github.com/gojue/AgentNetFence/blob/master/docs/features/inbound.md)。
- `anf-exit` 用于[受控出口](https://github.com/gojue/AgentNetFence/blob/master/docs/features/exits.md)。

开始部署前，核对解压目录的 `VERSION` 和相应版本的[发布说明](https://github.com/gojue/AgentNetFence/releases)。当前网站的源码链接指向主分支。
