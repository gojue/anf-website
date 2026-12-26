# 按方法与路径授权

允许访问代码站后，可以继续把 Agent 的权限收窄到读取指定仓库的 Issue。以下是普通运行的 `rules` 片段。

```json
{
  "domains": ["code.example.test"],
  "api": [{
    "host": "code.example.test",
    "allow": [{"method": "GET", "path_prefix": "/v1/repos/demo/issues"}]
  }]
}
```

## 测试路径边界

| 请求 | 规则结果 |
| --- | --- |
| `GET /v1/repos/demo/issues/42` | 通过 |
| `GET /v1/repos/demo/issues-archive` | 拒绝，前缀须在路径段边界结束 |
| `POST /v1/repos/demo/issues` | 拒绝，方法未授权 |

只允许单个资源时，请使用 `path` 精确匹配。每个 HTTP 请求和每条 HTTP/2 流都重新检查。方法和路径区分大小写。路径中的百分号编码、点段和重复斜杠会被拒绝。

## 谁决定业务权限

查询参数和正文不参与授权，资源归属仍交给上游服务核验。启用 `api` 后，同一组规则禁止透传 TCP 80 或 443。另配受管服务时，运行规则与服务端点白名单取交集。参阅[多站点场景](../scenarios/multi-service.md)。
