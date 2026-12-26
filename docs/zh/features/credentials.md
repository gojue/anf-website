# 按站点注入凭据

在宿主上为每个站点建立独立服务记录，绑定 `vm`、`run`、精确站名、权限范围、私有凭据文件和响应模式。运行的 `credential_refs` 引用这些记录。先用 `./anf preview --config examples/credentials.json` 核对映射。

## 凭据何时进入请求

宿主验证站点和接口权限，完成服务检查、上游地址和 TLS 证书核验后，才读取对应文件。它会清除客户端自带的认证信息并按 `injection` 重建请求头。

| 设置 | 写入的头 |
| --- | --- |
| `bearer` 或省略 | `Authorization`，Bearer 令牌 |
| `x-api-key` | `X-API-Key` |
| `api-key` | `Api-Key` |

## 轮换与限制

凭据文件由可信系统签发并保管，权限为 `0400` 或 `0600`。轮换时在同一私有目录原子替换。新请求读取新值，已发送请求仍以原值检查响应。详见[文件字段](https://github.com/gojue/AgentNetFence/blob/master/docs/features/credentials.md)。

受管运行要求 `online_only` 和有限的有效期，只开放绑定的 HTTPS 443 站点。禁止同时使用裸 TCP、通配符或委托出口。需要直连数据库的任务请放到其他运行。
