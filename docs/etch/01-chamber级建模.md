---
title: Etch Chamber 级建模
description: 300 mm 刻蚀集群机台内外部分解调度架构、三层资源模型、Chamber Schema、单腔降级非线性公式、WSC 2018 MIP 实证与 4 腔硬绑定排队税治理。
---

# Etch Chamber 级建模

<div class="keyline" markdown>

**Etch 的真实调度资源不是 Tool，而是 Chamber。** 随着 300 mm 刻蚀机从 4–6 腔径向星型迈向 8–12 腔高密度双排对置架构（TEL Episode UL、AMAT Vistara），Tool 级派工只能回答“这台机能不能开”，完全无法回答“哪几个腔组合跑才稳、掉 1 个腔节拍跌多少、以及如何避免硬绑定带来的 5 倍排队税”。 <span class="badge badge--done">1.0</span>

</div>

---

## 1 集群机台内外部分解调度架构

按照 Mönch 等人（2011）及 IEEE TSM 工业实践确立的标准架构，300 mm 刻蚀集群机台调度严格解耦为两个层级：

- **内部调度（Internal Scheduling，机台本地控制器 CTC）**：管理真空传输模块（VTM）单/双臂机械手在双负载锁（LL1/LL2）与各工艺腔（PM1–PM12）之间的毫秒/秒级搬运序列。在无中间缓存（No-Buffer）且存在串联步序（如金属刻蚀 PM1/2 → 原位钝化/去胶 PM3/4）或重入流时，CTC 需防止死锁并严控完工后晶圆在腔内的滞留延迟（Wafer Residency Delay，防止残余活性气与高温持续侵蚀亚 20 nm 图形），学界常采用**赋时 Petri 网（Timed Petri Nets）与 K-周期稳态调度（K-Cyclic Schedule）**证明最坏滞留时间上界。
- **外部调度（External Scheduling，Fab 级排程器 + RTD）**：在数小时视野内规划批次—机台—合格腔室组合分配（周期性 MIP/CP 排程），并由毫秒级 RTD 在上料瞬间完成实时防呆校验（Preflight Check）与突发降级兜底。

---

## 2 三层资源模型与 SEMI 接口底座

刻蚀外部派工必须穿透整机外壳，建立覆盖 **Tool → Chamber → Downstream** 的三层资源模型，并依托 SEMI E90/E116/E157 打通设备实时状态：

| 资源层级 | 核心建模实体 | 对应的 SEMI 标准与数据来源 | 调度作用 |
| :--- | :--- | :--- | :--- |
| **Layer 1: Tool（整机外壳）** | 3–4 个 Load Ports、EFEM 大气机械手、双 Load Lock、VTM 机械手、整机 PM/宕机态 | SEMI E10 / E87（载具与端口状态） | 决定可并发在制批次上限、端口换批开销（典型 ~120 s）与共享 LL/VTM 拥堵边界 |
| **Layer 2: Chamber（工艺腔体）** | PM1–PM12 独立资格、Matching Group、ESC 温区、RF Hours、WAC/Seasoning、污染态、OES 视窗态 | SEMI E116（子模块 EPT 运行/阻塞/缺料）+ SEMI E157（模块工艺追踪 MPT）+ EDA 0.1 s 传感 | 决定真实并行度、单腔良率资格、降级 WPH 与防批中 PM 锁腔 |
| **Layer 3: Downstream（下游接续）** | 原位/独立 Strip 去胶机、Wet Clean 单片清洗机、AEI 量测站排队深度与 AMHS 运力 | MES WIP + MCS 搬运 ETA | 支撑 Post-Etch Q-time 上游门控与下游端口预约 |

因此，Etch RTD 的最小合法派工对象（Decision Tuple）不再是 `(Lot, Tool)`，而是：

```text
Dispatch = (Lot, Tool, Qualified_Chamber_Subset, Recipe_Family, Downstream_Reservation)
```

### Chamber 核心数据表 Schema（RTD 实时宽表）

