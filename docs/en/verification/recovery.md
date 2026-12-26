# Reauthorization after a host move

Suppose a site grant changes while a sandbox is suspended. The resumed task needs its saved state and the current access policy. Check run identity, certificate trust and target receipts independently.

## Two-host experiment

On December 25, 2026, the project ran five lifecycle cases using two independent UTM Ubuntu ARM64 hosts, Firecracker v1.19.0 and a simulated Go scheduler.

| Path | Cases | Acceptance criteria |
| --- | --- | --- |
| Save memory on A and resume on B | 2 | Same guest boot ID, new run identity and issuing chain |
| Save the data disk on A and cold boot on B | 2 | New guest boot ID, persistent marker still readable |
| Destroy while paused | 1 | B stays idle and a later resume is rejected |

Each move path covered both a shared root CA and trust limited to one host. All five cases passed, including four actual host moves.

## Before and after takeover

- **Warm-up.** Until the old lease and clock margin elapsed, B received only `warm` state without application rules or credentials. The entry point dropped warm-up probes.
- **Activation.** The installation receipt had to match the new ownership epoch and updated policy. The authorized site remained accessible. The revoked site received no new connection or application request.
- **Destruction.** A further resume failed. Both hosts could read only empty grants.

The lab scheduled one logical sandbox at a time. Actual E2B integration, storage isolation for cloud images across physical machines and production scale remain unverified.

[Acceptance record](https://github.com/gojue/AgentNetFence/blob/master/docs/development/testing.md#v2-双宿主生命周期验收) · [Two-host lab prerequisites](https://github.com/gojue/AgentNetFence/blob/master/e2e/lab/cluster/README.md)
