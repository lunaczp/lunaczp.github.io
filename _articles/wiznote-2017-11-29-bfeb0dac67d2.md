---
title: binlog读取，偏移的记录问题
note_date: '2017-11-29'
note_date_source: wiznote_created_at
category: engineering
section: 工程与技术
tags:
- 数据库
- MySQL
- Binlog
- 偏移量
topic: 数据库
subtopic: MySQL
permalink: "/blog/2017-11-29-mysql-binlog-reader-offsets/"
redirect_from: "/blog/wiznote-2017-11-29-bfeb0dac67d2/"
discussion_term: blog/wiznote-2017-11-29-bfeb0dac67d2/
render_with_liquid: false
---

当做binlog读取的时候，需要记录偏移量，以便下次读取时候继续。

需要注意的是，一个操作（更新一行），会产生5条binlog_event，当持久化下一个要处理的偏移的（下次启动要处理的偏移）时候，不能记录数据event（比如update_rows event）的偏移。

<img src="/media/wiznote-2017-11-29-bfeb0dac67d2/18259667740a7f40b8a708be.png" data-border="0" />否则的话，当下次启动，读取第一个事件是update_rows，无法处理，因而解析binlog需要table_map事件。也就是说这种情况下，应该记录的偏移至少是table_map的。

实际上，是因为，一个update操作，会对应5条event，这5条是统一的，应该一起处理。