| 字段名 | 数据类型 / 枚举 | 工程用途与同步频率 |
| :--- | :--- | :--- |
| `chamber_id` / `parent_tool` | String | 唯一腔室主键与所属集群机台（区分工艺腔 PM 与传输腔 VTM） |
| `dispatch_state` | Enum (`PRD`, `POST_PM`, `SEASONING`, `QUAL_CHECK`, `DRIFT_WARN`, `INHIBIT`, `DOWN`) | 综合 EAP + FDC + 工程确认 + Seasoning 进度的统一可派状态（秒级事件触发） |
| `qualified_recipes` | Array / Matrix Ref | 物理气路（10–12 路）、ESC 温区（含 -80 °C 低温）、OES 状态与 MES 认证交集 |
| `matching_group` & `version` | String + Int | 可替代匹配池 ID 及生效版本号（带过期复核日期，防僵尸锁定） |
| `dedication_level` | Enum (`CRITICAL`, `SEMI_CRITICAL`, `NORMAL`) | 决定执行硬绑定、软绑定加权或全柔性负载均衡 |
| `rf_hours_used` / `rf_hours_limit` | Float | 累计射频导通时长与 MTBC/Focus Ring 阈值，实时计算 $RUL_{\text{RF}}$ |
| `esc_temp_current` | Float (°C) | 当前卡盘温区，用于核算大跨度调温（如 -60 °C ↔ +60 °C）切换损耗 |
| `last_recipe_family` & `chem_family` | String (`F`, `Cl`, `Br`, `FEOL`, `BEOL`) | 查非对称 From-To 污染矩阵与 WAC/Seasoning 需求 |
| `oes_epd_health` | Enum (`OK`, `DEGRADED`, `FAILED`) | 视窗透光率与终点信号健康度，异常时剥离关键层资格 |
| `idle_since_ts` | Timestamp | 支撑 `Chamber IDLE Time` 均衡派工与长闲置暖腔过期判定 |

---

## 3 单腔故障降级（Chamber-Down）的非线性产能建模

欧盟 AISSI 调研指出，复杂集群机台存在 **3%–10%** 的单腔故障、延迟或通信扰动概率。当 4 腔并行机台有 1–2 个腔下线（整机仍报 `UP`）时，其有效加工周期绝非线性缩放，而是受双重非线性支配：

### 3.1 工艺受限区的整批向上取整效应（Ceiling Effect）

对 25 片标准 FOUP 批次（$N_w = 25$），在工艺受限（Process-Bound）模式下，设当前可用合格并行腔室数为 $m$，有效加工轮次为 $\lceil N_w / m \rceil$：

$$T_{\text{lot}}(m) \approx \left\lceil \frac{N_w}{m} \right\rceil \cdot (t_{\text{proc}} + t_{\text{WAC}}) + t_{\text{LP\_swap}}$$

| 可用合格腔室数 $m$ | 25 片批次加工轮次 $\lceil 25/m \rceil$ | 相对 4 腔满血周期增幅 | 仅按 Tool 级满血 WPH 派工的后果 |
| :---: | :---: | :---: | :--- |
| **4 腔（满血）** | 7 轮（$6\times 4 + 1$） | 基准（0%） | 正常匹配 |
| **3 腔（降级 -1）** | 9 轮（$8\times 3 + 1$） | **+28.6%** | 排队预测持续滞后，开始挤占 Load Port |
| **2 腔（降级 -2）** | 13 轮（$12\times 2 + 1$） | **+85.7%** | 单批耗时近乎翻倍，迅速塞死前端缓冲与下游预约 |
| **1 腔（单腔）** | 25 轮 | **+257.1%** | 等同退化为单通道慢机，严禁再派常规大批 |

### 3.2 机械手受限与混批降速因子（Slow Down Factors）

- **机械手受限（Robot-Bound）**：在极短配方（如 15–30 s Spacer 或 <15 s 无终点薄层）下，4 腔全开时 VTM 机械手已满载，掉 1 腔反而不会导致 +28.6% 的周期暴增；
- **多 Load Lock 混批干扰**：当双负载锁同时跑两个节拍迥异的配方（如 Lot 1 单片 6 单位时间、Lot 2 单片 5 单位时间），腔室与机械手争用使实际周期动态波动。

**两类工程解法**：
1. **降速因子查表法（Slow Down Factors，Unbehaun & Rose, WSC 2007）**：按 `(active_chambers, concurrent_recipe_mix)` 预标定修正系数，实时动态刷新 RTD 完工预测；
2. **腔室组合 MIP + RTD 双层架构（Nieke et al., WSC 2018）**：在外部排程 MIP 中显式建模合格腔室子集 $C_{pi} \subseteq C_k$、并行腔均匀分片与 120 s 端口切换开销。该研究实证表明：MIP 近似工时与离散事件仿真偏差绝大多数落在 **-1.7% 至 +2.2%** 内；相比传统基于 X-Factor 的实时派工，**将加权周期时间（Weighted Cycle Time）大幅削减高达 38%（缩短约 4.3 小时）**，代价仅为整体 Makespan 延长 ~7 分钟、机台总负荷略降 ~4%（刻意短等以预留紧缺合格腔室给高优批）。

