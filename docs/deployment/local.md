# 用本地文件管理策略

适合由同一个编排器管理 VM 和策略的宿主。先准备 `node.json`，写入本节点全部绑定、平台禁区和真实槽位。启用域名规则时补齐[签发配置](issuer.md)。发行包里的 `slots.json` 只供演算。

## 选择一种接入方式

在可信目录准备配置和独占的持久状态目录。先检查配置。

```sh
anf check --config /etc/anf/node.json
anf preview --config /etc/anf/node.json
```

**手动接入。** 编排器在各自槽位中安装并核对规则和路由，负责进程退出处置。完成[手动接入要求](https://github.com/gojue/AgentNetFence/blob/master/CLI.md#linux-接入边界)后，在宿主启动服务。

```sh
anf serve --config /etc/anf/node.json --state /var/lib/anf/node.state
```

**自动接管。** 各 VMM 已独占全新槽位，未安装手动规则时，按[清单格式](https://github.com/gojue/AgentNetFence/blob/master/examples/inventory.json)登记真实进程和槽位，改用以下命令。

```sh
anf serve --config /etc/anf/node.json --state /var/lib/anf/node.state \
  --takeover --inventory /etc/anf/inventory.json
```

## 检查生效

另开终端运行 `anf status --state /var/lib/anf/node.state`。核对 `active`、运行清单、入口及目标回执。保留状态与锁文件。重新启动或重新加载时，本地快照版本必须递增。清单变更需重启，影响该服务管理的所有绑定。
