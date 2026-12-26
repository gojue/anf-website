# Allow docs and isolate the admin console

Suppose two sites share `10.60.1.20:443`. A direct TCP grant to that endpoint would carry data for either site. Keep HTTPS hostname inspection in the path to grant access to the documentation site alone.

## Inspect the sample policy

[slots.json](https://github.com/gojue/AgentNetFence/blob/master/examples/slots.json) declares `10.60.0.0/16` as internal. The only entry in `rules.internal_domains` for `vm-a` is `docs.example.test`. Its TCP grants cover other endpoints and exclude this shared address and port.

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

The docs site yields `allow_domain`. The admin console yields `deny`. The hostname is the only change across the two requests.

## Validate live traffic

Use your own test sites and a client that trusts the proxy CA. Check the receipt at the docs site and verify the admin service received no corresponding application request. A rejection at the DNS gateway may produce only a DNS audit event. See [audit fields](../features/audit.md) and [domain resolution](../features/domain.md).