---

## 4 候选集生成流水线与 Matching 分层治理

### 4.1 六步候选集展开流程

```text
1. 从 MES 在制队列提取待派 Lot（含工艺层、Q-time、R2R 状态）
2. 按 Tool Group 与 FEOL/BEOL 隔离边界筛选候选集群机台
3. 展开至 Chamber 组合粒度（读取 SEMI E116/E157 活跃腔与认证矩阵）
4. P0 硬过滤：剔除 dispatch_state ≠ PRD、污染禁切、RUL_RF 不足、R2R Block、OES 故障腔
5. P1/P2 评分：核算降级动态 ETA、Matching 偏好、From-To Setup、Q-time 上游门控与下游预约
6. 输出 (Lot, Tool, Chamber_Subset) 排序结果，并落盘所有被过滤候选的 Reason Code
```

### 4.2 硬绑定 4.6–5.4 倍排队税与四层 Matching 治理

工艺工程师为防止腔室间亚纳米 CD Bias 漂移，往往在 MES 中将关键层硬绑定至单一“黄金腔（Golden Chamber）”。但经典排队论实证（FabSpeak 工程案例）给出了极其严厉的代价：在 **80%–90%** 高利用率区间，**4 腔并行刻蚀机实施 1:1 单腔硬绑定，其平均排队等待时间高达 4 腔全柔性共享队列的 4.6 至 5.4 倍（约 5 倍）**。

因此，成熟 Fab 必须放弃“一刀切硬锁”，转而执行分层治理：

| 工艺层分级 | 绑定策略 | 工程实现与放开机制 |
| :--- | :--- | :--- |
| **Critical（极关键层，如 Fin/Gate/GAA）** | 受控匹配池 + **软绑定优先** | 依托自适应腔室匹配（Adaptive Chamber Matching）与腔室独立 APC 偏置，将单腔扩至 2–3 腔匹配子池；单腔宕机或排队超阈值时按审批流受控放开 |
| **Semi-Critical（次关键层）** | **软绑定（Soft Dedication）** | 在 RTD 打分函数中给首选匹配腔加权，而非写死硬过滤；当首选腔排队超时、Chamber-Down 或批次临近 Q-time 红线时自动释放至次级合格腔 |
| **Normal（普通层）** | 全柔性池化 | 按并行腔数（`Chamber Count`）、Setup 与负载均衡自由分配，充当高密度集群的“填缝剂” |
| **前沿联控（ADI 前馈配腔）** | **Minimax Regret 前馈派工** | 耦合光刻 ADI CD 来料偏差与各刻蚀腔室固有偏置，主动将偏宽/偏窄晶圆派往具反向偏置的腔室，化“腔室差异”为“补偿杠杆” |

> [!WARNING] 僵尸认证表治理铁律
> 每一条腔室硬绑定或限制记录都必须绑定 `reason_code`、`owner` 与 `expiry_date`（如 14/30 天强制复核）。异常排查期临时锁死的单腔若无人解锁，将在数月内持续让全区白白缴纳 ~5 倍排队周期时间税。

---

## 5 常见建模错误与反模式

| 建模错误 | 现场直接后果 | 正确做法 |
| :--- | :--- | :--- |
| `Tool UP = Chamber Available` | 4 腔掉 2 腔或刚做完 PM 的腔室被误派关键批次 | 订阅 SEMI E116/E157，构建独立 `dispatch_state` 并展开至 Chamber 粒度 |
| 腔室认证表维护在离线 Excel | RTD 推荐长期被现场人工覆盖，系统形同虚设 | 认证矩阵、Matching Group 版本与过期日期全部入库受控管理 |
| 按静态名义 WPH 算降级交期 | 降级腔室 Load Port 堵塞，下游 Strip/Clean 预约全面失准 | 引入 $\lceil N_w/m \rceil$ 轮次核算与 Slow Down Factors 动态修正 |
| 不记录被过滤候选的原因码 | 产能莫名流失，无法分清是污染拦截、RUL 不足还是绑定过严 | 每次派工决策完整落盘 `candidate_filter_log` 供 IE 周期审计 |

---

相关：[Etch 区派工档案](index.md) · [PM / Clean / Seasoning](02-PM-clean-seasoning.md) · [Recipe Family 与污染序列](03-recipe-family与污染序列.md) · [Etch 刻蚀工艺基础](../basics/etch.md)
