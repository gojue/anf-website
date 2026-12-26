# Configure HTTPS inspection and trust

Hostname inspection creates two TLS sessions. The guest verifies the host-issued site certificate. The host verifies the upstream using its system trust store and the original hostname. A direct TCP relay needs no proxy CA.

## Select the trust scope

- **A dedicated root per trust domain.** The platform controls the root key. Each host has its own intermediate CA and key. Add only the public root certificate to the image for migration within the domain.
- **Trust only the current host.** Check support for a non-self-signed trust anchor. During an isolated handoff or rotation, replace the old anchor and verify that the old chain fails and the new one succeeds.

Management mTLS uses separate identities. Test applications with custom trust stores, pinning or client authentication separately.

## Check host signing authorization

This fragment belongs in the host configuration. The platform first verifies the intermediate chain and host assignment.

```json
{
  "node": "node-a",
  "ca": {
    "cert": "/etc/anf/proxy/intermediate.pem",
    "key": "/etc/anf/proxy/intermediate.key",
    "trust": "/etc/anf/proxy/authorization.json"
  }
}
```

```sh
openssl x509 -in /etc/anf/proxy/intermediate.pem -outform DER | openssl dgst -sha256
```

Compare the digest with `fingerprint` and check `node`, `expires_at` and `revoked` in the authorization file. Use mode `0400` or `0600` for the key. Loss of shared signing authorization can close all runs in the process. Check affected runs and client trust versions before rotating.

[Issuance, authorization and rotation](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/issuer.md)
