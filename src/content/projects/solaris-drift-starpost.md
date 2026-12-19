---
title: "苍穹跃迁：最后一班星邮"
tagline: "天亮前，把光芯送到三座熄灯的航站。"
description: "一款浏览器里的 WebGL 飞行游戏。沿航道取芯、擦柱充能，在检修与特快之间选路，最后穿过青环，把星邮送进晨光。"
date: 2026-12-19
updated: 2026-12-19
featured: false
draft: false
status: "网页试玩已上线"
role: "玩法方向、交互取舍与试玩验收"
stack: [JavaScript, WebGL, GLSL, Web Audio]
repo: https://github.com/nineanswerer/solaris-drift-starpost
release: https://nineanswerer.github.io/solaris-drift-starpost/
order: 2
category: games
releaseLabel: "网页试玩"
presentation:
  kind: generic
  eyebrow: "WEBGL FLIGHT GAME"
  titleLines: ["苍穹跃迁", "最后一班星邮"]
  caption: "掠过红柱可以充能；够不够胆走特快，是另一回事。"
  cover:
    src: /images/solaris-drift-arrival.jpg
    alt: "《苍穹跃迁》开场：银白飞船悬在浅金晨光与紫色航道门架之间，底部是进入航站按钮。"
    width: 1280
    height: 800
    note: "浏览器实机截图，未加概念图或特效。"
contribution: "基于 Gemini 生成的早期飞行原型继续制作。九术负责目标、取舍与试玩反馈，使用 Codex 协作重构玩法、视觉反馈、入口和验证流程。"
metrics:
  - { value: "约 80 秒", label: "星邮主线航程" }
  - { value: "3 座", label: "可点亮的航站" }
  - { value: "3/3", label: "桌面与模拟触屏的脚本通关记录" }
evidenceNote: "3/3 来自固定测试路线。320px 检查的是窄屏排版，不代表真机性能或首次上手成功率。"
updates:
  - date: 2026-12-19
    title: "飞行原型变成两种可玩的航线"
    description: "三站投递与无尽并存；航道分路，飞船在弯道沿切线转向。"
  - date: 2026-12-19
    title: "让风险、反馈和得分对上"
    description: "拆开 Q/E 冷却与跃迁能量；用擦边补能、青裂纹与破障碎晶表达操作收益。"
  - date: 2026-12-19
    title: "第一次看得懂，才会愿意再飞"
    description: "分岔提前预告，首站增加容错和补环提示；结算区分未对准、缺光芯与尚未抵达。"
  - date: 2026-12-19
    title: "晨光封面与可复核的试玩入口"
    description: "用正在运行的 3D 航道做首屏；公开源码、AI 试玩手册和有限时的浏览器检查脚本。"
---

## 现在就能飞

[打开网页版试玩 ↗](https://nineanswerer.github.io/solaris-drift-starpost/)。页面会先停在晨光封面，点「进入航站」之后再选星邮任务或无尽飞行。无需下载，也不需要账号。

![浅金天色下，飞船驶向门架与云海。](/images/solaris-drift-arrival.jpg)

## 一趟航程里要做什么

星邮模式不是飞得够久就算送达。要带着光芯对准青环，点亮暮金峡谷、双生航道与破晓绝唱。方向键或触控转向；默认 **Q** 吸磁，**E** 护罩，攒满能量再用**空格**跃迁。擦边能补能，但撞中是另一回事。

分路给玩家一个明确的取舍：左侧检修放慢速度、补盾补能；右侧特快提高事件得分，代价是更快、更挤。主线结束后也可以单独进入无尽航线刷分。

## 这次最重要的三处改动

- **提前把下一个决定说清楚。** 分岔牌先出现，青色实线通向检修，金色箭头通向特快，不用临近闸门时盯着小字选边。
- **让画面跟规则说同一句话。** 飞船下方用贴地菱形标出位置；跃迁时可破目标出现青色裂纹；连续破障的碎晶向两侧散开，分数合并显示。
- **把失败分开说明。** 「未对准」「缺光芯」「尚未抵达」不是一回事。首站放宽横向容错，错过会给补环方向；结算留下可以在下一局尝试的提示。

## 验收与复现

同一路线在桌面和模拟触屏都点亮了 3 站；脚本还覆盖过检修/特快切换、连续破障和 320px 宽的结算提示。真实手机的长时间运行、音效听感和初见成功率仍不从脚本外推。

- [源码与版本提交](https://github.com/nineanswerer/solaris-drift-starpost)
- [AI 试玩与验收手册（纯文本）](https://raw.githubusercontent.com/nineanswerer/solaris-drift-starpost/main/docs/ai-player/SKILL.md)
- [浏览器起飞检查脚本](https://github.com/nineanswerer/solaris-drift-starpost/blob/main/docs/ai-player/solaris_agent.js)：检查封面、菜单与飞行 HUD，可读取结算；不自动驾驶。

[看完整开发复盘](/writing/solaris-drift-flight-review/)。
