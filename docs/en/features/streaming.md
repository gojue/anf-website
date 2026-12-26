# Inspect SSE streams

Model clients benefit from early delivery. The `sse-v1` contract reads events separated by blank lines and flushes each cleared event. Upstreams must return HTTP 200 with uncompressed `text/event-stream`.

## When a key spans two events

1. If a text delta ends in a possible prefix of the injected credential, the proxy holds the event and subsequent events.
2. When new content rules out a match, it delivers buffered events in order.
3. If continuous fragments form the full key, it discards buffered content and interrupts the response. Events already delivered remain visible. On HTTP/2 only the affected stream resets.

The check covers consecutive model text and selected tool and reasoning deltas. Arbitrary encodings or reassembly across different channels may evade detection.

## Test the client

Each event is limited to 256 KiB. Pending events are bounded by 512 KiB and 2,048 events. Connections last up to 15 minutes. Check both completion signals and read errors. A stream may log `managed_response_denied` after a 200 response. See the [model example](../scenarios/model.md) and [event tests](https://github.com/gojue/AgentNetFence/blob/master/internal/proxy/sse_test.go).
