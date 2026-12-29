---
title: "01 · Etch Chamber 级建模"
description: "300 mm 刻蚀集群机台内外部分解调度架构、CTC 赋时 Petri 网/K-周期稳态与双臂机械手嵌入 WAC、4→3→2 腔降级 vs 硬绑定排队倍率图及软绑定治理。"
doc_type: "zone_method"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E87", "E90", "E116", "E157"]
---

# 01 · Etch Chamber 级建模

<div class="keyline" markdown>

**Etch 的真实调度资源不是 Tool，而是 Chamber。** 随着 300 mm 刻蚀机从 4–6 腔径向星型迈向 8–12 腔高密度双排对置架构（TEL Episode UL、AMAT Vistara），Tool 级派工只能回答“这台机能不能开”，完全无法回答“哪几个腔组合跑才稳、掉 1 个腔节拍跌多少、以及如何避免硬绑定带来的 5 倍排队税”。 <span class="badge badge--done">v3.0</span>

</div>

---

## 1 集群机台内外部分解调度架构

按照 Mönch 等人（2011）及 IEEE TSM 工业实践确立的标准架构，300 mm 刻蚀集群机台调度严格解耦为两个层级：

### 1.1 内部调度（Internal Scheduling · CTC 与 Tae-Eog Lee 学派）

机台本地控制器（CTC）负责管理真空传输模块（VTM）单/双臂机械手在双负载锁（LL1/LL2）与各工艺腔（PM1–PM12）之间的秒级搬运序列。以 **Tae-Eog Lee** 团队为代表的集群机台调度理论（*IEEE TSM / IEEE T-ASE*）确立了三个核心工程方法 <span class="ev ev--a">A 文献/SEMI</span>：

- **赋时 Petri 网（Timed Petri Nets）与 K-周期稳态（K-Cyclic Schedule）**：针对无中间缓存（No-Buffer）且存在串联步序（如金属刻蚀 PM1/2 → 原位钝化/去胶 PM3/4）或重入流的集群机台，通过赋时 Petri 网精确建模搬运时延、腔室加工时间与滞留上限，求解无死锁的最优 1-周期/K-周期稳态机械手节拍，并严格证明**晶圆完工后滞留延迟（Wafer Residency Delay）上界**（防止残余活性气与高温持续侵蚀亚 20 nm 图形）；
- **双臂机械手将片间 WAC 嵌入节拍**：单臂机械手必须先卸出完工晶圆、放回负载锁，再取新片送入，WAC（无晶圆自动干洗）与装卸难以重叠；**双臂 Swap 机械手**可在晶圆出腔瞬间并行完成交换，或在周期调度中将短时片间 WAC 精确嵌入“等待上一腔完工/负载锁切换”的空闲时间隙内，显著摊薄干洗对整机有效 WPH 的侵蚀；
- **多批次瞬态与切换控制**：在换批或单腔突发故障时，CTC 需平滑过渡至新稳态周期，避免真空腔内出现晶圆超滞留报警。

### 1.2 外部调度（External Scheduling · Fab 级排程器 + RTD）

在数小时视野内规划批次—机台—合格腔室组合分配（周期性 MIP/CP 排程），并由毫秒级 RTD 在上料瞬间完成实时防呆校验（Preflight Check）与突发降级兜底。

---

## 2 三层资源模型与 SEMI 接口底座

刻蚀外部派工必须穿透整机外壳，建立覆盖 **Tool → Chamber → Downstream** 的三层资源模型：

| 资源层级 | 核心建模实体 | 对应的 SEMI 标准与数据来源 | 调度作用 |
| :--- | :--- | :--- | :--- |
| **Layer 1: Tool（整机外壳）** | 3–4 个 Load Ports、EFEM 大气机械手、双 Load Lock、VTM 机械手、整机 PM/宕机态 | SEMI E10 / E87（载具与端口状态） | 决定批间重叠（Lot Cascading）上限、端口换批开销（典型 ~120 s）与共享 LL/VTM 拥堵边界 |
| **Layer 2: Chamber（工艺腔体）** | PM1–PM12 独立资格、Matching Group、ESC 温区、RF Hours、WAC/Seasoning、污染态、OES 视窗态 | SEMI E116（子模块 EPT）+ SEMI E157（模块工艺追踪 MPT）+ EDA 0.1 s 传感 | 决定真实并行度、单腔良率资格、降级 WPH 与防批中 PM 锁腔 |
| **Layer 3: Downstream（下游接续）** | 原位/独立 Strip 去胶机、Wet Clean 单片/槽式清洗机（含换槽窗）、AEI 量测站与 AMHS 运力 | MES WIP + MCS 搬运 ETA | 支撑 Post-Etch Q-time 上游门控与下游端口预约 |

