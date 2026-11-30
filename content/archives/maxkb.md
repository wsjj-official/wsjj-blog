---
title: "【AI大模型系列教程】使用MaxKB搭建一个本地知识库系统(智能客服实战篇)"
date: 2025-10-13T23:53:06+08:00
id: c507577a-91b0-41fc-9423-8b18f7e3777a
author: "wangshengjj"
cover: "https://cos.wsjj.top/halo/maxkb.png"
description: "使用MaxKB搭建一个本地知识库系统(智能客服实战篇) 写在最前面：如果你还没有观看上一篇教程，可以点击跳转在Windows系统上使用WSL部署vLLM开源大模型框架 如果您是个人用户，我更推荐使用Ollama搭建后端Windows请点击我 Linux请点击我 一、关于MaxKB 市面上有很多开源免"
categories:
  - "vllm"
  - "ollama"
  - "ben-di-da-mo-xing-bu-shu"
tags:
  - "vllm"
  - "da-mo-xing-bu-shu"
  - "conda"
  - "ollama"
  - "ai"
  - "maxkb"
---
# 使用`MaxKB`搭建一个本地知识库系统(智能客服实战篇)

**写在最前面：如果你还没有观看上一篇教程，可以点击跳转[在Windows系统上使用WSL部署vLLM开源大模型框架](https://www.wsjj.top/archives/vllm)**

**如果您是个人用户，我更推荐使用`Ollama`搭建后端[Windows请点击我](https://ollama.com/download) [Linux请点击我](https://www.wsjj.top/archives/166)**

## 一、关于`MaxKB`

市面上有很多开源免费的知识库系统，比如[Dify](https://dify.ai/zh)和[n8n](https://n8n.io/)以及本次教程介绍的[MaxKB](https://maxkb.cn/)

**MaxKB**（Max Knowledge Base）是一款基于大语言模型（LLM）的开源知识库问答系统，由杭州飞致云信息科技有限公司开发。该系统旨在为企业提供强大的知识管理和智能问答功能，广泛应用于企业内部知识库、客户服务、学术研究与教育等场景。

**开箱即用**：支持直接上传文档、自动爬取在线文档，支持文本自动拆分、向量化、RAG（检索增强生成），提供良好的智能问答交互体验。

**无缝嵌入**：支持零编码快速嵌入到第三方业务系统，让已有系统快速拥有智能问答能力，提高用户满意度。

**灵活编排**：内置强大的工作流引擎，支持编排 AI 工作流程，满足复杂业务场景下的需求。

**模型中立**：支持对接各种大语言模型，包括本地私有大模型（如 Llama 3、Qwen 2 等）、国内公共大模型（如通义千问、智谱 AI、百度千帆、Kimi、DeepSeek 等）和国外公共大模型（如 OpenAI、Azure OpenAI、Gemini 等）。

**环境要求**： 操作系统：Ubuntu 22.04 / CentOS 7 64 位系统 CPU / 内存：推荐 2C/4GB 以上 磁盘空间：100GB 浏览器要求：Chrome、FireFox、Edge 等现代浏览器 可访问互联网

#### 本期教程使用`Docker`部署`MaxKB`，比起`二进制部署`，使用容器部署更加方便管理，也可以和系统资源实现相互隔离互不干扰

## 二、部署`Docker`

### 1.`Windows`部署流程

#### [在Docker官网下载(可选)](https://docs.docker.com/desktop/setup/install/windows-install/)如果你的网络条件不错可以选择使用此方法

**如下图所示**

#### 1.启用`WSL`功能

**按照图上操作，并且重启系统后即可**

![windows_for_vllm1.png](https://cos.wsjj.top/halo/windows_for_vllm1.png)

![windows_for_vllm2.png](https://cos.wsjj.top/halo/windows_for_vllm2.png)

#### 2.设置`WSL2`为默认版本

**使用`win+R运行`打开`powershell`**

![windows_for_vllm3.png](https://cdn.jsdelivr.net/gh/wsjj-official/picture-bed@main/halo/windows_for_vllm3.png)

**在`powershell`中输入以下指令**

```shell
wsl --set-default-version 2
```

#### 3.升级下载`WSL2`的组件

```shell
wsl --update
```

#### 4.安装`Docker Desktop`

![maxkb01.png](https://cos.wsjj.top/halo/maxkb01.png)

**此步骤是为了上一篇教程我在本地部署的ubuntu作为容器的载体，如果您还没有安装，可以使用默认参数**

![maxkb02.png](https://cos.wsjj.top/halo/maxkb02.png)

#### 5.配置镜像加速

```shell
{
    "registry-mirrors": [
        "https://docker.m.daocloud.io",
        "https://docker.1panel.live",
        "https://hub.rat.dev",
        "https://registry.sbmihoyo.com",
        "https://registry-1.docker.io"
    ]
}
```

![maxkb03.png](https://cos.wsjj.top/halo/maxkb03.png)

### 2.`Linux`部署流程

**可以观看这期教程[【容器应用系列教程】容器介绍、Docker的安装和基本操作 - 网笙久久的博客](https://www.wsjj.top/archives/132)**

## 三、部署`MaxKB`

**更多`Docker`使用命令请移步[【容器应用系列教程】容器介绍、Docker的安装和基本操作 - 网笙久久的博客](https://www.wsjj.top/archives/132)**

**登录`ubuntu`输入以下命令**

```shell
docker run -d --name=maxkb --restart=always -p 8080:8080 -v ~/.maxkb:/opt/maxkb registry.fit2cloud.com/maxkb/maxkb
```

|   参数    |       详情       |
| :-------: | :--------------: |
|    -d     |   保持后台运行   |
|  --name   |   指定容器名称   |
| --restart | 指定持久运行策略 |
|    -p     |     映射端口     |
|    -v     |  持久化存储位置  |

## 四、配置`MaxKB`

### 1.登录`MaxKB`后台管理

**浏览器打开输入本机`IP地址+8080端口`即可访问**

```shell
http://目标服务器 IP 地址:8080

默认登录信息
用户名：admin
默认密码：MaxKB@123..
```

![maxkb04.png](https://cos.wsjj.top/halo/maxkb04.png)

### 2.配置大模型

**如下图所示**

![maxkb05.png](https://cos.wsjj.top/halo/maxkb05.png)

![maxkb06.png](https://cos.wsjj.top/halo/maxkb06.png)

![maxkb07.png](https://cos.wsjj.top/halo/maxkb07.png)

![maxkb08.png](https://cos.wsjj.top/halo/maxkb08.png)

#### 在正式配置本地模型前，需要手动启用`vLLm`

```
conda activate vllm-env

vllm serve /root/app/models/deepseek-r1 --api-key abc123456 --served-model-name deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B --max_model_len 4096  --gpu-memory-utilization 0.6 --port 7890
```

**更多`API`对接接口可参考[对接vLLM - MaxKB 文档](https://maxkb.cn/docs/v1/user_manual/model/vllm_model/#1)**

![maxkb09.png](https://cos.wsjj.top/halo/maxkb09.png)

#### 测试可用性

![maxkb10.png](https://cos.wsjj.top/halo/maxkb10.png)

### 2.配置知识库

**我这里用我的`博客地址https://www.wsjj.top`作为数据来源**

![maxkb11.png](https://cos.wsjj.top/halo/maxkb11.png)

![maxkb12.png](https://cos.wsjj.top/halo/maxkb12.png)

![maxkb13.png](https://cos.wsjj.top/halo/maxkb13.png)

![maxkb14.png](https://cos.wsjj.top/halo/maxkb14.png)

![maxkb15.png](https://cos.wsjj.top/halo/maxkb15.png)

![maxkb16.png](https://cos.wsjj.top/halo/maxkb16.png)

![maxkb17.png](https://cos.wsjj.top/halo/maxkb17.png)

### 3.测试知识库数据准确性

![maxkb18.png](https://cos.wsjj.top/halo/maxkb18.png)

**到此，一个简单的知识库系统就搭建完成了，您可以根据您自己的选择，在详细配置界面自定义您的小助手的各项属性和提示词部分**
