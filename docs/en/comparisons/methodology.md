# Evidence and sampling methods

On December 25, 2026, the project reviewed 88 public files from three upstream projects. It catalogued 296 reference cases to inform its own acceptance tests. **The project did not execute those 296 upstream cases.** Counts of reference cases cannot establish a product pass rate or performance ranking.

## What each source establishes

| Evidence | Question it can answer |
| --- | --- |
| Product documentation | What configuration behavior, limits and prerequisites do the authors describe? |
| Pinned source and tests | How does this code path make a decision and what do the tests expect? |
| AgentNetFence experiment records | What did the team observe in the stated environment, version and sample? |

“Unverified” means the evidence leaves the question open. A negative finding needs an explicit limitation or a counterexample for that scenario. Check again when deployment modes, versions or feature flags change.

## Source revisions

- E2B's December 24 architecture review covered [runtime 17530141eaf0](https://github.com/e2b-dev/runtime/tree/17530141eaf09b873dd3fe0707398891fb44c063). The next day's test sample covered [runtime d3dc195eefe4](https://github.com/e2b-dev/runtime/tree/d3dc195eefe49b7a2adff96baebe9099d4299399) and [SDK 3b5bddd7d9c4](https://github.com/e2b-dev/E2B/tree/3b5bddd7d9c47439c782a8e32d32eaf6b977c5d4).
- For [OpenSandbox ed8ad962402c](https://github.com/opensandbox-group/OpenSandbox/tree/ed8ad962402ccd741ca5f2050742c902ccaba7cf), container and Fast Sandbox paths were reviewed separately.
- For [CubeSandbox bdba5535bc39](https://github.com/TencentCloud/CubeSandbox/tree/bdba5535bc397a8a46521450d732bd4036ab7f6c), the review separated node-wide rules, sandbox policy and the application proxy.

[Sampling notes](https://github.com/gojue/AgentNetFence/blob/master/e2e/comparisons/network-e2e.md) · [Historical sample](https://github.com/gojue/AgentNetFence/blob/master/e2e/comparisons/network-e2e.json) · [Test mapping](https://github.com/gojue/AgentNetFence/blob/master/e2e/comparisons/coverage.json) · [Follow-up review](https://github.com/gojue/AgentNetFence/blob/master/e2e/comparisons/roadmap-e2e.md)
