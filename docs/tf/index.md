---
title: TF 薄膜沉积
description: 半导体晶圆厂薄膜沉积（Thin Film, TF）区域 CIM/RTD 实时派工档案：四大硬件拓扑单腔故障降级 SVG 对比、五组十五项专有派工功能谱系与分幅导航。
doc_type: "zone_overview"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm"
semi_standards:
  - "SEMI E10"
  - "SEMI E79"
  - "SEMI E116"
  - "SEMI E125"
  - "SEMI E134"
  - "SEMI E157"
  - "SEMI E164"
lab: tf
---

# TF 薄膜区派工档案

<div class="keyline" markdown>

**TF 是晶圆厂中工序道次最多（先进节点 >100 道）、硬件拓扑最异构的增材制造区域。** 派工核心不是“找一台空闲机”，而是围绕四大 Cluster Tool 物理拓扑，在腔体级求解**非线性降级、防批中干洗/换靶、软硬 Dedication、半批量 ALD 组批与跨区 Q-time 门控**。 <span class="badge badge--done">3.0</span>

</div>

> [!TIP] 前置工艺阅读
> 本页聚焦 **CIM/RTD 腔体级调度与闭环功能谱系**；PVD/CVD/ALD/ECP 机理、法拉第镀铜方程与易损件物理细节请见 👉 **[Thin Film 薄膜沉积工艺基础](../basics/tf.md)**。

## 1 四大硬件拓扑单腔故障降级对比

把 300 mm TF 机台误当“均质多腔服务器”，会在单腔宕机时制造致命的**“幽灵产能”**。下图对比四大主流硬件拓扑在**单一工艺腔/工位故障**时的真实有效产能折损：

