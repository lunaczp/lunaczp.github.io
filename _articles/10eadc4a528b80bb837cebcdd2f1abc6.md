---
title: 特殊的key命名：iId无法被绑定，Jackson和lombok的命名差异
note_date: '2024-09-27'
note_date_source: notion_created_at
category: engineering
section: 工程与技术
tags:
- Java
source_url: https://lunaczp.notion.site/10eadc4a528b80bb837cebcdd2f1abc6
topic: 编程语言
subtopic: Java
permalink: "/blog/2024-09-27-jackson-and-lombok-property-naming/"
redirect_from: "/blog/10eadc4a528b80bb837cebcdd2f1abc6/"
discussion_term: blog/10eadc4a528b80bb837cebcdd2f1abc6/
render_with_liquid: false
---

# 问题

一个springboot web项目，post请求，controller层映射请求对象，<code>iId</code>字段为null（springboot默认用的Jackson解析http json请求 ）

<p />

要映射的object

```javascript
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class LineRequest {
    private Long iId;           
    private Integer idxId;  
```

请求

```json
{
    "iId":1,
    "idxId":2
}
```

结果

```json
LineRequest(iId=null, idxId=2)
```

问题

- <code>iId</code>赋值失败

<p />

如果请求改为<code>iid</code>，反而成功

```json
LineRequest(iId=1, idxId=2)
```

如果加<code>@JsonProperty</code> 是可以解决的，问题是，默认情况下，为什么不行呢？

# 追踪

- （感觉和大小写有关系，和lombok或jackson实现有关）
- 加setIId方法，断点，看调用栈来反向trace，看初始化流程
  - 了解了lombok的操作流程（因为不太熟悉，所以要熟悉下）
  - 以为是idea的lombok插件问题 ，换成 mvn打包运行，依然有问题。看到最终生成的method 是<code>setIId</code>，<code>getIId</code>
- 正向看set流程
  - 发现jackson在赋值的时候，没有找到<code>iId</code>，所以没赋值
    - <code>com.fasterxml.jackson.databind.deser.impl.MethodProperty#deserializeAndSet</code>

  
![image.png](</media/10eadc4a528b80bb837cebcdd2f1abc6/ac3d20aae9-image.png>)

- 再往前，看为什么<code>beanProperties</code>没有<code>iId</code>
  - 发现初始化的时候，jackson感知到了<code>iId</code>，但最后又被删除了
    - \_addFields添加了<code>iId</code>
    - \_addMethods，在添加getIId（lombok生成）过程中，动态添加了filed <code>iid</code>(注意是小写)
      - \_addMethods会把getter/setter绑定到对应的field
        - 对应getIId这个例子，他拿到了<code>iid</code>，动态添加到了fields中，并把getIId，绑定到了iid上。
        - setIId类似
    - \_removeUnwantedProperties，又把<code>iId</code>去掉了，因为找不到他的getter/setter，而错误的<code>iid</code>保留了
    - 错误的<code>iid</code>是怎么得到的：
      - <code>com.fasterxml.jackson.databind.introspect.POJOPropertiesCollector#_addGetterMethod</code>
      - <code>com.fasterxml.jackson.databind.util.BeanUtil#legacyManglePropertyName</code>
      - getPlayTimes，得到playTime
      - getIId，得到<code>iid</code>，实际LineRequest定义的是<code>iId</code>
        - 看到这个代码，注释里写只小写第一个字符，但实际把前两个I都小写了。

      
![image.png](</media/10eadc4a528b80bb837cebcdd2f1abc6/ac8cd35bff-image.png>)


  
![image.png](</media/10eadc4a528b80bb837cebcdd2f1abc6/5e3676b175-image.png>)


# 结论

- 所以
  - 为什么传的iId，映射不到。
    - 因为jaskson在映射时候，props中只有<code>iid</code>，没有<code>iId</code>（原因同上，正确的<code>iId</code>被移除了）
      - 当入参是<code>iId</code>, jackson映射不上，所以最终是null
  - 为什么传的<code>iid</code>，反应映射上了正确的<code>iId</code>
    - 因为jackson在映射时候，props中有<code>iid，</code>且绑定了<code>iId</code>的getter/setter（<code>getIId，setIId</code>）
      - 当入参是<code>iid</code>，jackson反而调用到了正确的setter，给<code>iId</code>赋值了

# 追问

<i>这是bug还是特性？</i>

翻jackson项目文档和github，找到了类似的issue：<link-preview url="/blog/2024-09-27-jackson-and-lombok-property-naming/" source="https://github.com/FasterXML/jackson-databind/issues/2859" />

作者的说明：

- 是因为lombok和jackson实现细节的差异，不算是bug
- 解决方案
  - 方案一：开启<code>MapperFeature.USE_STD_BEAN_NAMING</code>
  - 方案二：使用<code>@JsonProperty</code>


> Try enabling <code>MapperFeature.USE_STD_BEAN_NAMING</code>: that should prevent lower-casing of multiple upper-case characters.
> 
> However: I am not sure your example is quite complete, there is probably matching get method?
> 
> If that does not work, you will need to add <code>@JsonProperty</code> annotation.



> At this point I am not sure there is anything to change: original example seems to use Lombok so I do not know what kind of underlying class is being generated, but I suspect it is simply due to the way Lombok generates getter/setter names.
> 
> Will close: may be reopened with a reproduction that does not use Lombok (use of Lombok in general is fine, but it can not be used for test).


<p />

测试：

- 关于<code>MapperFeature.USE_STD_BEAN_NAMING</code>
  - 测试后，映射的时候，拿到的不再是错误的<code>iid</code>，但是是错误的<code>IId</code>，也不行。

  
![image.png](</media/10eadc4a528b80bb837cebcdd2f1abc6/8dcec91bc2-image.png>)


  
![image.png](</media/10eadc4a528b80bb837cebcdd2f1abc6/635b763280-image.png>)

- 最终，使用<code>JsonProperty</code> 来兼容这种细节差异

# 资料

- <link-preview url="/blog/2024-09-27-jackson-and-lombok-property-naming/" source="https://github.com/FasterXML/jackson-databind/issues/2859" />
- <link-preview url="/blog/2024-09-27-jackson-and-lombok-property-naming/" source="https://github.com/FasterXML/jackson-databind/issues/3538" />

<p />
