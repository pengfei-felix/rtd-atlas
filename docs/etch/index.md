---
title: "Etch 刻蚀区派工档案"
description: "半导体晶圆厂刻蚀（Etch）区域 CIM/RTD 实时派工总纲：Stage 1–4 决策流水线、P0–P4 仲裁映射、15 项专有派工功能谱系与 00–05 分幅导航。"
doc_type: "zone_overview"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E40", "E79", "E84", "E87", "E90", "E94", "E116", "E157"]
lab: "etch"
---

# Etch 刻蚀区派工档案

<div class="keyline" markdown>

**Etch 派工绝不能停在 Tool 级——真正加工晶圆的是 4–12 腔集群机台内部各自独立的 Chamber。** 刻蚀是不可逆减材工艺，每个腔室都拥有独立的工艺资质、边缘环 RF Hours、腔壁聚合物/化学污染记忆与 Seasoning 恢复态；只把整台机当成一个黑盒服务器，排出来的计划必然在降级节拍、腔室绑定与腐蚀后窗上全面失真。 <span class="badge badge--done">v3.0</span>

</div>

> [!TIP] 00 · 工艺物理前置阅读（零重复约定）
> 干法/湿法机理、CCP/ICP/ALE/低温 HARC、ARDE/OES 终点检测、Lam/AMAT/TEL 高密度集群谱系及 ESC/Focus Ring 物理劣化机理已完整收敛于首章 👉 **[00 · Etch 刻蚀工艺物理与机台机理](../basics/etch.md)**。本页及 `01–05` 子页聚焦数据结构、状态机、派工算法与异常闭环。

---

## 1 调度决策流水线（Stage 1–4）与 P0–P4 仲裁映射

