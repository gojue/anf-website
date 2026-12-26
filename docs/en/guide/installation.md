# Download and install

Start with `anf` and the bundled `examples/` directory. You can evaluate a policy from a working directory without installing a system service.

## Linux releases

Select the archive for your CPU and `SHA256SUMS` from the [same release](https://github.com/gojue/AgentNetFence/releases/latest). Follow the [verification steps](./quick-start.md). Keep the `VERSION` file to identify the build when reporting problems.

| Executable | Role |
| --- | --- |
| `anf` | Preview policies, evaluate decisions and run the host proxy |
| `anf-policy` | Distribute and revoke policies in remote mode |
| `anf-ingress` | Publish a sandbox service to approved clients |
| `anf-exit` | Handle delegated HTTPS reads for registered targets |

If the checksum tool finds no matching file, check the archive name and release. If a checksum fails, stop and obtain a trusted archive and checksum file before extracting.

## macOS and source builds

Install Git and Go 1.26 or later. The first build may download Go dependencies.

```sh
git clone https://github.com/gojue/AgentNetFence.git
cd AgentNetFence
go build -mod=readonly -o ./anf ./cmd/anf
./anf preview --config examples/slots.json
```

Once the command prints JSON containing `bindings`, [compare two domains](./quick-start.md). macOS supports offline evaluation. Live interception requires a [compatible Linux host](./requirements.md).
