# Authorize methods and paths

After granting a code host, narrow an agent’s access to reading issues in one repository. This fragment belongs in `rules` for an ordinary run.

```json
{
  "domains": ["code.example.test"],
  "api": [{
    "host": "code.example.test",
    "allow": [{"method": "GET", "path_prefix": "/v1/repos/demo/issues"}]
  }]
}
```

## Test path boundaries

| Request | Result |
| --- | --- |
| `GET /v1/repos/demo/issues/42` | Pass |
| `GET /v1/repos/demo/issues-archive` | Deny because the prefix must end on a path segment |
| `POST /v1/repos/demo/issues` | Deny because the method lacks a grant |

Use `path` for a single exact resource. Checks run for every HTTP request and HTTP/2 stream. Matching is case-sensitive. Percent encoding, dot segments and repeated slashes in paths are rejected.

## Enforce business permissions upstream

Queries and request bodies are outside the match. The service must still verify resource ownership. With `api` enabled, the same rule set cannot grant raw TCP on 80 or 443. For managed services, the request must satisfy both the run rules and the service endpoint allowlist. See [multiple sites](../scenarios/multi-service.md).
