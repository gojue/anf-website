# Deployment checklist

Start with control of the network outside the sandbox. An application account on a managed platform can evaluate policies offline. Live enforcement requires cooperation from the operator.

## Verify the environment

- **Trusted host.** The operator controls Linux network namespaces, TAP, nftables, TPROXY and policy routing, and can verify the VM process.
- **Dedicated entry point.** Give each run its own entry point. Close alternate interfaces, bridge and NAT paths before startup. Release the guest only after confirming the rules took effect.
- **Protocols.** Transparent interception covers IPv4 TCP. The DNS gateway handles a limited set of UDP queries. General UDP, QUIC and IPv6 traffic are outside this scope.
- **Certificate trust.** Clients must trust the proxy CA for HTTPS request inspection. TCP relay needs no proxy certificate and provides no hostname or API inspection.

## Decide how credentials will work

A [managed run](../features/credentials.md) can access only its bound HTTPS sites. If a workflow also needs a direct database connection, move database work to a separately authorized run.

## Plan acceptance tests

The project has exercised Firecracker in a lab. Other VMMs, containers, real E2B clusters and production scale require separate validation. Measure handshake latency, time to first SSE event, concurrency and revocation time with your own workload. See the [test records](https://github.com/gojue/AgentNetFence/blob/master/docs/development/testing.md).