Etch RTD 的最小合法派工对象（Decision Tuple）：

```text
Dispatch = (Lot, Tool, Qualified_Chamber_Subset, Recipe_Family, Downstream_Reservation)
```

### Chamber 核心数据表 Schema（RTD 实时宽表）

| 字段名 | 数据类型 / 枚举 | 工程用途与同步频率 |
| :--- | :--- | :--- |
| `chamber_id` / `parent_tool` | String | 唯一腔室主键与所属集群机台（区分工艺腔 PM 与传输腔 VTM） |
| `dispatch_state` | Enum (`PRD`, `POST_PM`, `SEASONING`, `QUAL_CHECK`, `DRIFT_WARN`, `INHIBIT`, `DOWN`) | 综合 EAP + FDC + 工程确认 + Seasoning 进度的统一可派状态 |
| `chamber_type` | Enum (`ICP_COND`, `CCP_DIEL`, `CRYO_HARC`, `STRIP`) | 物理腔室类型，严禁跨腔室类型套用 From-To 污染矩阵 |
| `qualified_recipes` | Array / Matrix Ref | 物理气路、ESC 温区、OES 状态与 MES 认证交集 |
| `matching_group` & `version` | String + Int | 可替代匹配池 ID 及生效版本号（带过期复核日期，防僵尸锁定） |
| `dedication_level` | Enum (`CRITICAL`, `SEMI_CRITICAL`, `NORMAL`) | 决定执行硬绑定、软绑定加权或全柔性负载均衡 |
| `rf_hours_used` / `rf_hours_limit` | Float | 累计射频导通时长与 MTBC/Focus Ring 阈值，实时计算 $RUL_{\text{RF}}$ |
| `esc_temp_current` | Float (°C) | 当前卡盘温区，用于核算大跨度调温切换损耗 |
| `last_recipe_family` & `chem_family` | String (`Cl`, `Br`, `F`, `FEOL`, `BEOL`) | 查同类腔室非对称 From-To 污染矩阵与 WAC/Seasoning 需求 |
| `oes_epd_health` | Enum (`OK`, `DEGRADED`, `FAILED`) | 视窗透光率与终点信号健康度，异常时剥离关键层资格 |

---

## 3 单腔故障降级与硬绑定排队倍率可视化