<figure class="atlas-figure">
<svg viewBox="0 0 760 218" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="300mm TF 四大硬件拓扑单腔故障降级对比">
  <rect x="0" y="0" width="760" height="218" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
  <text x="20" y="25" font-size="13" font-weight="600" fill="#0f172a">300 mm TF 四大硬件拓扑：单腔 / 单站故障时的非线性产能折损对比</text>

  <!-- Card 1: Endura Serial -->
  <rect x="18" y="42" width="172" height="158" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
  <text x="104" y="61" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">AMAT Endura（串联）</text>
  <rect x="34" y="75" width="44" height="24" rx="4" fill="#dbeafe" stroke="#3b82f6"/>
  <text x="56" y="91" text-anchor="middle" font-size="9.5" fill="#1e3a8a">PreCln</text>
  <line x1="78" y1="87" x2="92" y2="87" stroke="#64748b" stroke-width="1.4"/>
  <rect x="92" y="75" width="38" height="24" rx="4" fill="#dcfce7" stroke="#16a34a"/>
  <text x="111" y="91" text-anchor="middle" font-size="9.5" fill="#14532d">TaN×2</text>
  <line x1="130" y1="87" x2="140" y2="87" stroke="#64748b" stroke-width="1.4"/>
  <rect x="140" y="75" width="34" height="22" rx="4" fill="#dcfce7" stroke="#16a34a"/>
  <text x="157" y="89" text-anchor="middle" font-size="9" fill="#14532d">Cu 1</text>
  <rect x="140" y="102" width="34" height="22" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-dasharray="3,2"/>
  <text x="157" y="116" text-anchor="middle" font-size="9" font-weight="700" fill="#b91c1c">Cu ✕</text>
  <text x="104" y="148" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">瓶颈腔掉 1：−50%</text>
  <text x="104" y="165" text-anchor="middle" font-size="9.5" fill="#475569">唯一 Pre-Clean 故障：归零</text>
  <text x="104" y="182" text-anchor="middle" font-size="9" fill="#64748b">须校验 RTC 驻留与路径连通</text>

  <!-- Card 2: Producer Twin-Chamber -->
  <rect x="202" y="42" width="172" height="158" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
  <text x="288" y="61" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">AMAT Producer（双腔）</text>
  <!-- Pair 1 -->
  <rect x="218" y="76" width="38" height="44" rx="4" fill="#dcfce7" stroke="#16a34a"/>
  <text x="237" y="96" text-anchor="middle" font-size="9" fill="#14532d">A1</text>
  <text x="237" y="110" text-anchor="middle" font-size="9" fill="#14532d">A2</text>
  <!-- Pair 2 -->
  <rect x="269" y="76" width="38" height="44" rx="4" fill="#dcfce7" stroke="#16a34a"/>
  <text x="288" y="96" text-anchor="middle" font-size="9" fill="#14532d">B1</text>
  <text x="288" y="110" text-anchor="middle" font-size="9" fill="#14532d">B2</text>
  <!-- Pair 3 down together -->
  <rect x="320" y="76" width="38" height="44" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-dasharray="3,2"/>
  <text x="339" y="96" text-anchor="middle" font-size="9" font-weight="700" fill="#b91c1c">C1 ✕</text>
  <text x="339" y="110" text-anchor="middle" font-size="9" font-weight="700" fill="#b91c1c">C2 联动</text>
  <text x="288" y="148" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">单腔故障成对停：−33.3%</text>
  <text x="288" y="165" text-anchor="middle" font-size="9.5" fill="#475569">（而非 1/6 = 16.7%）</text>
  <text x="288" y="182" text-anchor="middle" font-size="9" fill="#64748b">共享真空泵 / 气柜 / 干洗</text>

  <!-- Card 3: VECTOR MSSD -->
  <rect x="386" y="42" width="172" height="158" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
  <text x="472" y="61" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Lam VECTOR / ALTUS</text>
  <circle cx="472" cy="98" r="29" fill="#f1f5f9" stroke="#64748b" stroke-width="1.2"/>
  <rect x="452" y="76" width="18" height="18" rx="3" fill="#fee2e2" stroke="#dc2626"/>
  <text x="461" y="88" text-anchor="middle" font-size="8.5" font-weight="700" fill="#b91c1c">S1✕</text>
  <rect x="474" y="76" width="18" height="18" rx="3" fill="#fef3c7" stroke="#d97706"/>
  <text x="483" y="88" text-anchor="middle" font-size="8.5" fill="#92400e">S2</text>
  <rect x="452" y="98" width="18" height="18" rx="3" fill="#fef3c7" stroke="#d97706"/>
  <text x="461" y="110" text-anchor="middle" font-size="8.5" fill="#92400e">S4</text>
  <rect x="474" y="98" width="18" height="18" rx="3" fill="#fef3c7" stroke="#d97706"/>
  <text x="483" y="110" text-anchor="middle" font-size="8.5" fill="#92400e">S3</text>
  <text x="472" y="148" text-anchor="middle" font-size="11" font-weight="700" fill="#b91c1c">MSSD 四站耦合：−100%</text>
  <text x="472" y="165" text-anchor="middle" font-size="9.5" fill="#475569">单站故障常整腔停摆</text>
  <text x="472" y="182" text-anchor="middle" font-size="9" fill="#64748b">每站仅长 h/4，整腔核总厚</text>

  <!-- Card 4: ASM XP8 -->
  <rect x="570" y="42" width="172" height="158" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
  <text x="656" y="61" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">ASM XP8（8 独立腔）</text>
  <!-- 2 rows of 4 chambers -->
  <rect x="594" y="76" width="26" height="20" rx="3" fill="#dcfce7" stroke="#16a34a"/><text x="607" y="89" text-anchor="middle" font-size="8.5" fill="#14532d">C1</text>
  <rect x="624" y="76" width="26" height="20" rx="3" fill="#dcfce7" stroke="#16a34a"/><text x="637" y="89" text-anchor="middle" font-size="8.5" fill="#14532d">C2</text>
  <rect x="654" y="76" width="26" height="20" rx="3" fill="#dcfce7" stroke="#16a34a"/><text x="667" y="89" text-anchor="middle" font-size="8.5" fill="#14532d">C3</text>
  <rect x="684" y="76" width="26" height="20" rx="3" fill="#dcfce7" stroke="#16a34a"/><text x="697" y="89" text-anchor="middle" font-size="8.5" fill="#14532d">C4</text>
  <rect x="594" y="102" width="26" height="20" rx="3" fill="#dcfce7" stroke="#16a34a"/><text x="607" y="115" text-anchor="middle" font-size="8.5" fill="#14532d">C5</text>
  <rect x="624" y="102" width="26" height="20" rx="3" fill="#dcfce7" stroke="#16a34a"/><text x="637" y="115" text-anchor="middle" font-size="8.5" fill="#14532d">C6</text>
  <rect x="654" y="102" width="26" height="20" rx="3" fill="#dcfce7" stroke="#16a34a"/><text x="667" y="115" text-anchor="middle" font-size="8.5" fill="#14532d">C7</text>
  <rect x="684" y="102" width="26" height="20" rx="3" fill="#fee2e2" stroke="#dc2626" stroke-dasharray="3,2"/><text x="697" y="115" text-anchor="middle" font-size="8.5" font-weight="700" fill="#b91c1c">C8✕</text>
  <text x="656" y="148" text-anchor="middle" font-size="11" font-weight="700" fill="#15803d">近似线性降级：−12.5%</text>
  <text x="656" y="165" text-anchor="middle" font-size="9.5" fill="#475569">其余 7 腔独立续跑</text>
  <text x="656" y="182" text-anchor="middle" font-size="9" fill="#64748b">状态空间大（独立温区/干洗）</text>
