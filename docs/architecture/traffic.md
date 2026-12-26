# 一条请求如何走出沙箱

![从独占 TAP 到宿主代理和目标服务](/diagrams/agentnetfence-architecture.svg)

## 先看原始地址和端口

沙箱的流量从独占 TAP 进入对应的网络命名空间。nftables 检查来源和协议，TPROXY 与策略路由把 TCP 交给专属监听器，保留原始目标。

1. 宿主先核对运行状态和平台禁区。禁区内的地址无法靠域名规则放行。
2. 若目标匹配 IP 和 TCP 端口许可，宿主直接中继。该连接可携带任意应用数据。
3. 未命中直连许可时，HTTP 80 和 HTTPS 443 可继续检查站名。其他未授权目标默认拒绝。

## 再看域名和请求

宿主重新解析站名，核验全部候选地址，并逐请求检查站名及可选的方法和路径限制。HTTPS 还需要[客户端信任代理证书](../deployment/issuer.md)。受管站点通过上游验证后才会获得对应凭据。

假设 `docs.example.test` 和 `admin.example.test` 都指向示例地址 `10.60.1.20`。在 `slots.json` 中，`vm-a` 可访问文档站，不能访问管理后台。**若额外放行该地址的 TCP 443，两个站点将共享直连权限。** 保留域名隔离时要检查重叠网段。

[查看判定示例](../reference/cli.md) · [策略执行顺序](https://github.com/gojue/AgentNetFence/blob/master/docs/features/policy.md)