欧盟 AISSI 调研指出，复杂集群机台存在 **3%–10%** 的单腔故障、延迟或通信扰动概率 <span class="ev ev--a">A 文献/SEMI</span>。当 4 腔并行机台出现腔室下线或 1:1 硬绑定时，周期时间与排队等待呈剧烈非线性恶化（参见 [00 · 无重叠 vs 批间重叠修正](../basics/etch.md#31-各向异性比与多腔降级非线性产能模型)）：

- **单批独立加工（无批间重叠，No Lot Cascading）**：25 片批次加工轮次 $\lceil 25/m \rceil$ 依次为 7 轮（4 腔）→ 9 轮（3 腔，**+28.6%**）→ 13 轮（2 腔，**+85.7%**）；
- **3–4 LP 连续流批间重叠（稳态）**：周期倍率依次为 1.00×（4 腔）→ 1.33×（3 腔）→ 2.00×（2 腔）；
- **1:1 硬绑定排队税（80%–90% 负载）**：4 腔各自分离独立队列的期望排队等待时间达全柔性池化共享队列的 **4.6–5.4 倍** <span class="ev ev--c">C 案例/估算</span>。

<figure class="atlas-figure" markdown="0">
  <svg viewBox="0 0 820 270" role="img" aria-label="4→3→2 腔阶梯降级周期倍率与硬绑定排队倍率对比图" xmlns="http://www.w3.org/2000/svg">
    <style>
      .bg { fill: var(--md-default-bg-color, #ffffff); }
      .panel { fill: var(--md-code-bg-color, #f4f6f9); stroke: var(--md-default-fg-color--lightest, #cbd5e1); stroke-width: 1.1; }
      .title { font: 600 13px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--md-default-fg-color, #1e293b); }
      .sub { font: 400 10.5px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--md-default-fg-color--light, #64748b); }
      .lbl { font: 500 11px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--md-default-fg-color, #334155); }
      .val { font: 700 11px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--md-default-fg-color, #0f172a); }
      .axis { stroke: var(--md-default-fg-color--light, #94a3b8); stroke-width: 1.2; }
      .grid { stroke: var(--md-default-fg-color--lightest, #e2e8f0); stroke-width: 1; stroke-dasharray: 3 3; }
      .bar-blue { fill: #2563eb; fill-opacity: 0.85; rx: 3; }
      .bar-teal { fill: #0d9488; fill-opacity: 0.82; rx: 3; }
      .bar-green { fill: #10b981; fill-opacity: 0.85; rx: 3; }
      .bar-red { fill: #dc2626; fill-opacity: 0.88; rx: 3; }
    </style>
    <rect x="0" y="0" width="820" height="270" class="bg"/>

    <!-- Left Panel: Chamber Degradation -->
    <rect x="20" y="20" width="380" height="225" class="panel" rx="6"/>
    <text x="36" y="42" class="title">A. 4→3→2 腔阶梯降级周期倍率（基准 4 腔 = 1.00×）</text>
    <text x="36" y="58" class="sub">蓝：无批间重叠 ⌈25/m⌉ ｜ 青：3–4 LP 连续流稳态近似</text>

    <!-- Grid Left -->
    <line x1="66" y1="205" x2="375" y2="205" class="axis"/>
    <line x1="66" y1="145" x2="375" y2="145" class="grid"/>
    <line x1="66" y1="85" x2="375" y2="85" class="grid"/>
    <text x="58" y="209" class="sub" text-anchor="end">0×</text>
    <text x="58" y="149" class="sub" text-anchor="end">1.0×</text>
    <text x="58" y="89" class="sub" text-anchor="end">2.0×</text>

    <!-- 4 Ch -->
    <rect x="92" y="145" width="28" height="60" class="bar-blue"/>
    <text x="106" y="139" class="val" text-anchor="middle">1.00×</text>
    <rect x="124" y="145" width="28" height="60" class="bar-teal"/>
    <text x="138" y="139" class="val" text-anchor="middle">1.00×</text>
    <text x="122" y="224" class="lbl" text-anchor="middle">4 腔 (满血)</text>
    <text x="122" y="237" class="sub" text-anchor="middle">7 轮</text>

    <!-- 3 Ch -->
    <rect x="192" y="128" width="28" height="77" class="bar-blue"/>
    <text x="206" y="122" class="val" text-anchor="middle">1.29×</text>
    <rect x="224" y="125" width="28" height="80" class="bar-teal"/>
    <text x="238" y="119" class="val" text-anchor="middle">1.33×</text>
    <text x="222" y="224" class="lbl" text-anchor="middle">3 腔 (-1)</text>
    <text x="222" y="237" class="sub" text-anchor="middle">9 轮</text>

    <!-- 2 Ch -->
    <rect x="292" y="94" width="28" height="111" class="bar-blue"/>
    <text x="306" y="88" class="val" text-anchor="middle">1.86×</text>
    <rect x="324" y="85" width="28" height="120" class="bar-teal"/>
    <text x="338" y="79" class="val" text-anchor="middle">2.00×</text>
    <text x="322" y="224" class="lbl" text-anchor="middle">2 腔 (-2)</text>
    <text x="322" y="237" class="sub" text-anchor="middle">13 轮</text>

    <!-- Right Panel: Dedication Queue Multiplier -->
    <rect x="420" y="20" width="380" height="225" class="panel" rx="6"/>
    <text x="436" y="42" class="title">B. 4 腔硬绑定排队等待倍率（80%–90% 高负载）</text>
    <text x="436" y="58" class="sub">全柔性共享队列 = 1.0× 基准；1:1 死锁黄金腔 = ~5× 排队税</text>

    <!-- Grid Right -->
    <line x1="466" y1="205" x2="775" y2="205" class="axis"/>
    <line x1="466" y1="165" x2="775" y2="165" class="grid"/>
    <line x1="466" y1="125" x2="775" y2="125" class="grid"/>
    <line x1="466" y1="85" x2="775" y2="85" class="grid"/>
    <text x="458" y="209" class="sub" text-anchor="end">0×</text>
    <text x="458" y="169" class="sub" text-anchor="end">2×</text>
    <text x="458" y="129" class="sub" text-anchor="end">4×</text>
    <text x="458" y="89" class="sub" text-anchor="end">6×</text>

    <!-- Pooled 4 -->
    <rect x="494" y="185" width="46" height="20" class="bar-green"/>
    <text x="517" y="179" class="val" text-anchor="middle">1.0×</text>
    <text x="517" y="224" class="lbl" text-anchor="middle">4 腔全柔性</text>
    <text x="517" y="237" class="sub" text-anchor="middle">共享池化</text>

    <!-- Soft / 2-3 subpool -->
    <rect x="594" y="165" width="46" height="40" class="bar-teal"/>
    <text x="617" y="159" class="val" text-anchor="middle">~1.8–2.2×</text>
    <text x="617" y="224" class="lbl" text-anchor="middle">2–3 腔子池</text>
    <text x="617" y="237" class="sub" text-anchor="middle">软绑定示意</text>

    <!-- Hard 1:1 -->
    <rect x="694" y="99" width="46" height="106" class="bar-red"/>
    <text x="717" y="93" class="val" text-anchor="middle">4.6–5.4×</text>
    <text x="717" y="224" class="lbl" text-anchor="middle">1:1 硬绑定</text>
    <text x="717" y="237" class="sub" text-anchor="middle">独立黄金腔</text>

    <text x="20" y="261" class="sub">注：左图反映机台物理加工节拍倍率；右图反映高负载下队列拆分导致的排队论等待时间恶化（2–3 腔子池具体值须依本厂负载标定）。</text>
  </svg>
</figure>

### 机械手受限与双层 MIP + RTD 实证

- **机械手受限（Robot-Bound）**：在极短配方（如 15–30 s Spacer 或 <15 s 无终点薄层）下，4 腔全开时 VTM 机械手已满载，掉 1 腔不会引起 +28.6% 暴增；
- **降速因子查表法（Slow Down Factors，Unbehaun & Rose, WSC 2007）**：按 `(active_chambers, concurrent_recipe_mix)` 预标定修正系数，实时动态刷新 RTD 完工预测 <span class="ev ev--a">A 文献/SEMI</span>；
- **腔室组合 MIP + RTD 双层架构（Nieke et al., WSC 2018）**：在外部排程 MIP 中显式建模合格腔室子集 $C_{pi} \subseteq C_k$ 与 120 s 端口切换开销，加权周期时间（WCT）较传统 X-Factor 派工大幅削减达 **38%** <span class="ev ev--a">A 文献/SEMI</span>。

---

## 4 四层 Matching 治理与常见建模错误

| 工艺层分级 | 绑定策略 | 工程实现与放开机制 |
| :--- | :--- | :--- |
| **Critical（极关键层，如 Fin/Gate/GAA）** | 受控匹配池 + **软绑定优先** | 自适应腔室匹配扩至 2–3 腔子池；单腔宕机或排队超时按审批流受控放开 |
| **Semi-Critical（次关键层）** | **软绑定（Soft Dedication）** | 在 RTD 打分中给首选匹配腔加权；超时/降级/临期 Q-time 时自动释放至次级合格腔 |
| **Normal（普通层）** | 全柔性池化 | 按并行腔数（`Chamber Count`）、Setup 与负载均衡自由分配 |
| **前沿联控（ADI 前馈配腔）** | **Minimax Regret 前馈派工** | 耦合光刻 ADI CD 偏差与刻蚀腔室固有偏置，化“腔室差异”为“补偿杠杆” |

> [!WARNING] 僵尸认证表治理铁律
> 每一条腔室硬绑定记录必须绑定 `reason_code`、`owner` 与 `expiry_date`（如 14/30 天强制复核 <span class="ev ev--d">D 厂内标定</span>）。异常排查期临时锁死的单腔若无人解锁，将在数月内持续让全区白白缴纳 ~5 倍排队周期时间税。

---

相关：[Etch 区派工档案](index.md) · [02 · PM / Clean / Seasoning](02-PM-clean-seasoning.md) · [03 · Recipe Family 与污染序列](03-recipe-family与污染序列.md) · [00 · Etch 工艺物理](../basics/etch.md)
