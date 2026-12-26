# 配置 HTTPS 检查与客户端信任

域名检查会建立两段 TLS 连接。来宾验证宿主签发的站点证书，宿主使用系统信任库按原始站名验证上游。纯 TCP 中继无需代理 CA。

## 选择信任范围

- **同域共用专用根。** 平台保管根私钥，每台宿主独立持有中间 CA 及其私钥。镜像只额外信任根公共证书。适合同域换机。
- **只信任当前宿主。** 先验证客户端支持非自签信任锚。换机或轮换时，在隔离期移除旧锚、安装新锚，检查旧链失败、新链成功。

管理面 mTLS 使用独立身份。应用自带证书库、证书固定和客户端证书认证需要单独验证。

## 核对节点签发授权

以下是宿主配置片段。平台先验证中间证书链和所属节点。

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

比对授权文件中的 `fingerprint`、`node`、`expires_at` 和 `revoked`。私钥仅允许 `0400` 或 `0600`。共享签发授权失效可能关闭同一进程的全部运行。轮换前确认影响范围和客户端信任版本。

[签发步骤、授权文件与轮换](https://github.com/gojue/AgentNetFence/blob/master/docs/deployment/issuer.md)
