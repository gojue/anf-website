# 对比依据与取样方法

项目于 2026-12-25 静态审阅了三个上游项目的 88 个公开文件，整理出 296 条参考样本，用于设计自身验收场景。**项目未执行这 296 条上游用例。** 样本数量不能用来计算产品通过率或性能排名。

## 读懂证据范围

| 证据 | 能回答的问题 |
| --- | --- |
| 产品文档 | 作者描述了哪些配置语义、限制和前置条件？ |
| 固定版本的实现与测试源码 | 指定分支怎样做决策，测试期望哪些结果？ |
| AgentNetFence 实验记录 | 在记录的环境、版本和样本下实际观察到了什么？ |

“未核实”表示公开材料尚不足以判断。只有明确写出限制或有对应反例时，才对该场景作否定判断。采用不同部署模式、版本或功能开关后需重新核对。

## 公开资料对应的版本

- E2B 的 12 月 24 日架构审阅对应 [runtime 17530141eaf0](https://github.com/e2b-dev/runtime/tree/17530141eaf09b873dd3fe0707398891fb44c063)。次日测试取样对应 [runtime d3dc195eefe4](https://github.com/e2b-dev/runtime/tree/d3dc195eefe49b7a2adff96baebe9099d4299399) 和 [SDK 3b5bddd7d9c4](https://github.com/e2b-dev/E2B/tree/3b5bddd7d9c47439c782a8e32d32eaf6b977c5d4)。
- [OpenSandbox ed8ad962402c](https://github.com/opensandbox-group/OpenSandbox/tree/ed8ad962402ccd741ca5f2050742c902ccaba7cf) 的容器路径与 Fast Sandbox 路径分别审阅。
- [CubeSandbox bdba5535bc39](https://github.com/TencentCloud/CubeSandbox/tree/bdba5535bc397a8a46521450d732bd4036ab7f6c) 的节点全局规则、沙箱规则和应用代理分别核对。

[取样说明](https://github.com/gojue/AgentNetFence/blob/master/e2e/comparisons/network-e2e.md) · [历史样本](https://github.com/gojue/AgentNetFence/blob/master/e2e/comparisons/network-e2e.json) · [测试映射](https://github.com/gojue/AgentNetFence/blob/master/e2e/comparisons/coverage.json) · [后续复核](https://github.com/gojue/AgentNetFence/blob/master/e2e/comparisons/roadmap-e2e.md)
