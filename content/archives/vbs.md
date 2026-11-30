---
title: "关闭VBS（基于虚拟化的安全性）教程"
date: 2025-11-18T15:17:06+08:00
id: a4614eb3-67f3-4da7-9dfe-6a90d0cb6aec
author: "wangshengjj"
cover: "https://cos.wsjj.top/halo/jsiDRNxzSfNyP64A4FO1LAb7454bacbb2c5cf6df320d86adcfdb33.jpeg"
description: "关闭VBS（基于虚拟化的安全性）教程 你的Windows11可能丧失了10%-11%的性能，或者你在开开心心装完VMware workstation后突然弹出的虚拟机未能启动，而感到疑惑。明明你没有启用Hyper-V或你已经启用过但已经关闭了，都无济于事，本教程将带你一如何快速关闭所谓的VBS(基于"
categories:
  - "我的水货"
  - "技术"
tags:
  - "ji-yu-xu-ni-hua-de-an-quan-xing"
  - "vbs"
---
# 关闭VBS（基于虚拟化的安全性）教程

你的`Windows11`可能丧失了`10%-11%`的性能，或者你在开开心心装完`VMware workstation`后突然弹出的虚拟机未能启动，而感到疑惑。明明你没有启用`Hyper-V`或你已经启用过但已经关闭了，都无济于事，本教程将带你一如何快速关闭所谓的`VBS(基于虚拟化的安全性)`

>**在教程开始前，请确认您已经在`BIOS`中关闭了`安全启动`，本文默认您已经关闭了该功能！**

## 一、查询是否启用了VBS（基于虚拟化的安全性）

`开始菜单`—`搜索`—`运行`—`msinfo32`

或`Win+R`输入`msinfo32`

查看是否启动了VBS（基于虚拟化的安全性）

![vbs01](https://cos.wsjj.top/halo/vbs01.png)

## 二、关闭VBS（基于虚拟化的安全性）

### 步骤一、关闭内核隔离

**以下的所有操作，都必须关闭`内核隔离`功能，否则以下操作无效！！！**

`开始菜单`—`搜索`—`设备安全性`

或`Windows安全中心`—`设备安全性`—`内核隔离`—`关闭内存完整性`

![vbs05](https://cos.wsjj.top/halo/vbs05.png)

### 方法一、使用`Powershell`关闭

`开始菜单`—`搜索`—`powershell`—`以管理员身份运行`

输入以下代码

```shell
bcdedit /set hypervisorlaunchtype off
```

![vbs02](https://cos.wsjj.top/halo/vbs02.png)

然后重启电脑运行`msinfo32`，如果无效请参考方法二

### 方法二、使用脚本快速关闭

下载链接：https://pan.baidu.com/s/1YY2s-m8ngfO1vhiHw_DKHA?pwd=wsjj

`点击脚本`-`右键`-`以管理员身份运行`

![vbs03](https://cos.wsjj.top/halo/vbs03.png)

重启后，会自动进入下一个配置界面，**连续`按4次F3`即可**

![VBS04](https://cos.wsjj.top/halo/vbs04.png)

再次打开`msinfo32`测试是否关闭

如果关闭了，如下图所示

![vbs06](https://cos.wsjj.top/halo/vbs06.png)

文章最后一次修订日期：2026/09/09
