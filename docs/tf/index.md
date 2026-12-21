---
title: TF 薄膜沉积
description: 半导体晶圆厂薄膜沉积（Thin Film, TF）区域 CIM/RTD 实时派工档案：Cluster Tool 腔体级调度定位、五组十五项专有派工功能谱系与分幅导航。
lab: tf
---

# TF 薄膜区派工档案

<div class="keyline" markdown>

**对 RTD 而言，Thin Film（薄膜沉积，TF）是晶圆厂中工序道次最多（先进节点 >100 道）、硬件拓扑最异构的增材制造区域。** 它的核心不是“找一台空闲机”，而是围绕**双级真空串联、Twin-Chamber 双腔共用与 MSSD 四站顺序沉积**等复杂拓扑，在腔体级求解**非线性降级、防批中干洗/换靶、软硬 Dedication 与跨区 Q-time 门控**。 <span class="badge badge--done">1.0</span>

</div>

> [!TIP] 前置工艺阅读
> 本分幅聚焦 **Cluster Tool 腔体级调度、单腔非线性降级预测、Dedication 与靶材/膜厚剩余寿命卡控、R2R/VM/FDC 闭环与跨区 Q-time 门控**。如需系统了解 PVD/CVD/ALD/ECP 四大沉积机理、与 DIFF 炉管 LPCVD 的边界、法拉第镀铜方程及 300 mm 主流平台硬件架构，请先阅读独立工艺页 👉 **[Thin Film 薄膜沉积工艺基础](../basics/tf.md)**。

## 1 调度问题定位：为什么 TF 绝不是“均质多腔服务器”

在 300 mm 晶圆厂中，TF 区域同时叠加了**强硬件拓扑耦合降级、双维度耗材寿命硬卡控、金属污染隔离碎片化与三条严苛跨区 Q-time 走廊**四大难题：

| 核心矛盾维度 | 关键量化反差 | 忽略它的直接后果 |
| :--- | :--- | :--- |
| **非线性拓扑降级（“幽灵产能”）** | Endura 掉瓶颈腔折损 **50%**、掉唯一 Pre-Clean 归零；Producer 共享泵双腔成对掉 **33.3%**；ALTUS 1 号成核站宕机整腔 **100% 停摆** | 按“可用腔数/总腔数”线性估算 WPH，放行上游 Q-time 批次后下游瞬间爆仓超时 |
| **批中触发干洗 / 换靶** | CVD 累计 **1–5 µm** 强制 $\text{NF}_3$ 干洗（15–30 min）+ 200 nm 润腔；PVD 换靶 + 烧靶耗时 **~4 h** | 25 片厚膜大货跑至半程触发干洗/换靶，首片效应造成批内前后半批膜厚与颗粒阶跃分层 |
| **污染隔离 × 硬绑定碎片化** | FEOL Non-Cu / BEOL Cu 物理隔离 + 含氟/无氟/掺杂隔离，再叠加人工 Hard Dedication | 机台池被切碎成“死胡同”，黄金腔室一进干洗或 PM，产品线全线停滞 |
| **静态节拍 vs 动态漂移** | GlobalFoundries WSC 2023 实测：传统静态加工时长预测 MAE 高达 **228.6 s（CVD）/ 373.6 s（MDX）** | 无法精准预判“下一台可用腔”，导致腔间负载失衡与 Q-time 预约失真 |
| **增材返工与跨区双段窗** | 返工需剥离重镀（占 **2–3×** 资源）；ECP 室温自退火致 CMP 去除率跳变达 **50%** | 漏控 `PVD→ECP→Anneal→CMP` 窗口或低估返工系数，诱发批量良率与产能塌方 |

## 2 TF 专有派工功能谱系（5 组 15 项）

厂商最小基线清单在 TF 区通常仅列出 `Recipe Group` 一项；但在真实 300 mm 量产线中，一套完整的 TF 腔体级 RTD 引擎必须覆盖 **5 组 15 项核心功能**（口径与全站一致：**校验**改可派性、**约束**改候选集、**策略**改顺序、**接口**传状态与闭环）：

