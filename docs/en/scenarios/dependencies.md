# Let a coding agent download dependencies

A package manager may query an index and then download files from another hostname. Record both operations in a controlled environment. Identify the sites and paths owned by the trusted registry.

## Grant read access

This `rules` fragment targets two example sites with public addresses in an ordinary run. Substitute the registry’s real hosts and paths. The client must trust the proxy CA.

```json
{
  "domains": ["packages.example.test", "files.example.test"],
  "api": [
    {"host": "packages.example.test", "allow": [{"method": "GET", "path_prefix": "/index"}]},
    {"host": "files.example.test", "allow": [{"method": "GET", "path_prefix": "/releases"}]}
  ]
}
```

The index rule accepts `GET /index/tool` and rejects `POST /index/tool`. If your client sends `HEAD` first, confirm that requirement and add a separate entry for the relevant prefix.

## Diagnose a failed download

1. Compare the lockfile, redirect destinations and [audit records](../features/audit.md). Identify the missing hostname, method or path.
2. Check [path restrictions](../features/api-policy.md) for package names that rely on escaping. A private mirror can expose canonical paths.
3. Verify signatures or lockfile digests independently. Installation scripts from an allowed registry still share the agent’s permissions.
