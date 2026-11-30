---
title: "Centos7搭建Grasscutter服务器"
date: 2025-09-11T11:53:24+08:00
id: 454
author: "wangshengjj"
cover: "https://cos.wsjj.top/halo/FmVRvL9agAMX-HN.jpg"
description: "本教程为Grasscutter的Linux端搭建教程详细版，Grasscutter为某动漫游戏服务端，开源项目地址：https//github.com/Grasscutters/Grasscutter"
categories:
  - "default"
  - "技术"
  - "虚拟机"
tags:
  - "原神私服"
  - "原神私服搭建教程"
  - "原神"
  - "技术"
  - "服务器搭建"
  - "linux搭建服务器"
  - "centos"
  - "虚拟机"
---
# Centos7搭建Grasscutter服务器

某动漫游戏私服Linux端搭建教程

仅供学习交流使用，如果侵犯到你的合法权利，请联系邮件删除，或评论。我将会在24h内删除。

**Grasscutter原Github[项目地址](https://github.com/Grasscutters/Grasscutter)**

## 一、环境准备

- [Centos7](https://mirrors.aliyun.com/centos/7.9.2009/isos/x86_64/)
- [MongoDB](https://www.mongodb.com/try/download/community)
- [JDK17 RPM包](https://www.oracle.com/java/technologies/javase/jdk17-archive-downloads.html)
- [Grasscutter服务端](https://cloud.wangshengjj.work/s/AOf3)[停止维护]
- [宝塔面板](https://www.bt.cn/new/index.html)
- [MCSManager面板](https://mcsmanager.com/)

## 二、配置安装环境

### 1.安装jdk17

下载

```
wget https://download.oracle.com/java/17/latest/jdk-17_linux-x64_bin.rpm
```

安装

```
rpm -ivh jdk-17_linux-x64_bin.rpm
```

测试

```
java -version
```

**如果输出以下信息，就证明安装成功**

```
[root@localhost ~]# java -version
java version "17.0.5" 2022-10-18 LTS
Java(TM) SE Runtime Environment (build 17.0.5+9-LTS-191)
Java HotSpot(TM) 64-Bit Server VM (build 17.0.5+9-LTS-191, mixed mode, sharing)
```

### 2.防火墙配置(重要)

请前往云服务器提供商管理面板，配置防火墙策略，**依次开放宝塔面板端口(请根据宝塔安装完以后提示的端口)、443、22102、27017、23333、24444。**

### 3.安装宝塔面板

```
yum install -y wget && wget -O install.sh https://download.bt.cn/install/install_6.0.sh && sh install.sh ed8484bec
```

**安装完成后，根据终端提示的url访问即可，终端会给出默认的账号和密码**

**如果无法访问，请前往防火墙策略开启相应端口**

#### 关闭宝塔面板的系统防火墙(重要)

![gc14](https://cos.wsjj.top/halo/gc14.png)

### 4.安装MongoDB

![gc1](https://cos.wsjj.top/halo/gc1.png)

### 5.上传Grasscutter服务端至服务器

下载链接：https://cloud.wangshengjj.work/s/DxiK

![gc2](https://cos.wsjj.top/halo/gc2.png)

**解压服务端**

![gc3](https://cos.wsjj.top/halo/gc3.png)

### 6.修改config.json配置文件

修改完后请自行保存

![gc4](https://cos.wsjj.top/halo/gc4.png)

## 三、配置MCSManager面板

### 1.安装MCSManager

```
wget -qO- https://gitee.com/mcsmanager/script/raw/master/setup.sh | bash
```

**安装完毕后，浏览器访问服务器IP+23333端口**

**如果无法访问，请检查防火墙策略是否已经开放23333端口和24444端口**

![gc5](https://cos.wsjj.top/halo/gc5.png)

### 2.创建实例

![gc6](https://cos.wsjj.top/halo/gc6.png)

![gc7](https://cos.wsjj.top/halo/gc7.png)

![gc8](https://cos.wsjj.top/halo/gc8.png)

![gc9](https://cos.wsjj.top/halo/gc9.png)

### 3.运行实例

![gc10](https://cos.wsjj.top/halo/gc10.png)

![gc11](https://cos.wsjj.top/halo/gc11.png)

![gc12](https://cos.wsjj.top/halo/gc12.png)

## 四、连接服务器

本地计算机使用转代理向即可

**默认为443端口**

![gc13](https://cos.wsjj.top/halo/gc13.png)
