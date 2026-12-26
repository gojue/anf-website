# Call a model while the host holds the key

Use [credentials.json](https://github.com/gojue/AgentNetFence/blob/master/examples/credentials.json) to evaluate a streaming model request. Its `llm` service accepts only `POST /v1/chat/completions` on `llm.example.test`. The host uses an `Api-Key` header and checks responses under `sse-v1`.

## Test the endpoint

```sh
./anf decide --config examples/credentials.json \
  --vm vm-a --dst 8.8.8.8:443 --answers 8.8.8.8 \
  --domain llm.example.test --method POST \
  --path /v1/chat/completions
```

Expect `await_service_check`. The service still requires online verification. Changing only the method to `GET` yields `deny`. Neither invocation reads a real credential or contacts a server.

## Connect a real model

- Configure the actual hostname, endpoint, credential file and response mode on the host. Have the guest trust the proxy CA. Verify that your SDK can send requests without a real API key.
- Include `"stream": true` in the request. The endpoint must return uncompressed `text/event-stream`. A managed host uses a single response mode for the run.
- Check the first event, completion marker and read errors. The model service enforces model selection, cost and account permissions.

See [credential injection](../features/credentials.md) and [stream checks](../features/streaming.md).
