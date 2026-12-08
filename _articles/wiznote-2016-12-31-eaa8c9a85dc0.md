---
title: 变量作用域与文件包含
note_date: '2016-12-31'
note_date_source: wiznote_created_at
category: engineering
section: 工程与技术
tags:
- 编程语言
- C
- 作用域
- 文件包含
topic: 编程语言
subtopic: C
permalink: "/blog/2016-12-31-c-variable-scope-and-file-inclusion/"
redirect_from: "/blog/wiznote-2016-12-31-eaa8c9a85dc0/"
discussion_term: blog/wiznote-2016-12-31-eaa8c9a85dc0/
render_with_liquid: false
---

c的变量，如果不在任何函数内部，则为全局变量。任何地方可以访问。文件包含的情况下也可以，因为文件包含是在预处理阶段完成的，数据简单的文本替换。

那么问题来了，包含文件的时候，如果重复包含了怎么弄。因为一般都是include头文件，而头文件内是函数声明，外部变量声明，甚至是变量定义。如果是重复包含，一定会爆语法错误。

通常做法是头文件统一加上ifndef define endif。这样可以保证头文件只会被加载一次。

ps，c的static声明，反而限定了变量值作用在当前文件（如果不在任何函数内部的话。）在函数内部，则静态作用域，限定在函数内部。

而面向对象语言的static，一般是类静态常量，或者函数内（静态作用域）。

ps. c可以多次声明，只能一次定义。参见

    <http://stackoverflow.com/questions/496448/how-to-correctly-use-the-extern-keyword-in-c>

<http://www.geeksforgeeks.org/understanding-extern-keyword-in-c/>
