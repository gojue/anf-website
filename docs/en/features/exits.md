# Fixed egress and delegated reads

By default the host dials the destination directly. Configure `exits` when a service expects a specific source address or only approved read URLs should be accessible. Assign exactly one exit to each active run.

## Choose a mode

| Mode | Purpose | Check |
| --- | --- | --- |
| `direct` | Bind outbound connections to a local address | `source` must exist in the exit network namespace. Host routing provides interface isolation |
| `delegate` | Read text from registered HTTPS targets | Run `anf-exit` on the same trusted host. Both processes verify the exact URL and address |

Each exit binds `node`, `vm` and `run`. The run cannot outlive its exit. The host selects the exit locally. Before granting raw TCP, consider whether that endpoint can relay traffic elsewhere.

## Limits of delegated reads

The delegate accepts HTTP/1.1 GET or HEAD over HTTPS 443 without a body, query or credentials. Redirects must stay on the same host and IP with every path approved. Delivery is restricted to eligible 200 plain-text responses up to 256 KiB. A failure has no direct fallback.

An offline `await_exit_check` still requires verification. Compare `exit` and `peer` with the destination receipt. See [exit configuration](https://github.com/gojue/AgentNetFence/blob/master/docs/features/exits.md).
