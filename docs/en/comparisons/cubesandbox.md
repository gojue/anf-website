# CubeSandbox and AgentNetFence

Evaluate network policy and the application proxy separately. On December 25, 2026, the project reviewed public CubeSandbox materials and tests at `bdba5535bc39`. It did not execute the upstream suite.

## When an idle connection closes

The [CubeSandbox network policy guide](https://github.com/TencentCloud/CubeSandbox/blob/bdba5535bc397a8a46521450d732bd4036ab7f6c/docs/guide/network-policy.md) cited by the project describes reevaluation when an established connection sends another packet. The [policy update tests](https://github.com/TencentCloud/CubeSandbox/blob/bdba5535bc397a8a46521450d732bd4036ab7f6c/tests/e2e/sdk_compat/cases/network/test_policy_update.py#L159-L225) cover revoked and retained sessions.

If you require proactive cleanup of idle sessions, measure the time from policy installation to peer closure. For retained sessions, verify that a new exchange returns the original connection ID. AgentNetFence reviews each established connection when permissions change within a run. See the [26-connection experiment](../verification/network.md).

## What happens after injection

The [project comparison](https://github.com/gojue/AgentNetFence/blob/master/README.md) records API restrictions and credential injection in CubeEgress. The linked [layer 7 proxy test](https://github.com/TencentCloud/CubeSandbox/blob/bdba5535bc397a8a46521450d732bd4036ab7f6c/tests/e2e/sdk_compat/cases/network/test_l7_egress.py#L169-L194) observes an injected value in an echo response. This assertion applies to that test case alone.

For model access, use a synthetic secret to [check JSON bodies and split SSE events](../verification/credentials.md).
