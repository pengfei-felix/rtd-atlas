---
title: 区域工艺基础
description: 半导体前道九大制造区域的工艺基础总览与统一七段式知识框架，帮助派工工程师从第一性物理机理与 SEMI 标准栈理解调度约束。
doc_type: "foundation"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: false
wafer_scope: "200mm/300mm"
semi_standards: ["E10", "E40", "E87", "E90", "E94", "E109", "E116", "E157"]
---

# 区域工艺基础 · 总览

<div class="keyline" markdown>

**看不懂工艺与设备物理，派工约束清单就只是一串冰冷的名词。** 这一层独立于各区派工分幅，系统解释**九个区在晶圆上到底做了什么、设备拓扑为什么长这样、物理劣化与 SEMI 协议状态如何变成 RTD 硬约束与交换比权重**。先读工艺基础与 [SEMI 300mm 标准栈](../foundations/semi-standards.md)，再进派工分幅，「Reticle 为什么会被锁」「跨物种换气为何要 30 分钟」「炉管为什么要组炉」都有了第一性物理依据。 <span class="badge badge--done">9 区全覆盖 v3.0</span>

</div>

## 全站统一的 7 段式工艺介绍结构

为确保九大区域具备一致的专业深度与学习体验，各区独立工艺基础页均沿用以下标准骨架，并内置**专属交互式工艺与派工实验室**：

1. **区域定位与关键铭牌**：一句话本质 + 4 个核心量级指标（重入次数、单批耗时、换型/辅助开销等）；
2. **工艺定位与器件作用**：在 FEOL/MOL/BEOL 中的角色、构建的器件结构与重入原因；
3. **站内工序流与上下游微循环**：标准工序流图 + 上游来料影响 + 下游去向与 Q-time 边界；
4. **核心工艺参数与第一性产能模型**：Recipe 关键参数、底层物理方程、产能受限区间与量化对照；
5. **主流设备分类与机台谱系**：机台大类对比（为何不能随意互替）、主流厂商机型与代际演进；
6. **关键硬件子系统与物理劣化机理**：核心耗材（绑定腔体寿命的退化型辅助资源 vs 大宗消耗品）、污染红线、工艺异常机理与 NPW 监控体系；
7. **工艺特征 → RTD 调度约束总映射**：对齐全站 **P0–P4 唯一仲裁序列** 与 **[四类资源约束模型](../method/constraints.md)**，直达对应区域派工分幅。

## 九大区域工艺档案索引

| 区域 | 在晶圆上做什么 | 核心物理难点与受限资源特征 | 工艺页状态 | 入口 |
| :--- | :--- | :--- | :--- | :--- |
| **Litho 光刻** | 涂胶 → 曝光 → 显影，把 Reticle 图形纳米级转印到光刻胶上 | 纳米级套刻精度、Reticle/Pod（含 EUV E152 双层真空盒）独占/成组约束、Scanner+Track 联机与 PED `< 60 s` 酸扩散窗口 <span class="ev ev--a">A 文献/SEMI</span> | <span class="badge badge--done">v3.0 独立页</span> | [进入 Litho 工艺基础](litho.md) · [派工分幅](../litho/index.md) |
| **Etch 刻蚀** | 等离子体刻除未保护薄膜，把图形不可逆地落进晶圆 | 选择比、ARDE 侧壁形貌、4–12 腔降级非线性、RF Hours / Seasoning 恢复期与 F/Cl/Br 交叉污染硬禁切 <span class="ev ev--a">A 文献/SEMI</span> | <span class="badge badge--done">v3.0 独立页</span> | [进入 Etch 工艺基础](etch.md) · [派工分幅](../etch/index.md) |
| **Diffusion 扩散** | 高温炉管/RTP 下完成氧化、扩散、退火与 LPCVD 成膜 | 100–150 片并行批（p-batch）一致性、非对称升降温周期、石英舟（Boat）配片与热预算 <span class="ev ev--a">A 文献/SEMI</span> | <span class="badge badge--done">v3.0 独立页</span> | [进入 Diffusion 工艺基础](diffusion.md) · [派工分幅](../diffusion/index.md) |
| **Implant 离子注入** | 高压加速掺杂或改性离子植入晶格，构建阱区/Vt/Halo/源漏与 PAI | 20–30+ min 跨物种换气、HC/MC/HE 异构机群、钨-卤素离子源寿命退化与厚胶放气降流 <span class="ev ev--a">A 文献/SEMI</span> | <span class="badge badge--done">v3.0 独立页</span> | [进入 IMP 工艺基础](implant.md) · [派工分幅](../implant/index.md) |
| **TF 薄膜** | PVD / CVD / ALD / ECP 在晶圆表面生长金属或介质薄膜 | 厚度/均匀性/应力三约束、串联/双腔/MSSD 拓扑非线性降级与靶材（Target）kWh 寿命退化 <span class="ev ev--a">A 文献/SEMI</span> | <span class="badge badge--done">v3.0 独立页</span> | [进入 TF 工艺基础](tf.md) · [派工分幅](../tf/index.md) |
| **CMP 研磨** | 研磨垫与浆料机械化学平坦化表面，为下层光刻提供焦深平坦面 | Pad/Conditioner 多耗材异步退化、R2R 强反馈耦合、~15 min 闲置超时暖机与 Cu/Non-Cu 污染硬隔离 <span class="ev ev--a">A 文献/SEMI</span> | <span class="badge badge--done">v3.0 独立页</span> | [进入 CMP 工艺基础](cmp.md) · [派工分幅](../cmp/index.md) |
| **Clean / Wet 清洗** | 酸碱药液与超纯水去除颗粒、金属、有机物与自然氧化层 | 药液槽（Bath）时间/片数双维退化、无等待 HSP 机械臂调度 + 全厂过半 Q-time 走廊计时起点 <span class="ev ev--a">A 文献/SEMI</span> | <span class="badge badge--done">v3.0 独立页</span> | [进入 Clean 工艺基础](clean.md) · [派工分幅](../clean/index.md) |
| **Metrology 量测** | 测膜厚、线宽（CD）、套刻与缺陷密度，不改晶圆只产数据 | Recipe 时长跨 10–30 倍、过度抽检 Kingman 排队反噬，兼具“产能消费者 + APC/R2R 数据生产者”双身份 <span class="ev ev--a">A 文献/SEMI</span> | <span class="badge badge--done">v3.0 独立页</span> | [进入 Metrology 工艺基础](metrology.md) · [派工分幅](../metrology/index.md) |
| **Sorter / Stocker** | 晶圆换载具、合批拆批、配片、OCR/T7 读码与立体库暂存 | 多 FOUP 端口同步防死锁、载具子池水位、Cu/Non-Cu 与 $\text{N}_2$ Purge 开盖返潮隔离及协议免倒片 <span class="ev ev--a">A 文献/SEMI</span> | <span class="badge badge--done">v3.0 独立页</span> | [进入 Sorter 工艺基础](sorter.md) · [派工分幅](../sorter/index.md) |

---

## 体系底座与各区工艺核心入口

- **300mm 自动化通信与状态底座**：[《SEMI 300mm 派工标准栈与协议级事件流》](../foundations/semi-standards.md)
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

相关：[SEMI 300mm 标准栈](../foundations/semi-standards.md) · [区域总览](../zones/index.md) · [瓶颈判定](../zones/bottleneck.md) · [通用规则层](../common/index.md) · [方法论与 RTD 引擎](../method/index.md)
