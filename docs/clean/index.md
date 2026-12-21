---
title: Clean / Wet 清洗
description: 半导体晶圆厂湿法清洗与刻蚀（Clean/Wet）区域 CIM/RTD 实时派工档案：四重核心调度矛盾、Wet Bench 组批/HSP/Bath 寿命/异步 QMS 专有功能谱系与分幅导航。
lab: clean
---

# Clean / Wet 清洗区派工档案

<div class="keyline" markdown>

**清洗区本身不刻图形、不长薄膜，但它决定了全厂一半以上的 Q-time 起点，并坐拥全厂最复杂的“内外耦合组批 + 槽液退化 + 跨区递归时间窗”结构。** 晶圆干燥出槽那一刻，全厂走廊倒计时即刻启动；清洗区排得慢一点或盲目洗太快，后面三四个区全部陷入被动。 <span class="badge badge--done">1.0</span>

</div>

> [!TIP] 前置工艺阅读
> 本分幅聚焦 **CIM/RTD 调度建模、Wet Bench 组批与无等待机械臂调度（HSP）、Bath 换液合并、Batch/SW 动态分流与异步 QMS 入口限流**。如需系统了解 SPM/SC-1/SC-2/DHF/BOE/热磷酸化学机理、IPA/Marangoni 到超临界 $\text{CO}_2$ 干燥演进、Batch vs Single-Wafer 架构对决及 Native Oxide 物理根源，请先阅读独立工艺页 👉 **[Clean / Wet 湿法清洗工艺基础](../basics/clean.md)**。

## 1 调度问题定位：为什么 WET 不能当普通加工区优化

在运筹优化与工业 CIM 建模中，WET 区域与扩散炉并列为全厂复杂度最高的两大工段：**它同时叠加了兼容族批量组批（p-batch）、机台内无等待机械臂调度（HSP）、热力学与化学非线性退化槽液（Bath Life）、五级洁净度专机切分，以及跨站递归互依的 Q-time 走廊约束**。

| 核心矛盾维度 | 关键量化反差与物理根因 | 忽略它的直接后果 |
| :--- | :--- | :--- |
| **组批博弈 vs 无等待 HSP** | 批量湿法槽单批装 **50–100 片（2–4 Lot）**，各化学槽具严苛**无等待（No-Wait）**提篮红线；异构配方混跑引发机械臂冲突与三阶段交叠阻塞 | 为凑满批让急单干等爆 Q-time；随机 FIFO 灌入异构配方导致多槽空转、机械臂死锁甚至晶圆过刻报废 |
| **看不见的 Bath 非线性退化** | 100 °C 未补液 SPM 寿命仅 **~4 h**；165–180 °C 热磷酸受水分-沸点与 **60–120 ppm 溶解硅双边窗口**约束，整槽换液升温耗时 **1–4+ h** | 槽液末期跑关键层导致残留/硅沉淀爆片；夜间低 WIP 盲目换液升温，早高峰前 $\text{H}_2\text{O}_2$ 已空槽热分解耗尽 |
| **五级污染隔离撕裂机台池** | FEOL Ultra-Clean（SEMI Grade 5, 10 ppt）至 BEOL Cu 实行物理与 MES 双重死锁，叠加 CDS 4 路管线与 Multi-Cup 分流，将大池切为 **2–4 台微型专机池** | 微型池单机宕机或换液瞬间抽走 25%–50% 产能；反向跨级回流一次即引发整线金属污染停机 |
| **WET-DIFF 批量错配与递归 Q-time** | 2–4 Lot 湿法槽向 6 Lot（150 片）长周期炉管供料，叠加 **1 h / 4 h / 8 h** 防氧化窗；洗太快炉前超时，洗太慢炉管空等 | 追求 WET 局部利用率反而把 WIP 堆死在走廊上；传统 RTD 堆砌数千手工权重陷入“滑块陷阱（Slider Problem）” |
| **Batch 与 Single-Wafer 异构并存** | 60–90 s 短清洗在 24 腔单片机可达 **800–1,200 WPH** 且零组批等待；30 min 热磷酸在批量槽仍稳出 **200–400+ WPH** | 两套逻辑混用：急单/紧 Q-time 进批量槽白等凑批，或把长刻蚀塞进单片机导致产能崩塌 |

---

## 2 Clean / Wet 专有派工功能谱系（4 组 14 项）

厂商标准 RTD 基线在 WET 区通常给出 5 项核心规则（`Wet Recipe 组合派活`、`Wet Form Batch`、`WET Batch Lot 连续派工`、`WET 瓶颈 Tank`、`GOI Lot`）。在现代 300mm 先进 Fab 中，完整的 WET 派工引擎按决策流水线扩展为 **4 组 14 项专有功能**：

