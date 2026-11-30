---
title: "把石蒜模拟器搬进你自己的网页内"
date: 2025-09-11T11:53:29+08:00
id: 687
author: "wangshengjj"
cover: "https://cos.wsjj.top/halo/sakana01.png"
description: "把石蒜模拟器搬进你自己的网页内"
categories:
  - "我的水货"
  - "杂谈"
  - "技术"
tags:
  - "sakana"
  - "石蒜模拟器"
  - "莉可丽丝"
---
# 把石蒜模拟器搬进你自己的网页内

### 大佬开源`Github`项目地址：https://github.com/dsrkafuu/sakana-widget/

### 话不多说直接上效果图

![sakana02](https://cos.wsjj.top/halo/sakana02.png)

![sakana03](https://cos.wsjj.top/halo/sakana03.png)

### 上代码

>**在`head`或者`body`标签内随便插入即可**

```
<!--石蒜模拟器-->
<style>
  #sakana-widget {
    display: none;	#不显示
  }
  @media only screen and (min-width: 768px) {	#控制仅在PC端显示
    #sakana-widget {
      display: block;
      position: fixed;
      left: -25px;
      bottom: 0;
    }
  }
</style>

<div id="sakana-widget"></div>

<script>
  function initSakanaWidget() {
    new SakanaWidget().mount('#sakana-widget');
  }
</script>

<script
  async
  onload="initSakanaWidget()"
  src="https://cdn.jsdelivr.net/npm/sakana-widget@2.3.1/lib/sakana.min.js"
></script>
```

>**下面你的代码没有显示限制，`PC端`和`移动端`都可显示**

```
    <!--石蒜模拟器-->
    <div id="sakana-widget"></div> 
    <style>
    #sakana-widget {
      position: fixed;
      right: 0px;
      bottom: 50px;
    }
  </style>
  <script>
    function initSakanaWidget() {
      new SakanaWidget().mount('#sakana-widget');
    }
  </script>
  <script
    async
    onload="initSakanaWidget()"
    src="https://cdn.jsdelivr.net/npm/sakana-widget@2.3.1/lib/sakana.min.js"
  ></script>
```
