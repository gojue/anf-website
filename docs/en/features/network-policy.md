# Network policy order

TCP and hostname permissions are additive. To decide whether HTTPS site restrictions will apply, first check for a direct grant on the destination address and port.

## Trace a connection

1. Confirm that the run is eligible. Reject an original destination in a forbidden range such as platform `deny`, a restricted relay or a reserved host address.
2. Check `rules.tcp`. When address and port match, the host relays arbitrary application bytes to that endpoint.
3. Without a direct grant, a run with domain rules may enter HTTP or HTTPS inspection on port 80 or 443. The host checks the name, any API restrictions and the resolved addresses.
4. Reject an unmatched request or a failed check. Inspection failure never triggers a direct retry.

## Check the decision

In [slots.json](https://github.com/gojue/AgentNetFence/blob/master/examples/slots.json), `vm-a` can receive `allow_tcp` for `10.60.1.10:6379` and `allow_domain` for its docs request. The first grant covers an endpoint. The database still authenticates clients.

For site filtering, exclude any TCP grants covering the shared endpoint, including wider network prefixes. Verify the result with the [domain exercise](../scenarios/domains.md).