</svg>
<figcaption>图 1：300 mm TF 四大物理拓扑在单一腔室/工位故障下的有效产能折损对比。RTD 必须显式建模拓扑，严禁线性均分估算 WPH。 <span class="ev ev--b">B 原厂规格</span></figcaption>
</figure>

核心调度矛盾还包括：**批中触发干洗（1–5 µm / 15–30 min）或换靶（~4 h 烧靶）**造成的批内分层、**污染隔离 × 硬绑定死胡同**、**静态加工时长表数分钟级误差**（GlobalFoundries WSC 2023 实测 MAE：CVD 228.6 s / MDX 373.6 s <span class="ev ev--a">A 文献/SEMI</span>），以及**增材返工（2–3× 资源）与 ECP 室温自退火致 CMP 去除率跳变约 50%**。

## 2 TF 专有派工功能谱系（5 组 15 项）

厂商最小基线清单在 TF 区通常仅列出 `Recipe Group` 一项；真实 300 mm 量产线需覆盖 **5 组 15 项核心功能**（**校验**改可派性、**约束**改候选集、**策略**改顺序、**接口**传状态与闭环）：

| 分组 | 条数 | 决策阶段 | 管什么 |
| :--- | :---: | :--- | :--- |
| [2.1 拓扑感知与能力矩阵](#topo) | 3 | **Stage 1** · 候选过滤 | 腔体级资格、非线性降级拓扑映射与驻留时间约束（RTC） |
| [2.2 污染隔离与 Dedication](#dedic) | 3 | **Stage 1/3** · 准入与权衡 | FEOL/BEOL 金属污染硬隔离、三层 Dedication 与温区聚合 |
| [2.3 靶材、累计膜厚与辅助流程](#life) | 4 | **Stage 2/3** · 耗材闭环 | 批前剩余寿命硬卡控、短批拼凑、换靶/PM 错峰与润腔/控片穿插 |
| [2.4 跨区 Q-time 上游门控](#qtime) | 2 | **Stage 2** · 跨区协同 | Wet→ALD、PVD→ECP、ECP→Anneal→CMP 门控与动态提权 |
| [2.5 R2R / VM / FDC E157 闭环](#apc) | 3 | **Stage 4** · 实时反馈 | 动态加工时长预测、IM/VM 驱动 R2R 预补偿与 E157 腔室自动锁机 |

### 2.1 拓扑感知与能力矩阵 {#topo}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Recipe Group & Chamber Capability** | 约束 | 细化至腔室/工位级的气路 MFC、靶材材质、温区池与工艺认证矩阵 | 防止跨化学体系或跨金属靶错派 |
| **Topology-Aware Degraded Capacity** | 约束/模型 | 显式建模 Endura 串联、Producer 双腔联动、VECTOR/ALTUS MSSD 4 站耦合与 XP8 8 腔并行的非线性折损 | 根除“幽灵产能”，单腔宕机瞬时重算有效 WPH 与准入资格 |
| **Cluster RTC & Mini-Batch Check** | 约束 | 校验真空串联集群的晶圆驻留时间约束（RTC · ROPN 模型）；对 TEL NT333 等半批量空间 ALD 执行 6/12 片组批权衡 | 防止热预算超标与半批量空间 ALD 严重欠载 |

### 2.2 污染隔离与 Dedication {#dedic}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Metal & Chemistry Contamination Block** | 校验 | 强制拦截 FEOL Non-Cu 与 BEOL Cu 混跑，以及含氟（$\text{WF}_6$）/无氟、掺杂/本征介质跨腔混跑 | 杜绝金属毒化前段栅氧与化学交叉污染 |
| **3-Tier Soft/Hard Dedication Matrix** | 约束/策略 | 严格区分工艺锁定（硬）、Matching 分组（硬，PM 重置）与质量偏好（软，配合 R2R 腔级预补偿与溢出阈值释放） | 打破滥用 Hard Dedication 造成的机台池死锁 |
| **Bounded Campaigning（温区/体系聚合）** | 策略 | 对同化学体系与同 AlN 加热盘温区批次赋予聚合权重，并配套最大等待防饿死上限与急单插队机制 | 抑制高频干洗与大热容陶瓷盘跨温区热滞后损耗 |

### 2.3 靶材、累计膜厚与辅助流程 {#life}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Pre-Lot Remaining-Life Hard Gate** | 校验 | 批前硬核验 CVD 累计膜厚（含 MSSD 单工位 $h/4$ 修正）与 PVD 靶材剩余 kWh、ECP 安培小时（Ah）寿命 | 彻底杜绝 25 片大货跑至半程触发强制干洗或靶材耗尽 |
| **Target Segmented Eligibility (A/B/C/D)** | 校验/约束 | 由系统自动累加 kWh/脉冲/液位计算 Break-in / Stable / Warning / EOL 分段，与 Dedication 联合输出 A/B/C/D 可用等级 | 防止人工滞后更新导致末期靶材错派关键层 |
| **Short-Lot Fitting & PM/Target Staggering** | 策略 | 残余寿命不足大货时自动拼凑薄层/工程短批吃干榨净；同群多台 PVD 主动拉开剩余 kWh 错峰换靶/烧靶 | 压低耗材浪费与同群集中换靶导致的下游断流 |
| **Seasoning Lock & Monitor Window Insert** | 校验/策略 | 干洗/PM 后强制锁定 200 nm 润腔或挡片 Pasting 状态；利用并行腔节拍隐藏条件干洗，预警窗穿插控片 | 消除首片效应与控片超期锁腔 |

### 2.4 跨区 Q-time 上游门控 {#qtime}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Upstream Gating（跨区上游门控）** | 校验 | 在 Wet Clean、PVD CuBS、ECP 投片前核验下游有效在产腔数、排队耗时与即将触发的干洗/换靶窗口，不达标即拦截 | 在时钟启动前拦截拥堵（WSC 仿真降 Flow Factor 高达 25%） |
| **Slack-Based Preemption & Reserve** | 策略 | 已进入 `Wet→ALD`、`PVD→ECP`、`ECP→Anneal→CMP` 计时区的批次按剩余宽裕度动态提权并预留腔室 | 防铜种子氧化空洞与铜晶粒室温自退火离散 |

### 2.5 R2R / VM / FDC E157 闭环 {#apc}

| 功能 | 类型 | 工程描述 | 对应调度问题 |
| :--- | :--- | :--- | :--- |
| **Dynamic Processing Time Prediction** | 接口/模型 | 融合前后批序列与动态腔室状态预测加工时长与“下一可用腔”（WSC 2023 Attention-DL 降 MAE 43%–51%） | 消除静态表数分钟级预测偏差，提升腔室级负载均衡 |
| **IM / VM + R2R Chamber Pre-Compensation** | 接口 | 联动集成量测（IM）与虚拟量测（VM + RI 可信度）驱动 d-EWMA/ADRC 腔级补偿；事件触发重置 `feedback_age` | 补偿靶材沟槽与腔壁老化漂移，节约 5%–10% 靶材消耗 |
| **SEMI E157 / EDA Auto Chamber Hold** | 接口 | 通过 E157 与 Interface A 锚定“腔室 + 配方步 + 晶圆”，捕获微拉弧、RGA 微漏、RF 异常即秒级锁单腔不锁整机 | 阻断偏移雪崩连片报废，保住同机台其余健康腔室产能 |

## 3 分幅导航

- **[01 · Cluster 拓扑降级、Dedication 与靶材寿命](01-dedication与靶材.md)** — 四大拓扑非线性降级矩阵、动态完工预测、三层 Dedication、靶材 kWh 分段与 MSSD 四站累计膜厚修正
- **[02 · 膜厚 R2R/VM 闭环、跨区 Q-time 与返工治理](02-膜厚反馈与返工.md)** — d-EWMA/ADRC 与 IM/VM 闭环、SEMI E157 熔断、三条跨区 Q-time 门控、非关键介质层补镀边界与返工治理
- **[03 · ECP 电化学镀铜、半批量 ALD 与 RTC 调度](03-ECP与半批量ALD调度.md)** — 多镀槽软降级 vs 共享镀液箱整机停机、安培小时寿命门控、TEL NT333 6/12 片 Mini-Batching、Wu & Zhou ROPN 驻留时间约束与条件干洗隐藏
- **[04 · TF 五维 KPI、上线避坑清单与文献索引](04-KPI与文献索引.md)** — TF 五维验收 KPI 基准、Shadow Mode 避坑清单与权威文献/SEMI E157 分级索引
- **关联链接**：[Thin Film 薄膜沉积工艺基础](../basics/tf.md) · [CMP 研磨区派工档案](../cmp/index.md) · [指标体系](../method/metrics.md) · [约束体系](../method/constraints.md) · [规则库](../method/rule-library.md) · [Q-time 走廊](../topics/qtime-corridor.md) · [支撑资源](../topics/support-resource.md) · [APS-RTS-RTD 闭环](../method/aps-rts-rtd-loop.md)
