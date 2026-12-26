# HTTP/2 and gRPC

For request-level authorization on a multiplexed connection, set `"http2": true` at the top level of the host configuration. It defaults to off. Changing it rebuilds listeners and sessions, so plan for reconnects.

## Negotiation and authorization

- The domain proxy negotiates with the client using TLS ALPN. Clients offering only HTTP/1.1 can keep using that protocol.
- Each h2 stream checks `:authority` against the connection’s SNI, evaluates the current policy and DNS answers, and uses its own upstream TLS connection.
- Upstream failure to negotiate h2 returns 502. Cleartext h2c, CONNECT and cross-site reuse are unsupported. Direct TCP relay bypasses stream inspection.

## gRPC and diagnostics

Ordinary gRPC forwarding preserves message framing and trailers. The proxy does not interpret protobuf business semantics. Managed credential injection excludes gRPC.

A client connection supports up to 32 concurrent streams. Use `connection_id` for the parent and `request_id` for individual streams. Revoking the entire host closes the parent and its streams. [Protocol limits and tests](https://github.com/gojue/AgentNetFence/blob/master/docs/features/protocols.md)
