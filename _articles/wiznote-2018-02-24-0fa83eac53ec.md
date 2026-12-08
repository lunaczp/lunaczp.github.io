---
title: c listen accept
note_date: '2018-02-24'
note_date_source: wiznote_created_at
category: engineering
section: 工程与技术
tags:
- 系统与网络
- 网络与安全
- TCP
- Socket
- C
topic: 系统与网络
subtopic: 网络与安全
permalink: "/blog/2018-02-24-c-socket-listen-and-accept/"
redirect_from: "/blog/wiznote-2018-02-24-0fa83eac53ec/"
discussion_term: blog/wiznote-2018-02-24-0fa83eac53ec/
render_with_liquid: false
---

当server调用`listen`的时候，server就开始监听对应端口了。此时client端就可以`connect`了，并可以连接成功。
注意，此时可以有多个client连接server，都可以成功建立tcp连接。用`lsof`查看，可以看到`ESTABLISTED`的连接。但是所有连接的数据通信都没有被处理，也就是说，此时client可以发送数据，但是server不会处理。


当server调用`accept`，操作系统会从上面连接的队列里拿出第一个返回给server。server拿到连接后，就可以和该client通信。典型地：


_方法一_
- server while循环。
    - `accept`一个连接，和client读写，关闭连接。
    - 直到队列里所有连接处理完，server调用`accept`会阻塞，直到有新的连接到来，被操作系统唤起。



这种方法下，假如某个请求处理耗时长，那么后面的请求都会阻塞在队列内，无法被处理。



\_方法二\_

\- server while循环。

    - \`accept\`一个连接，

    - \`fork\`子进程，和client读写，关闭连接。

    - 直到队列里所有连接处理完，server调用\`accept\`会阻塞，直到有新的连接到来，被操作系统唤起。

此种方法，把具体的交互留给子进程，父进程只负责接收和分发连接。这样提高并发，且不会因为某个请求耗时而影响其他进程。

\

\_其他\_

以上是传统方法，目前常用的是通过\`epoll\`等异步IO。注册事件，然后异步等待事件。

\
