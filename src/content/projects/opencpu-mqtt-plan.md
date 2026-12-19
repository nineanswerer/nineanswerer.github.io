---
title: "OpenCPU MQTT 数据上报"
tagline: "把设备发出消息、平台解析、验收可见区分开。"
description: "选题目标是从板端上报到平台看板，先确认设备与 SDK，再逐项核对连接、属性与事件上报。"
date: 2026-12-19
draft: false
featured: false
category: cases
status: "实习选题与准备"
role: "个人项目与 AI 协作记录"
stack: ["OpenCPU","MQTT","嵌入式"]
order: 35
---

## 做了什么

选题目标是从板端上报到平台看板，先确认设备与 SDK，再逐项核对连接、属性与事件上报。设计上区分传输收到回复和应用读到正确数据，避免把两种成功当作一件事。

## 公开范围

这里只记录方案和验证顺序，未确认上板和真实硬件验收；不发布任务书、平台账号或设备数据。
