---
title: "【Linux基础服务教程】LAMP环境安装+部署WordPress博客"
date: 2025-09-11T11:53:26+08:00
id: 578
author: "wangshengjj"
cover: "https://cos.wsjj.top/halo/FkLYYrtWQAURnwW.jpg"
description: "【Linux基础服务教程】LAMP环境的安装+部署WordPress博客"
categories:
  - "default"
  - "linux教程"
  - "技术"
  - "虚拟机"
  - "centos"
  - "linux基础服务"
  - "db"
  - "httpd"
  - "wordpress"
tags:
  - "wordpress"
  - "lamp"
  - "linux"
  - "apache"
  - "php"
  - "mysql"
  - "mysql安装"
  - "linux基础服务"
  - "httpd"
---
# 【Linux基础服务教程】LAMP环境安装+部署WordPress博客 -从零开始搭建一个博客

- 环境版本：
	- Linux：`Centos7.9`
	- Apache：`2.4.6(Centos)`
	- MySQL：`MySQL5.7`
	- PHP：`PHP7.4`
	- WordPress `6.2`

## 一、关于`LAMP`环境

- L指→ `Linux`系统
- A指→ `Apache(httpd)`提供`web`服务
- M指→ `Mysql`或`MariaDB`提供数据库`存储`服务
- P指→ `PHP`提供后台以及`web`动态处理

## 二、关于`WordPress`博客

### 摘自[百度百科](https://baike.baidu.com/item/Wordpress/450615)

**`WordPress`是使用`PHP`语言开发的`博客`平台，用户可以在支持`PHP`和`MySQL`数据库的服务器上架设属于自己的`网站`。也可以把`WordPress`当作一个`内容管理系统`（CMS）来使用。**

## 三、部署`LAMP`环境

### 1.部署`Linux`系统

