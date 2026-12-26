# CubeSandbox 与 AgentNetFence

两套方案都值得按网络策略和应用层代理两部分分别评估。项目于 2026-12-25 查阅了 CubeSandbox 的公开资料和 `bdba5535bc39` 版本的测试代码，未运行其测试套件。

## 空闲连接何时关闭

按项目引用的 [CubeSandbox 网络策略说明](https://github.com/TencentCloud/CubeSandbox/blob/bdba5535bc397a8a46521450d732bd4036ab7f6c/docs/guide/network-policy.md)，已有连接的后续发包会触发复核。[策略更新用例](https://github.com/TencentCloud/CubeSandbox/blob/bdba5535bc397a8a46521450d732bd4036ab7f6c/tests/e2e/sdk_compat/cases/network/test_policy_update.py#L159-L225)同时关注失权会话和保权会话。

如果业务要求撤权时主动清理空闲连接，请记录从策略生效到对端关闭的时间，并在仍获准的连接上核对原始连接编号。AgentNetFence 更新同一运行的权限时会逐连接复核。[查看 26 条连接实验](../verification/network.md)

## 密钥注入后还要检查什么

项目整理的[对比表](https://github.com/gojue/AgentNetFence/blob/master/README-zh_hans.md#同类沙箱防火墙对比)列出了 CubeEgress 的 API 限制与凭据注入。所引[七层代理用例](https://github.com/TencentCloud/CubeSandbox/blob/bdba5535bc397a8a46521450d732bd4036ab7f6c/tests/e2e/sdk_compat/cases/network/test_l7_egress.py#L169-L194)允许从回显结果观察注入值。该断言只适用于这个用例。

需要保护模型密钥时，建议再用合成密钥检查 JSON 正文和 SSE 分段输出。详见[凭据验证](../verification/credentials.md)。
