---
title: "$,doller sign 转义 单引号 双引号"
note_date: '2017-01-06'
note_date_source: wiznote_created_at
category: engineering
section: 工程与技术
tags:
- 编程语言
- Shell
- 字符转义
- SSH
topic: 编程语言
subtopic: Shell
permalink: "/blog/2017-01-06-shell-dollar-sign-escaping-and-quoting/"
redirect_from: "/blog/wiznote-2017-01-06-8fd5bea4f7f0/"
discussion_term: blog/wiznote-2017-01-06-8fd5bea4f7f0/
render_with_liquid: false
---

问题背景：ssh执行远程命令，报错

``` sh
➜  ~ ssh user@1.1.1.1 -p1111 "cd backup;ls -tc *.gpg|sed -n '6,$p'"
```

``` sh
sed：-e 表达式 #1，字符 2：意外的“,”
```

看着，应该是\$引起的。可是

1.  我明明用的是 sed -n '6,\$p'，加了单引号，应该 是把它转义了的。

2.  本地执行，或者直接在远程终端执行，都是可以的。只有本地用ssh直接执行远程命令的时候有问题。

分析，应该是这种方式没有正确地解析\$符号。

一步步解构。

``` sh
ssh user@ip -pport "echo $PATH"
```

打印出了path变量，但是，但是，打印出的是本地的path。也就是说，在把命令发到ssh远端之前，\$PATH已经被本地shell解析过了！

那么问题就在这里了。在本地shelll下，再执行整条语句之前，shell会执行变量替换，其中就包括\$。之后，才会执行整条语句。也就是说

``` sh
echo $PATH
```

执行的时候，shell是先替换\$PATH，成

``` sh
echo /usr/local/bin:...
```

然后在执行这一条echo语句。

那么如何禁止本地shell转义呢。反斜杠或者单引号。

``` sh
echo '$PATH'//输出$PATH
echo \$PATH //输出$PATH
```

知道了这个问题后，我们再回过头看ssh

``` sh
ssh user@ip -pport "echo $PATH"
```

这条语句会先\$PATH解析替换，然后再把命令发到远端。最终的结果是，会在远程终端执行，然后输出本地的PATH变量

那么再看

``` sh
ssh user@ip -pport "echo \$PATH"
```

<div>
<p>这会输出啥呢？答案是，echo \$PATH，会先把先解析成echo $PATH，发到远端，然后远程执行，最终输出的就是远程的PATH变量。</p>
</div>

那么再看

``` sh
ssh user@ip -pport 'echo $PATH'
```

输出结果同上一个。

那么再看

``` sh
ssh user@ip -pport 'echo \$PATH'
```

结合了单引号和反斜杠，会输出什么呢。

答案是，会输出\$PATH这几个字符。

因为本地shell看到'号后，不会解析内部数据，直接把内容发到远端。所以远程shell执行的是

<div>
<p>echo \$PATH，最终会输出$PATH这几个字符</p>
</div>

另外一个需要注意的是

``` sh
echo "'$PATH'"
```

这个会输出什么呢。shell会首先看到"，然后对内部的字符串进行解析，注意，即使这时候内部有',它也仅仅是一个普通字符了（shell只会按照最外层的"或者'来判断是否要解析内部字符串。也就是说单引号或啥双引号的特殊作用仅仅限于外层，不会嵌套起作用）。所以，\$PATH还是会被解析。最终输出的结果是

``` sh
'/usr/local/bin:...'
```

注意到前后的单引号被原样输出了。

那么

``` sh
echo '"$PATH"'
```

呢，答案很简单了，会输出

``` sh
"$PATH"
```

注意前后的引号

结合这些来看，我们就知道，问题的本质是在发送到远程之前，解析后的命令是什么，那么在远程执行的命令就是什么。依照这一点，我们来解决最初的问题

``` sh
 ssh user@1.1.1.1 -p1111 "cd backup;ls -tc *.gpg|sed -n '6,$p'"
```

显然这个会报错，因为本地shell解析后是

``` sh
cd backup;ls -tc *.gpg|sed -n '6,'
```

注意因为最外层是双引号，所以内层的引号没起作用，\$p被解析成了''（空字符串），而这个语句会报

``` sh
sed：-e 表达式 #1，字符 3：意外的“,”
```

有了上面的知识，我们可以尝试这么用

``` sh
ssh user@1.1.1.1 -p1111 "cd backup;ls -tc *.gpg|sed -n '6,\$p'"
//本地shell解析后，发送到远程的命令是：
cd backup;ls -tc *.gpg|sed -n '6,$p'
```

或者

``` sh
ssh user@1.1.1.1 -p1111 'cd backup;ls -tc *.gpg|sed -n 6,\$p'

//本地shell解析后，发送到远程的命令是：

cd backup;ls -tc *.gpg|sed -n 6,\$p
```

甚至

``` sh
sh user@1.1.1.1 -p1111 "cd backup;ls -tc *.gpg|sed -n 6,\\\$p"
//本地shell解析后，发送到远程的命令是：
cd backup;ls -tc *.gpg|sed -n 6,\$p
```

本地解析

<div>
<p>    转义\\为\,</p>
</div>

<div>
<p>    转义\$p为$p</p>
</div>

<div>
<p>最终生成\$p,发送到远程。</p>
</div>

都是可以的，目的就是为了使远程的命令是下面合法的格式的一种

``` sh
sed -n '6,$p'
sed -n 6,\$p
```

总结：

- 抓住本质，本质是shell的特殊字符解析规则。

  - \$ \是特殊字符

  - ''内不解析特殊字符, ""内解析

  - '',“” 只在最外层起作用。嵌套时，内层的'或者"都作为普通字符。

  - shell执行时候，会先尝试解析特殊字符，替换后再执行命令。

延伸：

- shell会不会多次替换。替换一次后，生成的变量也是一个特殊变量

- ``` sh
  export B=H
  echo $PAT$B// H
  echo ${PATH$B} // zsh: bad substitution
  echo ${PATH${B}} // zsh: bad substitution

  //貌似是不行zsh bash都试了
  ```
