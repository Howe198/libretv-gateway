# LibreTV 点播源聚合网关

把 17 个苹果CMS 采集接口合成一个标准苹果CMS 接口，让只支持「单条接口地址」的 App 也能一次用上全部源。

## 部署到 Cloudflare Pages

1. 打开 https://dash.cloudflare.com ，注册 / 登录
2. 左侧 **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
3. 授权 GitHub，选择本仓库 `libretv-gateway`
4. 构建设置：
   - Framework preset: `None`
   - Build command: **留空**
   - Build output directory: `/`
5. 点 **Save and Deploy**，等 1 分钟左右
6. 得到地址 `https://xxxx.pages.dev`

## 使用

App 的「接口地址」填：

```
https://xxxx.pages.dev/api.php/provide/vod
```

或直接填 `https://xxxx.pages.dev`（代码拦截所有路径）。

## 支持的参数

| 参数 | 示例 | 说明 |
|---|---|---|
| ac=videolist&wd=关键词&pg=1 | `?ac=videolist&wd=流浪地球&pg=1` | 按片名搜索，返回全字段 |
| ac=detail&ids=ID | `?ac=detail&ids=12345` | 查详情，并发问所有源取命中 |

## 内含的源

红牛、非凡×3、百度云、天堂、量子、豪华、360、创享、速播、猫眼、最大、金鹰、极速、无尽、天堂1(IP)

## 已知限制

- 详情请求会并发问全部 17 个源，单次约 3 秒
- 多个源有相同 `vod_id` 时会返回多条，App 一般取第一条
- 某个源挂了不影响整体，只是少几条结果
- 首页列表按 300 条封顶，避免响应过大
