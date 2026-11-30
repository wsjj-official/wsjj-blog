---
title: "留言板"
url: "/message-board/"
description: "给我留言，或者通过邮件、GitHub 联系我。"
---

## 留言板

旧站的留言板基于 Twikoo 评论插件。迁移到 Hugo 之后，本站仍然是纯静态站点，留言方式有两种：

1. **邮件**：<2644373507@qq.com>
2. **GitHub Issue**：<https://github.com/wsjj-official/wsjj-blog/issues>

如果想恢复页面内嵌评论，在 `hugo.toml` 里把 `[params.twikoo]` 的 `enable` 改成 `true`，并填好 `envId` 即可，评论组件会挂载在本页与每篇文章下方。

> 提示：原留言板里的历史评论保存在旧站的 Twikoo 数据库中，迁移时需要单独导出导入。
