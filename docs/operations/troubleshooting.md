# 故障排查

先确认影响范围。单次请求失败时，检查[拒绝阶段](audit.md)。若同一节点的多个运行同时断流，优先核对共享签发授权、配置、进程和控制面连接。

## 按原因码定位

| `reason_code` | 先检查什么 |
| --- | --- |
| `DEFAULT_DENY` | 原始 IP、协议、端口及禁区 |
| `DOMAIN_NOT_ALLOWED` | 此次运行的域名权限和公私网分区 |
| `SNI_HOST_MISMATCH` | TLS 站名与当前请求的 Host 是否一致 |
| `DNS_ADDRESS_DENIED` | 全部候选地址是否在允许范围，是否命中禁区 |
| `API_NOT_ALLOWED` | 方法、规范路径、改写头与站点规则 |
| `CERT_VERIFY_FAILED` | 宿主的上游信任库、原始站名、证书有效期 |
| `RESPONSE_REJECTED` | 密钥回显、内容类型、响应模式与大小限制 |
| `POLICY_REVOKED` 或 `POLICY_EXPIRED` | 策略变更、租期、时钟和节点同步记录 |

## 控制器不可达

未完成准入的运行继续隔离。普通运行最多使用到原租约截止时间。环境绑定或 `online_only` 运行立即关流，需要新运行重新准入。恢复前保存原始检查点和回执，检查证书、节点归属和版本。不要清空状态或切换成直连。

[节点恢复说明](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/data-plane.md)
