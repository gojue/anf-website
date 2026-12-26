# Reuse an image across tenants

Two VMs created from the same image may share the same guest IP and MAC. Use the bundled `slots.json` to verify that only `vm-a` can reach an internal database port.

## Check the same destination

```sh
for vm in vm-a vm-b
do
  ./anf decide --config examples/slots.json \
    --vm "$vm" --dst 10.60.1.10:6379
done
```

Expect `allow_tcp` for `vm-a` and `deny` for `vm-b`. The two slots, `slot-a` and `slot-b`, each contain a `tap0` in a separate network namespace. The example separates runs. A real deployment must also verify tenant ownership through the trusted platform.

## Keep a control group during changes

In an isolated lab, keep an unaffected connection open in each run. Revoke A’s database grant. Confirm that its old database session closes, a new one fails, and unaffected connections retain their original IDs. Moving an entire run to another host requires new connections.

[Run identity](../features/isolation.md) · [Revocation results](../features/revocation.md) · [Cross-host recovery](../features/lifecycle.md)
