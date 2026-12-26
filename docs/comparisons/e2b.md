# E2B 与 AgentNetFence

如果团队已经使用 E2B，先确认业务需要控制到哪一层。只限定首次连接的站点就够了吗？复用同一连接时，是否还要逐次检查 API 请求？

## 站名在哪里检查

按项目在 2026-12-24 对 E2B runtime `17530141eaf0` 的[源码审阅](https://github.com/gojue/AgentNetFence/blob/master/docs/comparisons/e2b.md)，内置出站白名单在 MicroVM 外执行。常规 HTTPS 域名规则查看 TLS 握手里的 SNI。按站点变换请求头另有 TLS 终止和客户端信任要求，变换规则本身不授予出站权限。

AgentNetFence 对进入域名代理的 HTTPS 请求逐条核验站名，可继续限制方法和路径。客户端须信任代理 CA。如果对同一目标先授予 TCP 直连，流量会直接中继。

## 回收权限时怎么验

项目核对的 [E2B 网络更新用例](https://github.com/e2b-dev/runtime/blob/d3dc195eefe49b7a2adff96baebe9099d4299399/packages/api/integration/internal/tests/api/sandboxes/sandbox_network_update_test.go#L361-L424)覆盖了暂停前更新的场景。仅凭该用例，仍无法确定暂停期间撤权再换主恢复的行为。

选型时，分别记录策略更新后的新请求、原 TCP 连接能否继续交换数据、暂停后恢复采用的策略版本。可参考 [AgentNetFence 的换主验收](../verification/recovery.md)。

以上是公开资料核对，未运行 E2B 实例。托管环境的实际版本和开关需另行确认。
