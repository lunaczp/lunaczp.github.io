---
title: 如何在cli模式填充$_SERVER
note_date: '2016-10-27'
note_date_source: wiznote_created_at
category: engineering
section: 工程与技术
tags:
- PHP
- 运行时与服务
- CLI
- HTTP
topic: PHP
subtopic: 运行时与服务
permalink: "/blog/2016-10-27-populate-php-server-in-cli/"
redirect_from: "/blog/wiznote-2016-10-27-543badf5a0ce/"
discussion_term: blog/wiznote-2016-10-27-543badf5a0ce/
render_with_liquid: false
---

背景：

首次接触laravel的task schedule，文档说通过

``` sh
* * * * * php artistan schedule:run
```

可以让laravel的定时管理每分钟执行一次，这样由其管理的定时任务就会被每分钟遍历一次，以便判断是否执行。（因此使用laravel的任务管理，最小粒度是一分钟）

问题是，项目里的参数都是通过nginx传递给php-fpm的，可以在\$\_SERVER里读到。但是cli模式呢？

解决：

- 尝试php -d加参数，不行

- google artistan 如何加参数，信息很少，无解

- 感觉应该是php cli可以加参数，goolge php cli如何加参数，无解

- 回归，尝试直接在cli模式下，打印处理\$\_SERVER，看都包含什么

- ``` sh
  <?php
  var_dump($_SERVER)
  //output
  array(44) {
    'TERM_SESSION_ID' =>
    string(43) "w0t0p3:8466C52B-E858-46FA-B3F0-33E3B9D3520D"
    'SSH_AUTH_SOCK' =>
    string(51) "/private/tmp/com.apple.launchd.e9xYUE2xUO/Listeners"
    'Apple_PubSub_Socket_Render' =>
    string(48) "/private/tmp/com.apple.launchd.qSe1SP2NLi/Render"
    'COLORFGBG' =>
    string(3) "7;0"
    'ITERM_PROFILE' =>
    string(4) "MPro"
    'XPC_FLAGS' =>
    string(3) "0x0"
    'LANG' =>
    string(11) "zh_CN.UTF-8"
    'PWD' =>
    string(10) "/Users/nuc"
    'SHELL' =>
    string(8) "/bin/zsh"
    'SECURITYSESSIONID' =>
    string(5) "186a7"
    'TERM_PROGRAM_VERSION' =>
    string(6) "3.0.10"
    'TERM_PROGRAM' =>
    string(9) "iTerm.app"
    'PATH' =>
    string(147) "/usr/local/bin:/usr/local/sbin:/usr/bin:/bin:/usr/sbin:/sbin:/usr/local/opt/tomcat/libexec/bin:/Users/example/.composer/vendor/bin:/usr/local/bochs/bin"
    'COMMAND_MODE' =>
    string(8) "unix2003"
    'TERM' =>
    string(14) "xterm-256color"
    'HOME' =>
    string(10) "/Users/nuc"
    'TMPDIR' =>
    string(49) "/var/folders/86/gym069h93lg6h44txdsx3zbw0000gn/T/"
    'USER' =>
    string(3) "nuc"
    'XPC_SERVICE_NAME' =>
    string(1) "0"
    'LOGNAME' =>
    string(3) "nuc"
    'ITERM_SESSION_ID' =>
    string(43) "w0t0p3:8466C52B-E858-46FA-B3F0-33E3B9D3520D"
    '__CF_USER_TEXT_ENCODING' =>
    string(15) "0x1F5:0x19:0x34"
    'SHLVL' =>
    string(1) "1"
    'OLDPWD' =>
    string(10) "/Users/nuc"
    'ZSH' =>
    string(21) "/Users/example/.oh-my-zsh"
    'EDITOR' =>
    string(3) "vim"
    'PAGER' =>
    string(4) "less"
    'LESS' =>
    string(2) "-R"
    'LC_CTYPE' =>
    string(11) "zh_CN.UTF-8"
    'LSCOLORS' =>
    string(22) "Gxfxcxdxbxegedabagacad"
    'BXSHARE' =>
    string(28) "/usr/local/bochs/share/bochs"
    'DOSUTIL' =>
    string(24) "/Users/example/tools/os/util"
    'CPATH' =>
    string(18) "/usr/local/include"
    'JAVA_HOME' =>
    string(63) "/Library/Java/JavaVirtualMachines/jdk1.7.0_80.jdk/Contents/Home"
    '_' =>
    string(18) "/usr/local/bin/php"
    'PHP_SELF' =>
    string(9) "tmp/t.php"
    'SCRIPT_NAME' =>
    string(9) "tmp/t.php"
    'SCRIPT_FILENAME' =>
    string(9) "tmp/t.php"
    'PATH_TRANSLATED' =>
    string(9) "tmp/t.php"
    'DOCUMENT_ROOT' =>
    string(0) ""
    'REQUEST_TIME_FLOAT' =>
    double(1477565800.3603)
    'REQUEST_TIME' =>
    int(1477565800)
    'argv' =>
    array(1) {
      [0] =>
      string(9) "tmp/t.php"
    }
    'argc' =>
    int(1)
  }
  ```

- 震惊。。。原来，php cli会把环境变量注入到\$\_SERVER

- 解决方案即在眼前，把nginx需要传递的变量，都export出来，然后再执行

- ``` sh
  php artistan schedule:run
  ```

- 如果要持久化，可以直接export到当前用户的环境变量(~/.bashrc)，或者全局即可（/etc/bashrc)。

- //todo php 内核实现
