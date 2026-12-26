# 部署策略控制器

`anf-policy` 管理归属、审批和租期。当前账本只允许单个活动写入者。多个独立账本可能给同一沙箱重复授权。

## 首次部署

1. 分别准备服务端、调度器与各宿主的管理 mTLS 证书。按[控制器配置](https://github.com/gojue/AgentNetFence/blob/master/examples/policy-server.json)替换演示指纹，核对服务端 SAN、租户、节点和策略范围。
2. 将配置安装到 `/etc/anf-policy/server.json`。准备独立账本目录、审批目录文件和证据目录。服务账号独占，目录 `0700`，文件 `0600`。调度 API 调用者不得写入审批或证据。
3. 仅在全新环境初始化一次。

```sh
anf-policy init --config /etc/anf-policy/server.json
```

## 检查与启动

```sh
anf-policy check --config /etc/anf-policy/server.json
anf-policy serve --config /etc/anf-policy/server.json
```

重启时沿用原账本。`check` 验证配置、账本和审批，监听状态还要由[空节点拉取](data-plane.md)核实。审批内容改变时提高 `policy_version`。删除条目会撤销所有引用该策略的运行权限。

[控制面完整部署与容量限制](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/policy-server.md)
