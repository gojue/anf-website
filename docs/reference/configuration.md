# 本地快照配置

`--config` 指向本节点的完整 JSON 快照，最多 8 MiB。未知字段、重复键和 `null` 都会导致校验失败。以[三台 VM 示例](https://github.com/gojue/AgentNetFence/blob/master/examples/slots.json)为起点。

## 最小权限片段

下面是一个绑定里的 `rules` 字段。`internal` 需在顶层指定允许解析到的服务网段。只给文档站授权时，保持共享地址的 TCP 443 直连权限为空。

```json
{
  "rules": {
    "tcp": [],
    "domains": [],
    "internal_domains": ["docs.example.test"]
  }
}
```

## 常用字段

| 字段 | 用法 |
| --- | --- |
| `generation` | 正整数。重载和本地重启都必须高于已保存的版本 |
| `deny`、`internal` | 平台禁止目标、内网站点解析范围。网段声明本身不放行 |
| `bindings` | 必填数组。空数组关闭全部运行 |
| `vm`、`run`、`slot` | 绑定内的 VM、运行及独占入口。槽位含 netns、TAP、地址和端口 |
| `state`、`expires_at` | 默认 `active`，可用 RFC 3339 时间限制有效期 |
| `rules.domains`、`rules.internal_domains` | 公网、内网站名。`*.example.test` 不包含主域 |
| `rules.api` | 对已授权站点进一步限制方法和路径 |
| `services`、`credential_refs` | 节点受管服务与运行引用的别名 |
| `ca`、`http2` | 代理签发材料和默认关闭的 HTTP/2 支持 |

目录约束和共享模板见[完整配置契约](https://github.com/gojue/AgentNetFence/blob/master/CLI.md#配置契约)。[远程启动文件](../deployment/data-plane.md)采用另一套结构。