**安装过程省略[点我跳转](https://www.wsjj.top/archives/17)`Linux`的安装**

>**一定要配置`yum`源和`epel`源！**

### 2.部署`Apache`(httpd)

```
[root@wsjj ~]# yum install -y httpd
```

#### A.删除`默认`测试页面

```
[root@wsjj ~]# rm -rf /etc/httpd/conf.d/welcome.conf
```

#### B.创建`网页`目录(用于存放`WordPress`站点)

```
[root@wsjj ~]# mkdir -p /www/wwwroot/blog.wsjj.top	#blog.wsjj.top自定义文件夹名字，请勿和我用一样的
```

#### C.创建基于`虚拟主机`网页

**关于`虚拟主机`详细教程[点我跳转](https://www.wsjj.top/archives/70)**

```
[root@wsjj ~]# vim /etc/httpd/conf.d/wp.conf

<VirtualHost *:80>	#指定跑在那个IP和端口上
     ServerName blog.wsjj.top	#指定博客域名
     DocumentRoot /www/wwwroot/blog.wsjj.top	#指定网页数据目录
     ErrorLog /var/log/httpd/wp_error.log	#指定网站报错日志
     CustomLog /var/log/httpd/wp_access.log combined	#指定网站运行日志
</VirtualHost>

<Directory /www/wwwroot/blog.wsjj.top>	#指定授权目录
    Require all granted		#指定目录的权限
</Directory>
```

#### D.给数据`目录`权限

```
[root@wsjj ~]# chmod 757 -R /www/wwwroot/
```

#### E.修改`Apache`主配置文件

```
[root@wsjj ~]# vim /etc/httpd/conf/httpd.conf

<IfModule dir_module>
    DirectoryIndex index.html index.php		#新增index.php字段
</IfModule>
仅展示修改地方，请勿删改其他
```


#### F.设置`Apache`开机自启动

```
[root@wsjj ~]# systemctl start httpd
[root@wsjj ~]# systemctl enable httpd
Created symlink from /etc/systemd/system/multi-user.target.wants/httpd.service to /usr/lib/systemd/system/httpd.service.
```

### 3.部署`MySQL5.7`

#### A.创建`文件夹`

```
[root@wsjj ~]# mkdir /mysql57
```

#### B.下载`MySQL`软件包

```
[root@wsjj ~]# wget https://cdn.mysql.com//Downloads/MySQL-5.7/mysql-5.7.41-1.el7.x86_64.rpm-bundle.tar
```

##### 如果提示没有`wget`命令请安装

```
[root@wsjj ~]# yum install -y wget
```

#### C.`解压`软件包

```
[root@wsjj ~]# tar xf mysql-5.7.41-1.el7.x86_64.rpm-bundle.tar -C /mysql57
```

#### D.创建本地`yum`仓库

```
[root@wsjj ~]# yum install -y createrepo
```

```
[root@wsjj ~]# createrepo /mysql57
Spawning worker 0 with 10 pkgs
Workers Finished
Saving Primary metadata
Saving file lists metadata
Saving other metadata
Generating sqlite DBs
Sqlite DBs complete
```

##### a.创建`yum`源

```
[root@wsjj ~]# vim /etc/yum.repos.d/mysql.repo

[mysql5.7]
name=mysql5.7
baseurl=file:///mysql57
enabled=1
gpgcheck=0
```

#### E.安装`MySQL5.7`

```
root@wsjj ~]# yum install -y mysql-comm*
```

#### F.开启`二进制日志`(可忽略)

```
[root@wsjj ~]# vim /etc/my.cnf

[mysqld]
server_id=10
log_bin=master
```

#### F.启用`Mysql`服务并设置开机自启动

```
[root@wsjj ~]# systemctl start mysqld
[root@wsjj ~]# systemctl enable mysqld
```

#### G.修改`MySQL`的`root`密码

##### a.查看`日志`获取`临时`密码

```
[root@wsjj ~]# cat /var/log/mysqld.log | grep -i password
2023-04-10T11:04:33.118928Z 1 [Note] A temporary password is generated for root@localhost: Y?.Ce5duxf7n		#临时密码就是最后的随机数+英文字母
```

##### b.使用`临时`密码登录，然后`更改`密码

```
[root@wsjj ~]# mysql -uroot -p
Enter password: Y?.Ce5duxf7n	#输入密码的时候不会明文显示哦！
```

```
mysql> set password for 'root'@'localhost' = password("WWW.1.com");		#这里修改密码为WWW.1.com
Query OK, 0 rows affected, 1 warning (0.01 sec)
```

#### H.创建`WordPress`用到的`数据库`

```
mysql> create database wordpress charset utf8mb4;
Query OK, 1 row affected (0.00 sec)
```

#### I.创建`WordPress`用到的`数据库`用户

**创建一个名为`wordpress`的用户，密码为`WWW.1.com`，并且这个用户对`wordpress库`拥有`全部`权限。**

```
mysql> grant all on wordpress.* to 'wordpress'@'localhost' identified by 'WWW.1.com';
Query OK, 0 rows affected, 1 warning (0.01 sec)
```

### 4.配置`PHP7.4`环境

#### A.退出`数据库`

```
mysql> exit
Bye
[root@wsjj ~]#
```

#### B.添加`EPEL`和`REMI`存储库

```
[root@wsjj ~]# yum install -y epel-release
```

```
[root@wsjj ~]# yum -y install https://rpms.remirepo.net/enterprise/remi-release-7.rpm
```

#### C.安装`PHP7.4`

```
[root@wsjj ~]# yum-config-manager --enable remi-php74
```

>如果提示没有`yum-config-manager`这个命令请安装`yum install -y yum-utils`

```
[root@wsjj ~]# yum install -y php  php-cli php-fpm php-mysqlnd php-zip php-devel php-gd php-mcrypt php-mbstring php-curl php-xml php-pear php-bcmath php-json php-redis
```

#### D.查看`PHP`版本信息

```
[root@wsjj ~]# php -version
PHP 7.4.33 (cli) (built: Feb 14 2023 09:31:03) ( NTS )
Copyright (c) The PHP Group
Zend Engine v3.4.0, Copyright (c) Zend Technologies
```

#### E.重启`Apache`(httpd)加载`PHP`模块

```
[root@wsjj ~]# systemctl restart httpd
```

## 四、部署`WordPress`博客

### 1.下载`WordPress`软件

```
[root@wsjj ~]# wget https://cn.wordpress.org/latest-zh_CN.tar.gz
```

### 2.解压

```
[root@wsjj ~]# tar xf latest-zh_CN.tar.gz 
[root@wsjj ~]# ls
latest-zh_CN.tar.gz  wordpress
```

### 3.`移动`文件到`网页`目录

```
[root@wsjj ~]# mv ./wordpress/* /www/wwwroot/blog.wsjj.top/
```

### 4.`浏览器`测试

![wp1](https://cos.wsjj.top/halo/wp1.png)


#### 如果无法访问，请检查云服务商`防火墙`是否已经开启`80`端口，或者`系统防火墙`和`SElinux`是否关闭

![wp2](https://cos.wsjj.top/halo/wp2.png)

#### 成功进入`配置`页面

![wp3](https://cos.wsjj.top/halo/wp3.png)

### 5.开始`网页端`配置

#### A.连接`数据库`

![wp4](https://cos.wsjj.top/halo/wp4.png)

#### B.开始`安装`

![wp5](https://cos.wsjj.top/halo/wp5.png)

![wp6](https://cos.wsjj.top/halo/wp6.png)

![wp7](https://cos.wsjj.top/halo/wp7.png)

![wp8](https://cos.wsjj.top/halo/wp8.png)

#### C.进入`后台`

![wp9](https://cos.wsjj.top/halo/wp9.png)

#### D.进入`前台`

![wp10](https://cos.wsjj.top/halo/wp10.png)

## 五、解决安装插件安装提示“要执行请求的操作”

### 1.编辑配置文件

```
[root@wsjj ~]# chmod -R 757 /www/wwwroot/blog.wsjj.top/
```

>在配置文件`wp-config.php`的`末尾`，加上以下`三行`内容

```
vim /www/wwwroot/boke.wsjj.top/wp-config.php	#自行修改自己的网页目录
define("FS_METHOD", "direct");
define("FS_CHMOD_DIR", 0777);
define("FS_CHMOD_FILE", 0777);
```

**教程待补充，感谢您的观看！**
