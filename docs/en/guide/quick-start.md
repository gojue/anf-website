# Quick start

A documentation site and an admin console share one IP. Check that the agent can reach only the documentation site. This exercise needs no root privileges, secrets or running sandbox.

## Verify the Linux package {#_1-verify-the-linux-package}

Run `uname -m`. Download `SHA256SUMS` and **one** archive from the [latest release](https://github.com/gojue/AgentNetFence/releases/latest). Choose `linux-amd64` for `x86_64` or `linux-arm64` for `aarch64` and `arm64`. Place both files in an otherwise empty directory and run these commands there.

```sh
sha256sum --check --ignore-missing SHA256SUMS &&
tar -xzf agentnetfence-*-linux-*.tar.gz &&
cd agentnetfence-*-linux-*/ &&
./anf preview --config examples/slots.json
```

Look for `OK` from the checksum tool. Find `vm-a` in `bindings` and check its `domains` list. The entry for `docs.example.test` has `internal` set to `true`. For macOS, start with a [source build](./installation.md).

## Change only the hostname {#_2-change-only-the-hostname}

Run this loop from the extracted directory. Both requests use the same sandbox, destination, simulated DNS answer and path.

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

## Read the decision field {#_3-read-the-decision-field}

| Hostname | Expected decision | Reason |
| --- | --- | --- |
| `docs.example.test` | `allow_domain` | The run can use this host, and the address falls within the approved internal range |
| `admin.example.test` | `deny` | This run has no grant for the admin site |

`offline: true` means the CLI evaluated the supplied addresses. It made no upstream connection, verified no certificates and left networking untouched. If a custom policy returns `allow_tcp`, check whether it grants port 443 on the shared IP directly. See [restricting sites on one IP](../scenarios/domains.md).
