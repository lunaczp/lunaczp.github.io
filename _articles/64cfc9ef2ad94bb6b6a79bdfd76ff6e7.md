---
title: 关于VFS
note_date: '2023-06-01'
note_date_source: notion_created_at
category: engineering
section: 工程与技术
tags:
- Java
- MyBatis
source_url: https://lunaczp.notion.site/64cfc9ef2ad94bb6b6a79bdfd76ff6e7
topic: 编程语言
subtopic: Java
permalink: "/blog/2023-06-01-mybatis-virtual-file-system/"
redirect_from: "/blog/64cfc9ef2ad94bb6b6a79bdfd76ff6e7/"
discussion_term: blog/64cfc9ef2ad94bb6b6a79bdfd76ff6e7/
render_with_liquid: false
---

# 一句话

MyBatis的VFS是用来封装不同的底层文件系统。因为不同的执行/部署环境，可能获取问文件的方式不同。比如war包、jar包、Spring包（比如resource路径）。所以MyBatis允许用户自己指定VFS的是实现。

<p />

# MyBatis内置实现

```java
//org/apache/ibatis/io/VFS.java
public static final Class<?>[] IMPLEMENTATIONS = { JBoss6VFS.class, DefaultVFS.class };
```

# 与Spring的结合

```java

@Bean(name = "mysqlSSFactory")
    public SqlSessionFactory mysqlTypeSqlSessionFactory(@Qualifier("mysqlDS") DataSource sourceDataSource)
            throws Exception {
        final SqlSessionFactoryBean sessionFactory = new SqlSessionFactoryBean();

        sessionFactory.setDataSource(sourceDataSource);
        sessionFactory.setTypeHandlersPackage(HANDLER_PACKAGE);
        sessionFactory.setVfs(SpringBootVFS.class);
        sessionFactory.getObject().getConfiguration().setMapUnderscoreToCamelCase(true);

        return sessionFactory.getObject();
    }
```

<p />
