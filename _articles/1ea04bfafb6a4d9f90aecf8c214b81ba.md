---
title: Mac命令行修改密码
note_date: '2023-08-23'
note_date_source: notion_created_at
category: engineering
section: 工程与技术
tags:
- macOS
source_url: https://lunaczp.notion.site/1ea04bfafb6a4d9f90aecf8c214b81ba
topic: 系统与网络
subtopic: 操作系统
permalink: "/blog/2023-08-23-change-macos-password-in-terminal/"
redirect_from: "/blog/1ea04bfafb6a4d9f90aecf8c214b81ba/"
discussion_term: blog/1ea04bfafb6a4d9f90aecf8c214b81ba/
render_with_liquid: false
---

旧版mac，管理员账号命令行可以直接修改任意用户密码，不需要旧密码，新版不行，需要旧密码。

```java
# 第一步
sudo passwd userX
(old)
(new)
(retry new)
# 第二步，更新钥匙串
sudo set-keychain-password [-o oldPassword] [-p newPassword] [keychain]
sudo security set-keychain-password /Users/zhangpeng1/Library/Keychains/login.keychain -o x -p y
```

<p />
