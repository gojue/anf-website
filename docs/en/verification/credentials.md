# Verifying injection and secret echoes

Observe both ends. The service must receive its assigned credential, while the sandbox client should see only responses that pass inspection. Use an isolated loopback target and synthetic secrets. Keep the assertion results without recording secret values.

## Buffered responses

The [API loopback cases](https://github.com/gojue/AgentNetFence/blob/master/internal/proxy/api_tls_test.go) cover HTTP/1.1, HTTP/2, grant scope and credential rotation. The `api-v1` contract buffers eligible JSON or plain text. If the response headers, body or decoded JSON keys or values contain the injected secret, expect `502` with no body prefix delivered.

## Streaming responses

The [SSE loopback cases](https://github.com/gojue/AgentNetFence/blob/master/internal/proxy/sse_tls_test.go) check three behaviors.

1. The upstream waits until the client reads a safe initial event before sending more. This verifies early delivery.
2. Rotate the synthetic secret midstream. The original request must still be checked against the secret it used.
3. Split that secret across consecutive events. Verify that the proxy holds suspicious fragments, interrupts the affected stream when an echo matches and lets unrelated HTTP/2 streams complete.

Events already delivered cannot be recalled. Arbitrary encodings, newly issued tokens and reconstruction across channels exceed this evidence. If the proxy blocks a response to a write, check the upstream result before retrying.

[Full response contract](https://github.com/gojue/AgentNetFence/blob/master/docs/features/credentials.md)
