# 让编程助手下载依赖

包管理器可能先查询索引，再从另一个域名下载文件。先在受控环境记录这两类请求，确认哪些站点和路径由可信仓库维护。

## 给读取操作授权

假设内部团队经营两个使用公网地址的示例站点。把以下内容作为普通运行的 `rules` 片段，部署时换成实际站点和路径。下载客户端需信任代理 CA。

```json
{
  "domains": ["packages.example.test", "files.example.test"],
  "api": [
    {"host": "packages.example.test", "allow": [{"method": "GET", "path_prefix": "/index"}]},
    {"host": "files.example.test", "allow": [{"method": "GET", "path_prefix": "/releases"}]}
  ]
}
```

`GET /index/tool` 可通过索引站点的请求检查，`POST /index/tool` 会被拒绝。若客户端会先发送 `HEAD`，核对需求后为指定前缀单独添加该方法。

## 下载仍然失败时

1. 查看锁文件、重定向地址与[审计记录](../features/audit.md)。确认缺失的是域名、方法还是路径。
2. 对需要转义字符的包名，先核对[路径限制](../features/api-policy.md)。可使用内部镜像提供规范路径。
3. 单独验证包签名或锁文件摘要。即便来源获准，安装脚本仍共享 Agent 的权限。
