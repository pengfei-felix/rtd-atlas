---
title: 区域工艺基础
description: 半导体前道九大制造区域的工艺基础总览与统一七段式知识框架，帮助派工工程师从物理机理理解调度约束。
---

# 区域工艺基础 · 总览

<div class="keyline" markdown>

**看不懂工艺，派工约束清单就只是一串冰冷的名词。** 这一层独立于各区派工分幅，系统解释**九个区在晶圆上到底做了什么、设备为什么长这样、物理劣化如何变成 RTD 约束**。先读工艺基础，再进派工分幅，「Reticle 为什么会被锁」「跨物种换气为何要 30 分钟」「炉管为什么要组炉」都有了第一性物理依据。 <span class="badge badge--done">9 区全覆盖 v1.0</span>

</div>

## 全站统一的 7 段式工艺介绍结构

为确保九大区域具备一致的专业深度与学习体验，各区独立工艺基础页均沿用以下标准骨架，并内置**专属交互式工艺与派工实验室**：

1. **区域定位与关键铭牌**：一句话本质 + 4 个核心量级指标（重入次数、单批耗时、换型/辅助开销等）；
2. **工艺定位与器件作用**：在 FEOL/MOL/BEOL 中的角色、构建的器件结构与重入原因；
3. **站内工序流与上下游微循环**：标准工序流图 + 上游来料影响 + 下游去向与 Q-time 边界；
4. **核心工艺参数与第一性产能模型**：Recipe 关键参数、底层物理方程、产能受限区间与量化对照；
5. **主流设备分类与机台谱系**：机台大类对比（为何不能随意互替）、主流厂商机型与代际演进；
6. **关键硬件子系统与物理劣化机理**：核心耗材、污染红线、工艺异常机理与 NPW 监控体系；
7. **工艺特征 → RTD 调度约束总映射**：收口桥梁表，直达对应区域派工分幅。

## 九大区域工艺档案索引

| 区域 | 在晶圆上做什么 | 核心物理难点 | 工艺页状态 | 入口 |
| :--- | :--- | :--- | :--- | :--- |
| **Litho 光刻** | 涂胶 → 曝光 → 显影，把 Reticle 图形纳米级转印到光刻胶上 | 纳米级套刻精度、Reticle 唯一独占、Scanner+Track Inline 与 PED 酸扩散窗口 | <span class="badge badge--done">1.0 独立页</span> | [进入 Litho 工艺基础](litho.md) · [派工分幅](../litho/index.md) |
| **Etch 刻蚀** | 等离子体刻除未保护薄膜，把图形真正落进晶圆 | 选择比、ARDE 侧壁形貌、Chamber 差异、Seasoning 恢复期与 F/Cl/Br 污染 | <span class="badge badge--done">1.0 独立页</span> | [进入 Etch 工艺基础](etch.md) · [派工分幅](../etch/index.md) |
| **Diffusion 扩散** | 高温炉管/RTP 下完成氧化、扩散、退火与 LPCVD 成膜 | 批量一致性、长升降温周期、石英舟配片与热预算 | <span class="badge badge--done">1.0 独立页</span> | [进入 Diffusion 工艺基础](diffusion.md) · [派工分幅](../diffusion/index.md) |
| **Implant 离子注入** | 高压加速掺杂或改性离子植入晶格，构建阱区/Vt/Halo/源漏与 PAI | 跨物种换气、HC/MC/HE 异构、钨-卤素源损耗与厚胶放气降流 | <span class="badge badge--done">1.0 独立页</span> | [进入 IMP 工艺基础](implant.md) · [派工分幅](../implant/index.md) |
| **TF 薄膜** | PVD / CVD / ALD / ECP 在晶圆表面生长金属或介质薄膜 | 厚度/均匀性/应力三约束、Cluster 单腔降级与靶材 kWh 寿命退化 | <span class="badge badge--done">1.0 独立页</span> | [进入 TF 工艺基础](tf.md) · [派工分幅](../tf/index.md) |
| **CMP 研磨** | 研磨垫与浆料机械化学平坦化表面，为下层光刻提供焦深平坦面 | Pad/Slurry 连续退化、R2R 强反馈耦合与 Cu/Non-Cu 污染硬隔离 | <span class="badge badge--done">1.0 独立页</span> | [进入 CMP 工艺基础](cmp.md) · [派工分幅](../cmp/index.md) |
| **Clean / Wet 清洗** | 酸碱药液与超纯水去除颗粒、金属、有机物与自然氧化层 | 药液槽（Bath）退化、HSP 机械臂调度 + 全厂大部分 Q-time 走廊起点 | <span class="badge badge--done">1.0 独立页</span> | [进入 Clean 工艺基础](clean.md) · [派工分幅](../clean/index.md) |
| **Metrology 量测** | 测膜厚、线宽（CD）、套刻与缺陷密度，不改晶圆只产数据 | 产能稀缺、Recipe 时长跨 10~30 倍且是下游 APC/R2R 数据生产者 | <span class="badge badge--done">1.0 独立页</span> | [进入 Metrology 工艺基础](metrology.md) · [派工分幅](../metrology/index.md) |
| **Sorter / Stocker** | 晶圆换载具、合批拆批、配片、OCR 与立体库暂存 | FOUP 载具池独占、六大作业模式 WPH 差异与 Cu/Non-Cu 污染分区隔离 | <span class="badge badge--done">1.0 独立页</span> | [进入 Sorter 工艺基础](sorter.md) · [派工分幅](../sorter/index.md) |

---

## 各区工艺核心入口

- **Litho 光刻**：[《Litho 光刻工艺基础》](litho.md) · [Litho 派工档案](../litho/index.md)
- **Etch 刻蚀**：[《Etch 刻蚀工艺基础》](etch.md) · [Etch 派工档案](../etch/index.md)
- **Diffusion 扩散**：[《Diffusion 扩散与热处理工艺基础》](diffusion.md) · [Diffusion 派工档案](../diffusion/index.md)
- **Implant 离子注入**：[《Implant 离子注入工艺基础》](implant.md) · [Implant 派工档案](../implant/index.md)
- **TF 薄膜**：[《Thin Film 薄膜沉积工艺基础》](tf.md) · [TF 派工档案](../tf/index.md)
- **CMP 研磨**：[《CMP 化学机械抛光工艺基础》](cmp.md) · [CMP 派工档案](../cmp/index.md)
- **Clean / Wet 清洗**：[《Clean / Wet 湿法清洗工艺基础》](clean.md) · [Clean 派工档案](../clean/index.md)
- **Metrology 量测**：[《Metrology 量测与检测工艺基础》](metrology.md) · [Metrology 派工档案](../metrology/index.md)
- **Sorter / Stocker**：[《Sorter 晶圆分选与载具流转工艺基础》](sorter.md) · [Sorter 派工档案](../sorter/index.md)

---

相关：[区域总览](../zones/index.md) · [瓶颈判定](../zones/bottleneck.md) · [通用规则层](../common/index.md) · [方法论与 RTD 引擎](../method/index.md)
