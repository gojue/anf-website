# 复用沙箱镜像，分别授权

两台来自同一镜像的虚拟机可以拥有相同的 IP 和 MAC。用随包的 `slots.json` 验证，只有 `vm-a` 能连接内网数据库端口。

## 检查同一目标

```sh
for vm in vm-a vm-b
do
  ./anf decide --config examples/slots.json \
    --vm "$vm" --dst 10.60.1.10:6379
done
```

`vm-a` 返回 `allow_tcp`，`vm-b` 返回 `deny`。二者分别使用 `slot-a` 和 `slot-b`。每个槽位里的接口虽然都叫 `tap0`，却处在独立的网络命名空间中。示例按运行分开授权，正式部署还需由可信平台核对租户归属。

## 变更时保留对照组

在隔离测试环境里，给两个运行各保留一条不受变更影响的连接。收回 A 的数据库授权后，核对 A 失权的旧连接关闭且新连接被拒，其他获准连接仍可使用原连接编号。若整个运行换主，需要重新建连。

[运行身份](../features/isolation.md) · [撤权实测](../features/revocation.md) · [跨宿主恢复](../features/lifecycle.md)
