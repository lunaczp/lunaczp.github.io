---
title: default_socket_timeout在OSX和linux的差异
note_date: '2018-03-19'
note_date_source: wiznote_created_at
category: engineering
section: 工程与技术
tags:
- PHP
- 运行时与服务
- Linux
- macOS
- 超时
- Socket
topic: PHP
subtopic: 运行时与服务
permalink: "/blog/2018-03-19-php-default-socket-timeout-macos-vs-linux/"
redirect_from: "/blog/wiznote-2018-03-19-28ced9bce9d4/"
discussion_term: blog/wiznote-2018-03-19-28ced9bce9d4/
render_with_liquid: false
---

# default_socket_timeout在OSX和linux的差异


## 发现的问题
```
<?php

    ini_set("default_socket_timeout", -1);

    $h = mysqli_connect("127.0.0.1",'youxin','youxin','test',3306);

    if ($h){

        echo "ok_1";

    }

    @mysqli_close($h);



```
在Mac OSX 10.13.2 (17C88)上执行，输出：
```
$  tmp php t.php

PHP Warning:  mysqli_connect(): (HY000/2002): Operation now in progress in /Users/example/tmp/t.php on line 3

PHP Stack trace:

PHP   1. {main}() /Users/example/tmp/t.php:0

PHP   2. mysqli_connect() /Users/example/tmp/t.php:3



Warning: mysqli_connect(): (HY000/2002): Operation now in progress in /Users/example/tmp/t.php on line 3



Call Stack:

    0.0003     230488   1. {main}() /Users/example/tmp/t.php:0

    0.0004     231088   2. mysqli_connect() /Users/example/tmp/t.php:3



```


在Centos7上执行，输出：
```
[root@jr-dev-57 tmp]# php t.php

ok_1

```


如果去掉`ini_set("default_socket_timeout", -1);`，则都正常。


## 分析
`Operation now in process`是操作系统定义的，对应的常量是`EINPROGRESS`，官方说明：
Ref:[Connect Man Page](http://man7.org/linux/man-pages/man2/connect.2.html)


```

EINPROGRESS
The socket is nonblocking and the connection cannot be completed immediately. It is possible to select(2) or poll(2) for completion by selecting the socket for writing. After select(2) indicates writability, use getsockopt(2) to read the SO_ERROR option at level SOL_SOCKET to determine whether connect() completed successfully (SO_ERROR is zero) or unsuccessfully (SO_ERROR is one of the usual error codes listed here, explain‐ ing the reason for the failure).

```
由上，估计是由于OSX在connect的时候返回了EINPROGRESS。
//todo verify


## 背景
- 新开发了binlog功能，本地测试，发现写入Kafka的数据不对。以为是代码问题，调试半天，依然不行。
- 切换到原有分支。 发现依然有问题，困惑
- 猜测是代码很早就有问题了，只是没发现，查看测试环境，同样的代码，没问题。
- 猜测是mysql版本问题，发现本地是mysql7，安装5.6，测试。
- 多版本mysql启动的时候，注意数据文件路径，和socket文件的配置，不要冲突。
- 成功启动mysql5.6，还是有问题。打开调试模式，发现错误“Operation now in process”。
- 跟踪，发现是mysql连接的时候出问题，导致后续读取不到数据库配置，最终导致Kafka内数据不全（需要根据数据库配置格式化，而数据库读取失败，导致格式化出问题）。
- 那么，为什么mysql 链接会出问题呢
- debug，以为是账号密码问题，发现不是。
- 跟踪，发现是设置了` ini_set("default_socket_timeout", -1);`了之后，mysql连接就会出错。
- 写脚本（文章最开头）验证，验证成功。
- 最终发现，这个配置项会导致OSX下，连接失败。Linux下无问题。


## 其他


- `ini_set("default_socket_timeout", -1);`本身是为了调整redis连接而加的，但影响了全局配置。redis的连接配置不超时，可使用`$this->_redis->setOption(\Redis::OPT_READ_TIMEOUT, -1);//不超时`
