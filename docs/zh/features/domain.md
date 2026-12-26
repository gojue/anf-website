# 域名白名单与 DNS

在 `rules.domains` 登记公网站点，在 `rules.internal_domains` 登记内网站点。顶层 `internal` 声明内网地址范围，单独声明网段不会放行其中的端口。

## 精确站名与通配符

| 配置 | 覆盖 | 不覆盖 |
| --- | --- | --- |
| `example.test` | `example.test` | `api.example.test` |
| `*.example.test` | `api.example.test`、`v2.api.example.test` | `example.test` |
| `*.svc.example.test` | `build.svc.example.test` | `build.example.test` |

通配符也覆盖将来新增的子域。只给受控域名使用通配符。受管凭据和委托出口要求精确站名。

## 地址校验

宿主会重新解析站名。整组地址都必须符合分区和平台规则，且至少有一个可用的 IPv4。即使有一个可用地址，另一个候选落入禁区时也会拒绝整组。获准的 DNS 应答不会自动生成 TCP 许可。

启用 `slot.dns` 后，网关对通过检查的 A 查询返回一个 IPv4，TTL 为 0。已授权站名的 AAAA 查询返回空答案。设置网关与配置内外网独立上游解析器是两个步骤。参阅[DNS 分区和故障切换](https://github.com/gojue/AgentNetFence/blob/master/docs/features/policy.md)。
