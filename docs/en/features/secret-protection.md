# Block secrets echoed in responses

An upstream debug response can expose authentication data even when the host stores the key. Set `response` to choose what the sandbox may receive. Each managed site uses one contract per run.

## Choose a response contract

| Mode | Use case | Accepted response |
| --- | --- | --- |
| `ack-v1` | Confirm a submission | Empty 204 or a fixed-length 200 containing exactly `ok` |
| `api-v1` | Read tickets and issues | Up to 1 MiB of UTF-8 JSON or plain text, checked in full before delivery |
| `sse-v1` | [Stream model output](./streaming.md) | Uncompressed HTTP 200 event stream |

`api-v1` checks for the injected value in headers, body and decoded JSON keys and values. A match blocks the complete response and returns 502. Compression, redirects and incompatible formats can also trigger rejection.

## Respond to a 502

Look up the request ID in [audit records](./audit.md) to locate the failure. If a ticket creation request reached the service, check its status before retrying. Filtering cannot cover arbitrary encodings, reassembly across fields or unrelated newly issued tokens. Review the upstream response schema before granting access.
