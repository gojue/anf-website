# Domain decisions and TCP revocation

## Two domains on one IP

Run this from the extracted Linux release directory. The sandbox, address, port, method and path stay the same. Only the hostname changes. `--answers` supplies simulated DNS results. No request reaches the target.

```sh
for host in docs.example.test admin.example.test
do
  echo "$host"
  ./anf decide --config examples/slots.json \
    --vm vm-a --dst 10.60.1.20:443 \
    --domain "$host" --answers 10.60.1.20 \
    --method GET --path /
done
```

The [example policy](https://github.com/gojue/AgentNetFence/blob/master/examples/slots.json) grants `vm-a` internal domain access to the documentation site alone. Expect `allow_domain` for `docs.example.test` and `deny` for `admin.example.test`. If you see `allow_tcp`, look for a direct TCP grant covering the address and port.

## Check continuity during revocation

A separate Linux ARM64 experiment on December 25, 2026 used two simulated VMMs and real TCP. The runs shared guest addresses but had dedicated network entry points. The target assigned a unique ID to each new connection.

| Group | Before | After revoking TCP 6379 for A |
| --- | --- | --- |
| A on port 6379 | 8 connections | All closed and a new attempt never reached the target |
| A on port 6380 | 6 connections | Original IDs returned |
| All connections for B | 12 connections | Original IDs returned |

The target's cumulative count stayed at 26 accepted connections. In a separate two-guest Firecracker regression, automatic interception passed 53 baseline checks. A new process reusing an old slot needed a fresh grant before it could connect.

[Linux experiment](https://github.com/gojue/AgentNetFence/blob/master/docs/development/testing.md#linux-接管与撤权验证记录) · [Two-guest lab](https://github.com/gojue/AgentNetFence/blob/master/e2e/lab/README.md)