| 分组 | 条数 | 决策阶段 | 管什么 |
| :--- | :---: | :--- | :--- |
| [2.1 拓扑感知与能力矩阵](#topo) | 3 | P0 候选过滤 | 腔体级资格、非线性降级拓扑映射与驻留时间约束（RTC） |
| [2.2 污染隔离与 Dedication](#dedic) | 3 | P0/P2 准入与权衡 | FEOL/BEOL 金属污染硬隔离、三层 Dedication 与温区聚合 |
| [2.3 靶材、累计膜厚与辅助流程](#life) | 4 | P0/P2 耗材闭环 | 批前剩余寿命硬卡控、短批拼凑、换靶/PM 错峰与润腔/控片穿插 |
| [2.4 跨区 Q-time 上游门控](#qtime) | 2 | P0/P1 跨区协同 | Wet→ALD、PVD→ECP、ECP→Anneal→CMP 门控与动态提权 |
| [2.5 R2R / VM / FDC E157 闭环](#apc) | 3 | P3 实时反馈 | 动态加工时长预测、IM/VM 驱动 R2R 预补偿与 E157 腔室自动锁机 |

### 2.1 拓扑感知与能力矩阵 {#topo}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Recipe Group & Chamber Capability** | 约束 | 细化至腔室/工位级的气路 MFC、靶材材质、温区池与工艺认证矩阵（厂商基线升级） | 防止跨化学体系或跨金属靶错派 |
| **Topology-Aware Degraded Capacity** | 约束/模型 | 显式建模 Endura 串联、Producer 双腔联动、VECTOR/ALTUS MSSD 4 站耦合与 XP8 8 腔并行的非线性折损 | 根除“幽灵产能”，单腔宕机瞬时重算有效 WPH 与准入资格 |
| **Cluster RTC & Mini-Batch Check** | 约束 | 校验真空串联集群的晶圆驻留时间约束（RTC）；对 TEL NT333 等半批量空间 ALD 执行 6/12 片小批量组批权衡 | 防止热预算超标与半批量空间 ALD 严重欠载 |

### 2.2 污染隔离与 Dedication {#dedic}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Metal & Chemistry Contamination Block** | 校验 | 强制拦截 FEOL Non-Cu 与 BEOL Cu 混跑，以及含氟（$\text{WF}_6$）/无氟、掺杂/本征介质跨腔混跑 | 杜绝金属毒化前段栅氧与化学交叉污染 |
| **3-Tier Soft/Hard Dedication Matrix** | 约束/策略 | 严格区分工艺锁定（硬）、Matching 分组（硬，PM 重置）与质量偏好（软，配合 R2R 腔级预补偿与溢出阈值释放） | 打破滥用 Hard Dedication 造成的机台池死锁 |
| **Bounded Campaigning（温区/体系聚合）** | 策略 | 对同化学体系与同 AlN 加热盘温区批次赋予聚合权重，并配套最大等待防饿死上限与急单插队机制 | 抑制高频干洗与大热容陶瓷盘跨温区热滞后损耗 |

### 2.3 靶材、累计膜厚与辅助流程 {#life}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Pre-Lot Remaining-Life Hard Gate** | 校验 | 批前硬核验 $T_{\max} - T_{\text{curr}} \ge n_c \cdot h_{\text{recipe}} + \Delta_{\text{safety}}$（CVD 膜厚）与靶材剩余 kWh（PVD） | 彻底杜绝 25 片大货跑至半程触发强制干洗或靶材耗尽 |
| **Target Segmented Eligibility (A/B/C/D)** | 校验/约束 | 由系统自动累加 kWh/脉冲/液位计算 Break-in / Stable / Warning / EOL 分段，与 Dedication 联合输出 A/B/C/D 可用等级 | 防止人工滞后更新导致末期靶材错派关键层 |
| **Short-Lot Fitting & PM/Target Staggering** | 策略 | 残余寿命不足大货时自动拼凑薄层/工程短批吃干榨净；同群多台 PVD 主动拉开剩余 kWh 错峰换靶/烧靶 | 压低耗材浪费与同群集中换靶导致的下游断流 |
| **Seasoning Lock & Monitor Window Insert** | 校验/策略 | 干洗/PM 后强制锁定 200 nm 润腔或挡片 Pasting 状态；在控片到期预警窗结合切换空隙自动调配挡控片盒 | 消除首片效应与控片超期锁腔 |

### 2.4 跨区 Q-time 上游门控 {#qtime}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Upstream Gating（跨区上游门控）** | 校验 | 在 Wet Clean、PVD CuBS、ECP 投片前核验下游有效在产腔数、排队耗时与即将触发的干洗/换靶窗口，不达标即拦截 | 在时钟启动前拦截拥堵（WSC 仿真降 Flow Factor 高达 25%） |
| **Slack-Based Preemption & Reserve** | 策略 | 已进入 `Wet→ALD`、`PVD→ECP`、`ECP→Anneal→CMP` 计时区的批次按剩余宽裕度动态提权并预留腔室 | 防铜种子氧化空洞与铜晶粒室温自退火离散 |

### 2.5 R2R / VM / FDC E157 闭环 {#apc}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Dynamic Processing Time Prediction** | 接口/模型 | 融合前后批序列与动态腔室状态预测加工时长与“下一可用腔”（参考 WSC 2023 Attention-DL 降 MAE 43%–51%） | 消除静态表数分钟级预测偏差，提升腔室级负载均衡 |
| **IM / VM + R2R Chamber Pre-Compensation** | 接口 | 联动集成量测（IM）与虚拟量测（VM + RI 可信度）驱动 d-EWMA/ADRC 腔级补偿；事件触发重置 `feedback_age` | 补偿靶材沟槽与腔壁老化漂移，节约 5%–10% 靶材消耗 |
| **SEMI E157 / EDA Auto Chamber Hold** | 接口 | 通过 E157 与 Interface A 锚定“腔室 + 配方步 + 晶圆”，捕获微拉弧、RGA 微漏、RF 异常即秒级锁单腔不锁整机 | 阻断偏移雪崩连片报废，保住同机台其余健康腔室产能 |

## 3 分幅导航

- [01 · Cluster 拓扑降级、Dedication 与靶材寿命](01-dedication与靶材.md) — 四大拓扑非线性降级矩阵、动态完工预测、三层 Dedication 与污染隔离、靶材 kWh 分段与 CVD 累计膜厚防批中卡控、短批拼凑与换靶错峰
- [02 · 膜厚 R2R/VM 闭环、跨区 Q-time 与返工治理](02-膜厚反馈与返工.md) — d-EWMA/ADRC 与 IM/VM 闭环、SEMI E157/EDA 腔室级 FDC 熔断、三条跨区 Q-time 上游门控、润腔/控片穿插、返工 2–3× 资源建模与六大避坑清单
- 工艺原理前置阅读：[Thin Film 薄膜沉积工艺基础](../basics/tf.md) · 指标口径：[方法论 · 指标体系](../method/metrics.md)
