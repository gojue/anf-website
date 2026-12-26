# E2B and AgentNetFence

Do you need to constrain the initial connection to a site, or check every API request sent over a reused connection? This distinction helps teams already using E2B decide what to verify.

## Where hostname checks happen

The project's [review of E2B runtime](https://github.com/gojue/AgentNetFence/blob/master/docs/comparisons/e2b.md) at `17530141eaf0` on December 24, 2026 located the built-in outbound allowlist outside the MicroVM. Ordinary HTTPS domain filtering inspects SNI during the TLS handshake. Per-host header transforms have separate TLS termination and client trust requirements. A transform alone grants no outbound access.

AgentNetFence checks the hostname on each HTTPS request that reaches the domain proxy. You can also constrain the method and path. Clients must trust the proxy CA. A direct TCP grant for the same endpoint takes precedence and relays the connection directly.

## What to check after revocation

The [E2B network update test](https://github.com/e2b-dev/runtime/blob/d3dc195eefe49b7a2adff96baebe9099d4299399/packages/api/integration/internal/tests/api/sandboxes/sandbox_network_update_test.go#L361-L424) reviewed by the project covers an update before suspension. It leaves open what happens if access changes during suspension and the sandbox resumes on another host.

Check new requests, data exchange over the original TCP connection and the policy version after resume separately. See [how AgentNetFence tested recovery](../verification/recovery.md).

The review used public materials only. The project did not run an E2B instance or verify the managed fleet's build and feature flags.
