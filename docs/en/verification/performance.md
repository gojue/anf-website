# Revocation under load and performance evaluation

Can the host revoke selected permissions when one sandbox exhausts its connection budget? Can a neighbor keep working? On December 25, 2026, the project ran three rounds with two Firecracker sandboxes on one host.

## At the connection limit

The experiment temporarily limited each run to four TCP connections. Sandbox A held two HTTP connections and two other TCP connections. Sandbox B kept exchanging requests over one HTTP connection.

- A fifth connection from A was refused. The target observed no corresponding new connection.
- Revoking A's site grant closed the two HTTP connections in each round. Its other two TCP connections returned the original IDs.
- All 24 exchanges from B produced target receipts. The recorded audit loss count was zero.

## Read the timing correctly

In the dual-address experiment, internal policy review, cleanup and installation took **41.037, 46.361 and 43.682 ms**. From the reload signal to the script observing the activation receipt, the corresponding intervals were **63.954, 63.723 and 64.083 ms**, including scheduling and log polling. Measure client-observed closure separately.

## Test your workload

Start with a direct connection baseline. Measure proxied HTTPS and managed SSE separately. Hold concurrency, response size and connection reuse constant. Record throughput, latency percentiles, time to first event and closure time for established connections after revocation. Count failures and timeouts separately. Three short runs cannot establish production capacity or tail latency.

[Experiment definitions](https://github.com/gojue/AgentNetFence/blob/master/e2e/lab/pressure.md) · [Two-guest results](https://github.com/gojue/AgentNetFence/blob/master/docs/development/testing.md#utm-ubuntu-双沙箱回归)