面对 [00 · 工艺物理](../basics/etch.md#6-工艺特征--rtd-调度约束总映射) 中归纳的多腔降级、硬绑定排队税、RF Hours 锁腔、污染记忆与腐蚀后窗五重矛盾，Etch RTD 决策按四个区域阶段逐层过滤与优化，并与全站唯一 `P0–P4` 仲裁序列严格映射：

| 区域功能阶段 | 映射全局仲裁层级 | 核心输入与状态机制 | 输出动作与兜底 |
| :--- | :--- | :--- | :--- |
| **Stage 1 · 腔室展开与硬红线剪枝** | **P0 硬过滤** | SEMI E116/E157 活跃腔、`dispatch_state`、非对称 From-To 污染矩阵、`RF Hours RUL`、`Etch R2R Check` | 剔除一切物理/质量违规 `(Lot, Tool, Chamber_Subset)`，落盘 `filter_reason_code` |
| **Stage 2 · 后窗门控与跨站保护** | **P1 救窗 / P2 护急单** | 下游 Strip/Wet Clean 实时排队与换槽窗、Post-Etch 出腔时间戳与剩余 Slack、SAW 母批回归预约 | 阻断必腐“自杀式”派工；临期高危批提权抢占下游入口 |
| **Stage 3 · 腔室效率与序列打分** | **P3 多目标打分 / P4 决胜** | 并行腔数（`Chamber Count`）、空闲均衡、`Recipe Train` 有界聚合、软绑定偏好与换型/调温成本 | 选出最优 `(Lot, Tool, Chamber_Subset)`；防抖容差带内按 P4（FIFO/先空闲腔）决胜 |
| **Stage 4 · 假片联排与 FDC 闭环** | **执行与接口层** | `Seq Run` 假片/控片预约、SEMI E90/E157 片级映射、高速 EDA（0.1 s）FDC/VM 实时锁腔 | 联锁执行 PM/Seasoning 恢复并阻断偏移雪崩 |

---

## 2 Etch 专有派工功能谱系（5 组 15 项）

在厂商标准基线 6 项核心功能（`Etch R2R Check`、`Chamber IDLE Time`、`Chamber Count`、`Recipe Train`、`Leading Qty`、`Seq Run`）基础上，300 mm 量产级 Etch 调度引擎覆盖 **5 组 15 项专有功能**（类型口径：**校验**改可派性、**约束**改候选集、**策略**只改顺序、**接口**传状态与闭环）：

| 分组 | 条数 | 区域流水线阶段 | 全局仲裁映射 | 管什么 |
| :--- | :---: | :--- | :--- | :--- |
| [2.1 腔室准入与匹配](#chamber-qual) | 3 | Stage 1 候选展开 | **P0 约束 / P3 均衡** | 将候选展开至 `Lot + Tool + Chamber`，管资格、匹配与软硬绑定 |
| [2.2 污染、寿命与状态红线](#contam-pm) | 4 | Stage 1 硬红线剪枝 | **P0 硬过滤** | 污染禁切、PM/Seasoning 状态机、RUL 防批中锁腔与 R2R APC Block |
| [2.3 后窗门控与接续保护](#qtime-down) | 3 | Stage 2 跨站护栏 | **P1 救窗 / P2 护栏** | 下游 Strip/Clean 上游门控、Leading Qty 水位控制与出腔 Slack 提权 |
| [2.4 腔室效率与序列优化](#opt) | 3 | Stage 3 序列优化 | **P3 多目标打分** | 并行腔数优选、腔室空闲均衡、Recipe Train 聚合与降级 WPH 修正 |
| [2.5 辅助片与实时 FDC 闭环](#exec) | 2 | Stage 4 执行闭环 | **执行与接口层** | Seq Run 假片/控片联排预约、SEMI E116/E157 与 EDA 0.1 s FDC 秒级锁腔 |

### 2.1 腔室准入与匹配 {#chamber-qual}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Chamber Qualification Expansion** | 约束 | 将候选从 Tool 展开至具体 Chamber 集合，校验单腔气路、ESC 温区、OES 视窗状态与 MES 腔室认证 | 根治“整机 UP 即全腔可用”盲视，防止错派至降级或未认证腔室 |
| **Chamber Matching & Soft Dedication** | 约束/策略 | 按 Critical / Semi-Critical / Normal 分层管理匹配池；以软绑定加分替代僵化硬锁，超时或宕机时受控放开 | 消除 4 腔硬绑定带来的 **4.6–5.4 倍**排队税 <span class="ev ev--c">C 案例/估算</span>，同时守住关键层 CD Bias |
| **Chamber-Down Dynamic WPH** | 约束/接口 | 读取 SEMI E116 实时活跃腔数，结合 $\lceil N_w/m \rceil$（无重叠）或稳态 Cascading 流率动态修正完工预测 | 防止 4→2 腔降级时仍按满血 WPH 派料引发 Load Port 阻塞 |

### 2.2 污染、寿命与状态红线 {#contam-pm}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Contamination Hard Block** | 校验 | 查同类型腔室（ICP 导体 / CCP 介质）非对称 From-To 污染矩阵，硬拦截跨区及 F/Cl/Br 禁混组合 | 杜绝金属交叉污染与 $\text{AlF}_x/\text{TiOCl}$ 难清沉积酿成整批报废 |
| **Chamber Dispatch State Gate** | 校验 | 合成 EAP、FDC、工程确认与 Seasoning 进度为独立 `dispatch_state`，拦截恢复期腔接关键批 | 解决“EAP Available ≠ 工艺已恢复”，消除大修后首单 CD 跳变 |
| **RF Hours RUL Pre-Check** | 校验 | 派工前核算单腔预计耗 RF 时长（含片间 WAC 射频耗时与不均匀分腔余量），超 $RUL_{\text{RF}}$ 则改派短批 | 杜绝 3D NAND HARC 等长配方在批中触发硬性 PM 锁机 |
| **Etch R2R Check** | 校验 | 派工前检查 ADI-to-AEI 前馈/反馈 R2R APC 状态，被 Block 或待首片验证的 Lot 不派工（基线项） | 防止上游光刻偏移或腔室漂移未补偿时硬派造成不可逆过刻报废 |

### 2.3 后窗门控与接续保护 {#qtime-down}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Upstream Q-Time Gating** | 校验 | 金属/Low-k 刻蚀派工前查询下游 Strip/Clean 等待及换槽窗，超 $\alpha \cdot Q_{\text{limit}}$ 主动拒派 | 杜绝把安全的 Pre-Etch 批次推进 <30 min 必腐死局 |
| **Leading Qty（水位上货控制）** | 策略 | 监控当前在制 Lot 的剩余加工片数，按预设水位精准触发下一批上料与 AMHS 搬运（基线项） | 防止上太快堵塞腔口或太慢造成机台缺料 |
| **Post-Etch Dynamic Escalation** | 策略 | 基于 MES 精确出腔时间戳按剩余 Slack 动态提权，跌破警戒线强抢下游入口 | 确保高危腐蚀批次第一时间进入去胶与清洗，守住良率底线 |

### 2.4 腔室效率与序列优化 {#opt}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Chamber Count** | 策略 | 选择 PPID/派工组合时优先派发可用并行合格腔体数更多的配方（基线项） | 防止把高并发 4–12 腔机台锁死在单腔运行，最大化有效并行度 |
| **Chamber IDLE Time & Staggered PM** | 策略 | 结合各腔空闲时长优先派给先空闲的腔（基线项），并动态拉开同机各腔 RF Hours 梯度 | 避免冷热腔不均打乱恢复节奏，严防多腔同班共振触达 MTBC |
| **Recipe Train（有界聚合）** | 策略 | 追踪上一批 Recipe Family，同族批次提权连跑并设 $N_{\max} / T_{\max}$ 与打断边界（基线项升级） | 摊薄跨化学 Full WAC、ESC 调温与 Seasoning 假片损耗，兼顾防饥饿 |

### 2.5 辅助片与实时 FDC 闭环 {#exec}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Seq Run（假片/控片联排）** | 接口 | 需要搭 Seasoning、Dummy 或 Monitor 片时，预先锁定 Load Port 协同预约上机（基线项） | 确保 PM 或切线后按规跑满 5–25 片润腔片，避免人工插片脱节 |
| **EDA / FDC Auto-Inhibit & E157 Sync** | 接口 | 接入高速 EDA（0.1 s / $\ge 5,000$ 参数）FDC/VM 异常秒级锁腔，经 SEMI E90/E157 落盘片级腔室映射 | 阻断离线抽检滞后引发的“偏移雪崩”，支持单腔漂移后精准拆批 |

---

## 3 六篇闭环分幅导航（`00` + `01~05`）

- **[00 · 工艺物理与机台机理](../basics/etch.md)** — 干法/湿法机理、CCP/ICP/ALE/低温 HARC、Sheath 压降定义、无重叠 vs 批间重叠降级公式与硬件劣化机理
- **[01 · Chamber 级建模](01-chamber级建模.md)** — 内外部分解架构、CTC 赋时 Petri 网与双臂机械手嵌入 WAC、4→3→2 腔降级 vs 硬绑定 SVG 图、MIP 实证与软绑定治理
- **[02 · PM / Clean / Seasoning](02-PM-clean-seasoning.md)** — 三层嵌套维护、`dispatch_state` 状态机、修正版 RF Hours+WAC RUL 校验公式、PHM 2018 基准与错峰保养
- **[03 · Recipe Family 与污染序列](03-recipe-family与污染序列.md)** — 拆分为导体 ICP 腔内氯/溴/氟碳族矩阵与介质 CCP 腔内聚合物态切换矩阵、Campaign 三模式与打分骨架
- **[04 · Rework 与 Q-time 后窗](04-rework与Qtime后窗.md)** — 铝腐蚀自催化反应链首步补全、Pre-Etch 窗口对齐、下游 Wet Clean 换槽反向门控与 ADI-to-AEI 前馈 APC
- **[05 · 避坑清单与文献索引](05-避坑清单.md)** — 十大实战踩坑点、Hot Lot 排队学完整梯度、OEE 双口径辨析、Stage 1–4 验收清单与权威文献/SEMI 索引
