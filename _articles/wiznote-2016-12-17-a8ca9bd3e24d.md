---
title: fpm与db连接 连接数
note_date: '2016-12-17'
note_date_source: wiznote_created_at
category: engineering
section: 工程与技术
tags:
- PHP
- 运行时与服务
- PHP-FPM
- MySQL
- 连接管理
topic: PHP
subtopic: 运行时与服务
permalink: "/blog/2016-12-17-php-fpm-database-connection-count/"
redirect_from: "/blog/wiznote-2016-12-17-a8ca9bd3e24d/"
discussion_term: blog/wiznote-2016-12-17-a8ca9bd3e24d/
render_with_liquid: false
---

``` php
1. 此种情况下，只看到一个mysql的连接

<?php
    $conn = new mysqli('127.0.0.1', 'test', 'test', 'test');

    sleep(5);
```

``` php
2. 此种情况下，看到二个mysql的连接。

<?php
    $conn = new mysqli('127.0.0.1', 'test', 'test', 'test');
    $conn2 = new mysqli('127.0.0.1', 'test', 'test', 'test');
    sleep(5);
```

``` php
3. 此种情况下，只看到一个mysql的连接
<?php
    $conn = new mysqli('127.0.0.1', 'test', 'test', 'test');
    $conn = new mysqli('127.0.0.1', 'test', 'test', 'test');
    sleep(5);
```

``` php
4. 此种情况下，看到一个到mysql的连接，但10s后，连接端口变化。
<?php
    $conn = new mysqli('127.0.0.1', 'test', 'test', 'test');
    sleep(10);
    $conn = new mysqli('127.0.0.1', 'test', 'test', 'test');
    sleep(5);
```

所以，真实情况是，每new一个mysqli，就会使fpm建立一个到mysql的连接。至于第三种情况只看到一个，是因为变量被重新复制后，原有连接被销毁。通过与第四种的对比即可发现。

另外，在cgi执行完的时候，所有到mysql的连接都会销毁。但是重新覆盖的情况，如第三种情况，会被直接销毁（应是变量的析构函数所做//todo）

这就是为什么对db进行单例化的意思，只是在一次cgi请求中，只产生一个mysql连接。否则每一次new，都会产生一个连接。

ps. new一个持久化连接也是一样的。多次new，就会有多个连接。唯一不同的是，cgi结束后，不会销毁连接。所以也要保证单例化

``` php
    $conn = new mysqli('p:127.0.0.1', 'test', 'test', 'test');
```
