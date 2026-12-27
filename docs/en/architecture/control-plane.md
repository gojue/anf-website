# Confirm that a policy has taken effect

![Scheduler, Worker, policy controller and host traffic paths](/diagrams/agentnetfence-v2-architecture-en.svg)

## From creation to delivery

1. **Placement.** The scheduler submits `create` with a node, run ID and approved policy reference. A `202` response confirms that the controller persisted the operation.
2. **Registration.** The Worker boots the VM in isolation and registers it over the local socket. The host verifies its entry point and reports `ready`.
3. **Installation.** The node fetches its snapshot, checks ownership, expiry and local constraints, applies the rules and reports `applied`.
4. **Delivery.** The scheduler checks for `active` on the current operation, matching run, placement epoch, policy version and a live lease. The platform then verifies network and storage ownership.

## Read the versions separately

| Field | Question |
| --- | --- |
| `placement_epoch` | Which placement owns this sandbox? |
| `policy_version` | Which revision of the approval applies? |
| `generation` | How far has the node advanced through snapshots? |
| `installed` | Which rules are actually serving this run? |

An equivalent renewal can advance the snapshot generation while preserving the handler. Check controller receipts and live requests as well.

[Deploy the controller](../deployment/policy-server.md) · [The eight v2 endpoints](../reference/api.md)
