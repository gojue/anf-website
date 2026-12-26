# 预览变更与分批发布

在 Linux 发行包目录用 `jq` 创建一份候选快照。这个例子只对临时文件操作，撤销 `vm-a` 对数据库端口的授权，并把该授权分给 `vm-c`。

## 先撤权，再扩权

```sh
work="$(mktemp -d)"
jq '.generation = 3 |
    .bindings[0].rules.tcp[0] as $grant |
    del(.bindings[0].rules.tcp[0]) |
    .bindings[2].rules.tcp = [$grant]' examples/slots.json > "$work/next.json"

./anf diff --config examples/slots.json --candidate "$work/next.json"
./anf batch --config examples/slots.json --candidate "$work/next.json" \
  --vms vm-a --out "$work/first.json"
./anf check --config "$work/first.json"
```

差异中应看到 A 移除、C 新增 `10.60.1.10:6379`。第一批只撤销 A 的权限，产生第 2 版。C 的放行留到第 3 版。先选 C 会推迟撤权，工具将拒绝生成。

## 如何发布到实际节点

- 本地模式下，先在可信目录复核完整快照和版本。`anf update` 只对既有运行更新文件。`published` 后由编排器向已确认的服务实例发送 SIGHUP，再检查 `active`、实际连接与审计。
- 远程模式由审批方更新目录并提高 `policy_version`。不要对远程节点套用本地增量文件。
- 共享解析、模板、禁区等变更需整体发布。中间版本失败时停止后续批次，保留已生效的撤权并提高修复版本。

[使用历史观测进行试运行](https://github.com/gojue/AgentNetFence/blob/master/docs/features/rollout.md)
