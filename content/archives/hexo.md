---
title: "hexo博客搭建教程"
date: 2025-09-11T11:53:23+08:00
id: 97
author: "wangshengjj"
cover: "https://cos.wsjj.top/halo/11.jpg"
description: "hexo博客搭建教程仅供学习交流使用，如果侵犯到你的合法权利，请联系邮件删除，或评论。我将会在24h内删除。一、选择服务器和域名我这里用腾讯云服务器做演示服务器购买链接新用户可以选择45一年的轻量级服务器购买域名这里推荐购买.top和.cc的域名（主要是次年续费便宜）"
categories:
  - "default"
tags:
  - "hexo博客"
  - "服务器搭建"
---
# hexo博客搭建教程

**仅供学习交流使用，如果侵犯到你的合法权利，请联系邮件删除，或评论。我将会在24h内删除。**

## 一、选择服务器和域名

我这里用腾讯云服务器做演示

[服务器购买链接](https://cloud.tencent.com/act/pro/618season?channel=sp&fromSource=gwzcw.6633950.6633950.6633950&utm_medium=cpc&utm_id=gwzcw.6633950.6633950.6633950&bd_vid=11065626160413136653)

新用户可以选择45一年的轻量级服务器

![hexo01](https://cos.wsjj.top/halo/hexo01.png)

购买域名

[域名购买链接](https://cloud.tencent.com/act/domainsales?channel=sp&fromSource=gwzcw.6463875.6463875.6463875&utm_medium=cpc&utm_id=gwzcw.6463875.6463875.6463875&bd_vid=9026323095797005744)

这里推荐购买.top和.cc的域名（主要是次年续费便宜），可以根据自己网站的名称去选择注册

![hexo02](https://cos.wsjj.top/halo/hexo02.png)

## 二.开始部署服务器

来到腾讯云控制台

[点我跳转到腾讯云控制台](https://console.cloud.tencent.com/)

![hexo03](https://cos.wsjj.top/halo/hexo03.png)

#### 1.开始部署服务器

进入我们的服务器管理，选择“新建”后会跳转到新的页面（服务器创建过程中会慢一点，请耐心等待）

![hexo04](https://cos.wsjj.top/halo/hexo04.png)

![hexo05](https://cos.wsjj.top/halo/hexo05.png)

**设置防火墙规则（这一步非常重要！）**

>我们需要开放`8888`端口和`4000`端口

![hexo06](https://cos.wsjj.top/halo/hexo06.png)

**1.安装宝塔面板**

我们部署好服务器后，先更改服务器密码

![hexo07](https://cos.wsjj.top/halo/hexo07.png)

然后使用Windows自带的远程桌面工具，连接我们的服务器

![hexo08](https://cos.wsjj.top/halo/hexo08.png)

如果提示输入账号和密码，请按以下输入

```
用户：Administrator
```

```
密码：刚才我们已经改好的密码
```

我们去宝塔官网下载面板（选择Windows版）

[宝塔官网](https://www.bt.cn/new/download.html)

~~安装步骤省略~~

浏览器访问外网管理地址即可

![hexo09](https://cos.wsjj.top/halo/hexo09.png)

选择安装Nginx套件

![hexo10](https://cos.wsjj.top/halo/hexo10.png)

#### 2.安装nodejs和git

[nodejs下载地址](http://nodejs.cn/download/)

[git下载地址](https://git-scm.com/download/win)

**下载打开后，一直点下一步安装即可**

在桌面创建一个data文件夹，里面再创建一个名为blog的文件夹

我们右键，选择`git bash`

![hexo11](https://cos.wsjj.top/halo/hexo11.png)

依次输入以下代码（检查环境和版本）

```
node -v
```

```
npm -v
```

```
git -version
```

![hexo12](https://cos.wsjj.top/halo/hexo12.png)

#### 3.开始部署hexo博客

npm下载慢的话，可以下载淘宝下载源cnpm

```
npm install -g cnpm --registry=https://registry.npmmirror.com
```

**1.安装hexo**

```
npm install hexo-cli -g
```

或者

```
cnpm install hexo-cli -g
```

安装完成后可以选择使用hexo -v查看版本信息

**2.初始化**

```
hexo init
```

![hexo13](https://cos.wsjj.top/halo/hexo13.png)

**3.启动博客**

生成

```
hexo g
```

启动

```
hexo s
```

停止

**Ctrl+C**

**4.测试**

浏览器访问**服务器IP+4000端口**测试

![hexo14](https://cos.wsjj.top/halo/hexo14.png)

## 三、配置域名访问

1.首先你需要提前准备好一个域名（最好已经备过案的，否则只能等待备案完成后才能访问，备案期间只能使用IP+端口号访问！！！）

![hexo15](https://cos.wsjj.top/halo/hexo15.png)

![hexo16](https://cos.wsjj.top/halo/hexo16.png)

2.配置反向代理

![hexo17](https://cos.wsjj.top/halo/hexo17.png)

![hexo18](https://cos.wsjj.top/halo/hexo18.png)

**以上全部配置完成后，即可使用域名访问博客页面**

### 拓展1：配置SSL证书（https访问）

可以使用腾讯云一键注册一个ssl证书，添加到宝塔面板即可！

**下载的证书的时候，选择Nginx证书！！！**

![hexo19](https://cos.wsjj.top/halo/hexo19.png)

![hexo20](https://cos.wsjj.top/halo/hexo20.png)

### 拓展2：认识hexo博客基本操作

1. 生成：**hexo g**
1. 启动：**hexo s**
1. 清理：**hexo clean**
1. 建议每次修改操作之后，先依次运行**hexo clean**，然后再运行**hexo g**和**hexo s**

![hexo21](https://cos.wsjj.top/halo/hexo21.png)
