---
title: array_shift会改变索引
note_date: '2017-11-25'
note_date_source: wiznote_created_at
category: engineering
section: 工程与技术
tags:
- PHP
- 语言与编码
- 数组
topic: PHP
subtopic: 语言与编码
permalink: "/blog/2017-11-25-php-array-shift-reindexes-keys/"
redirect_from: "/blog/wiznote-2017-11-25-e2d1ab79e9ae/"
discussion_term: blog/wiznote-2017-11-25-e2d1ab79e9ae/
render_with_liquid: false
---

``` text
php > $a=[0,1,2];var_export($a);array_shift($a);var_export($a);
array (
  0 => 0,
  1 => 1,
  2 => 2,
)array (
  0 => 1,
  1 => 2,
)

php > $a=["m" => 0, 1=>1 ,2];var_export($a);array_shift($a);var_export($a);
array (
  'm' => 0,
  1 => 1,
  2 => 2,
)array (
  0 => 1,
  1 => 2,
)
```

也就是说，数字类型的索引，会被重新排序；或者说，数字类型的索引，本身就是没有key的，是按照顺序来计算key的。

另外，数字类型的索引，还会有截断的问题，如：

<https://stackoverflow.com/questions/11378998/issue-with-php-array-where-keys-are-large-integers>

PHP converts nummeric (so, float or integer) array indexes to integer:

``` text
ckruse@lin ~ $ php -r 'var_dump(array(1.2 => "a"));'
array(1) {
  [1]=>
  string(1) "a"
}
```

So if you have a very large array index, it will get converted to float by PHP when calculated and then back to integer when used as an index. This means that you get an integer overflow with to large indexes.

A solution can be to use string indexes:

``` text
ckruse@lin ~ $ php -r 'var_dump(array(((string)1.2) => "a"));'
array(1) {
  ["1.2"]=>
  string(1) "a"
}
```

Edit: Manual on <a href="http://php.net/manual/en/language.types.array.php" style="margin:0px;padding:0px;color:rgb(0, 89, 153);text-decoration:none;">http://php.net/manual/en/language.types.array.php</a> says:

Floats are also cast to integers, which means that the fractional part will be truncated. E.g. the key 8.7 will actually be stored under 8.
