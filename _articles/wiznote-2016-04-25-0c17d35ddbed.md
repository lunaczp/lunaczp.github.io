---
title: 图片缩放 imagecopyresampled
note_date: '2016-04-25'
note_date_source: wiznote_created_at
category: engineering
section: 工程与技术
tags:
- PHP
- 扩展与框架
- 图像处理
- GD
topic: PHP
subtopic: 扩展与框架
permalink: "/blog/2016-04-25-php-image-resampling/"
redirect_from: "/blog/wiznote-2016-04-25-0c17d35ddbed/"
discussion_term: blog/wiznote-2016-04-25-0c17d35ddbed/
render_with_liquid: false
---

<a href="http://php.net/manual/zh/function.imagecopyresampled.php" data-_src="http://php.net/manual/zh/function.imagecopyresampled.php">http://php.net/manual/zh/function.imagecopyresampled.php</a>

(PHP 4 \>= 4.0.6, PHP 5, PHP 7)

imagecopyresampled — 重采样拷贝部分图像并调整大小

bool imagecopyresampled ( resource `$dst_image` , resource `$src_image` , int `$dst_x` , int `$dst_y` ,int `$src_x` , int `$src_y` , int `$dst_w` , int `$dst_h` , int `$src_w` , int `$src_h` )

简单的示意图：

                  \$src_image                                   \$dst_image<br>+------------+---------------------------------+   +------------+--------------------+<br>\|            \|                                 \|   \|            \|                    \|<br>\|            \|                                 \|   \|         \$dst_y                  \|<br>\|            \|                                 \|   \|            \|                    \|<br>\|         \$src_y                               \|   +-- \$dst_x --+----\$dst_width----+ \|<br>\|            \|                                 \|   \|            \|                  \| \|<br>\|            \|                                 \|   \|            \|    Resampled     \| \|<br>\|            \|                                 \|   \|            \|                  \| \|<br>+-- \$src_x --+------ \$src_width ------+        \|   \|       \$dst_height             \| \|<br>\|            \|                        \|        \|   \|            \|                  \| \|<br>\|            \|                        \|        \|   \|            \|                  \| \|<br>\|            \|                        \|        \|   \|            \|                  \| \|<br>\|            \|                        \|        \|   \|            +------------------+ \|<br>\|            \|        Sample          \|        \|   \|                                 \|<br>\|            \|                        \|        \|   \|                                 \|<br>\|            \|                        \|        \|   \|                                 \|<br>\|       \$src_height                   \|        \|   \|                                 \|<br>\|            \|                        \|        \|   +---------------------------------+<br>\|            \|                        \|        \|<br>\|            \|                        \|        \|<br>\|            +------------------------+        \|<br>\|                                              \|<br>\|                                              \|<br>+----------------------------------------------+

那么实际应用呢。

一般情况下，图片缩放的场景

1\. 要求保持宽高比，那么只能指定宽高中的一项，另一项自动计算。

2\. 明确指定宽高，那么不能保证宽高比，因为不能保证指定的宽高和原始宽高成比例。

另外一些情况，

比如750x340，调整为750x460

这种要求一般是，既要保证宽高比，也指定了宽高，那么默认地，就允许裁切。因为不裁切，是不可能满足要求的。

那么，怎么裁切呢，如果场景中指定了裁切规则，比如，放大X倍，左边切掉xpx，下边切掉ypx。这种明确需求的，我们可以指定按规则，用画图函数直接画。

但如果没有明确指定呢，默认情况下，我们采用哪种切割方式比较合适的。

默认地，我们要保证缩放比，如果要切割，那么最好采取对称切割。

如例子：750x340 调整为750x460。如何按比例切割呢，其实有两种思路：

1\. 整体放大到x=750\*460/340 y=460,然后，左右各切掉 (x-750)/2

2\. 先左右切掉750\*(1-340/460)/2, 然后比例放大到750x460

使用1. 其实可以先生成一个x=750\*460/340 y=460的图片，然后执行切割操作。

使用2. 可以借助imagecopyresampled 直接实现。方法是，计算srcX srcY，（对应左右切割操作），然后调用imagecopyresampled就可以了。此例子中：

dst_x=0, dst_y=0

srx_x=750\*(1-340/460)/2, src_y=0

dst_w=750, dst_h=460

src_w=750\*340/460, src_h=340

补充2016/05/18

``` php
        //图片尺寸太小, 需要手动放大
        $dst_x = 0; 
        $dst_y= 0;
        $dst_w = Utility::DAILY_UGC_IMG_A_WIDTH;
        $dst_h = Utility::DAILY_UGC_IMG_A_HEIGHT;
        $ratio = Utility::DAILY_UGC_IMG_A_WIDTH / Utility::DAILY_UGC_IMG_A_HEIGHT;
        
        //垂直拉伸更多
        if ($info['width'] / Utility::DAILY_UGC_IMG_A_WIDTH >= $info['height'] / Utility::DAILY_UGC_IMG_A_HEIGHT) {
            $src_x = $info['width'] * (1 - $ratio)/2;
            $src_y = 0;
            $src_w = $info['width'] * $ratio;
            $src_h = $info['height'];
        } else {
            $src_x = 0;
            $src_y = $info['height'] * (1 - $ratio)/2;
            $src_w = $info['width'];
            $src_h = $info['height'] * $ratio;
        }
```

简单一点描述 300x300 放大到375x450

显然，高放大的更多。

1\. 先把375x450 等比例缩放到300以内。那么，此时高＝300，长＝(300x375/450)

2\. 这时候，就把300x300的图长左右截掉300(1-375/450)/2, 变成300\*375/450

3\. 这时候剩下的就是比例不变的图，再等比放大到375x450就ok了

Qa:

1\. 两种方法生成的图，是一样的吗？//todo