| 分组 | 条数 | 决策阶段 | 管什么 |
| :--- | :---: | :--- | :--- |
| [2.1 污染隔离与能力准入](#qual) | 3 | P0 硬过滤 | 五级洁净度死锁、CDS 管线/回收杯匹配与酸槽 Recipe 组合 |
| [2.2 槽液寿命与换液护栏](#bath) | 3 | P1 运行护栏 | 双维度 RBL 硬校验、热磷酸硅浓度窗口与机会窗口换液合并 |
| [2.3 组批、HSP 与动态分流](#batch) | 4 | P2 排序与组批 | BATC-II 前瞻组批、配方成簇避 HSP 阻塞、Batch/SW 分流与瓶颈槽保护 |
| [2.4 Q-time 门控与异常闭环](#qtime) | 4 | P3 跨站协同 | 虚拟 Pre-Gate 入口限流、异步 QMS/QTCR、WET-DIFF 连续派工与卡死熔断 |

### 2.1 污染隔离与能力准入 {#qual}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **5-Level Contamination Hard Block** | 校验 | 按 FEOL Ultra-Clean / Non-Critical / MEOL / BEOL Cu / Backside 五级硬锁机台与 FOUP；仅允许受控单向借机并强绑复机控片 | 杜绝 10 ppt 级栅氧金属污染与 Cu 回流整线事故 |
| **CDS & Multi-Cup Capability Match** | 约束 | 校验单片机腔室接入的化学干线、废液分流回收杯（酸/碱/溶剂）及 $\text{scCO}_2$ 高压腔配置 | 防止同型号机台因管路或回收杯不兼容导致派工拒片 |
| **Wet Recipe Combination Check** | 约束 | 校验批量槽酸槽组合与前序 Recipe 兼容性，按工艺组合比例派活（厂商基线项） | 防止槽位错配与跨酸碱交叉污染停机 |

### 2.2 槽液寿命与换液护栏 {#bath}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Dual-Dimension RBL Check** | 校验 | 实时抓取各槽时间寿命与片数寿命（多源取最保守），硬校验 `RBL_remaining ≥ Immersion_Time + Buffer` | 消除中途触顶拒片与末期洗不净缺陷 |
| **Hot $\text{H}_3\text{PO}_4$ Si-Window & Seasoning Sync** | 校验/接口 | 联动在线硅浓度监测（60–120 ppm 红线）触发 Feed & Bleed；升温尾声联动 OHT 预置润槽假片与控片 | 防新酸欠润槽伤氧化硅、防过饱和析出 $\text{SiO}_2$ 颗粒爆片 |
| **Opportunity Dump & Fill Merge** | 策略 | 槽液进入末期（如最后 15%）且贴近 WIP 波谷或高波次 Q-time 到达前，主动合并提前换液升温 | 杜绝高峰撞车换液停机与夜间空槽 $\text{H}_2\text{O}_2$ 白白热分解 |

### 2.3 组批、HSP 与动态分流 {#batch}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Wet Form Batch & BATC-II Look-Ahead** | 策略 | 结合兼容族最大/最小片数与上游到达预测动态权衡凑满批与立刻欠载放行，紧 Q-time/Hot Lot 触发紧急半批放行（基线项升级） | 解决满批率与组批等待（BT）/ 走廊超时之间的核心冲突 |
| **HSP Recipe Clustering & Bottleneck Tank Guard** | 策略 | 将槽位路径与节拍相近的配方成簇连排以压缩 HSP 启动/收尾交叠空转；保护瓶颈 Tank 不 Idle（基线项升级） | 抑制机械臂碰撞、多槽阻塞死锁与瓶颈槽空转 |
| **Batch vs. Single-Wafer Dynamic Routing** | 策略 | 常态长刻蚀/宽窗口走批量槽降 CoO；Hot Lot、极紧 Q-time（$< 1\text{–}2\text{ h}$）与批量槽溢流自动切单片快车道 | 兼顾高吞吐低成本与极紧交期/防氧化零等待 |
| **Chamber-Down & $\text{scCO}_2$ Bottleneck Sync** | 约束/策略 | 实时感知单片机单腔屏蔽（91.7%/95.8% 降级）与稀缺高压 $\text{scCO}_2$ 干燥腔节拍，防湿态液膜转移超时 | 防止异构稀缺腔室成为隐蔽内瓶颈导致图案倒塌 |

### 2.4 Q-time 门控与异常闭环 {#qtime}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Pre-Gate Gating & Async QMS (Kanban/MILP/RL)** | 校验/接口 | 在清洗前设立虚拟门控，由异步 QMS 结合下游炉管进度发放 Kanban 令牌或放行配额，破除手工权重滑块陷阱 | 根治“洗得太快堵死走廊”与 WET-DIFF 批量错配超时 |
| **WET-DIFF Batch Continuous Dispatch & QTCR** | 策略 | 依据 WET-DIFF 预组批结果连续派工同炉批次；洗后按机台干燥完成事件起算，以 QTCR + 局部流因子顶置队列（基线项升级） | 避免同炉批次分批出槽让先出批在炉前干等超时 |
| **GOI / Monitor Lot Auto-Dispatch** | 接口 | 支持 GOI 测机批与炉管单跑 FML 自动派工及资格验证穿插（厂商基线项） | 保障测机批按期放行，不被大宗量产无限挤压 |
| **Hoist Jam Meltdown & Token Release** | 接口 | 批量槽卡死/EMO 时 EAP 锁定超刻秒数自动 Hold、`Tool_Hold` 停派并**即时释放下游炉管 Kanban 令牌** | 阻断“死批锁死活炉”引发二次全厂产能雪崩 |

---

## 3 分幅导航

- **[01 · Bath 寿命、组批合流与 HSP 调度](01-bath寿命与合流.md)** — 双维度 RBL 与多源保守原则、热磷酸硅浓度与 Opportunity Dump & Fill、BATC-II 兼容族合流、无等待机械臂调度（HSP）与内外耦合、Batch/SW 动态分流
- **[02 · Q-time 走廊起点与入口限流协同](02-走廊起点.md)** — HF-last Native Oxide 动力学、干燥完成精确事件计时与重洗红线、虚拟 Pre-Gate 与异步 QMS/Kanban/QTCR、批量槽卡死 ESHS 红线与六大实操避坑清单
- **前置工艺基础**：[Clean / Wet 湿法清洗工艺基础](../basics/clean.md) · **通用走廊方法**：[G2 时间窗走廊](../common/02-qtime-corridor.md) · [窗口建模](../topics/qtime/01-窗口建模.md)
