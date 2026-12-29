---
title: Pad 状态、耗材耦合与 R2R 反馈
description: CMP 区域多耗材（Pad/Conditioner/Ring/Membrane）寿命耦合排程、Reflexion GT 双片同抛边界、CBM 打包与 PM 错峰、单盘/单头降级路由，以及 Hybrid APC/PB-dEWMA/ODOB 反馈新鲜度与换垫状态重置深度指南。
doc_type: "zone_method"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm"
semi_standards:
  - "SEMI E10"
  - "SEMI E79"
  - "SEMI E116"
---

# Pad 状态、耗材耦合与 R2R 反馈

<div class="keyline" markdown>

**CMP 派工不能脱离多耗材寿命状态与 R2R 控制上下文。** 同一个 Lot 派到不同垫龄分段、不同修整盘/保持环磨损态、不同反馈新鲜度的机台，去除率分布与过抛报废风险天差地别。 <span class="badge badge--done">3.0</span>

</div>

---

## 1 多耗材寿命异步耦合与分段控制

### 1.1 为什么不能只看单一个 Pad Counter
一台 300mm 多盘 CMP 机台内部同时运转着 6 类寿命周期严重错配的耗材：
- **抛光垫（Pad）**：严苛工艺 200–400 片，常规氧化层硬垫 500–2,000 片，软 Buff 垫 800–3,000 片；
- **金刚石修整盘（Conditioner）**：1,500–3,000 片（约 1–2 周）；
- **多区膜片（Membrane）与背膜（Backing Film）**：膜片 500–2,000 片，背膜 500–1,500 片；
- **保持环（Retaining Ring）**：随摩擦减薄诱发边缘 3–5 mm 去除率漂移；
- **PVA 滚刷与 0.5–1 µm POU 过滤器**：按定时/片数提前强制更换（严禁等压降报警防团聚体穿透）。

在 3 盘串联 Cu-CMP 机台上，Platen 1（高负荷 Bulk）的垫片寿命远短于 Platen 3（轻载 Buff）。若采取“单一计数器到限即停机更换”的朴素策略，每次换垫都伴随 **4–12 小时的 Break-In 与 Post-PM Qualification** 及 **5–20 片 Dummy Wafer** 损耗——行业 PdM 测算表明，产能损失与验证片构成的**隐性 PM 成本是可见备件与人工费用的 2–4 倍**。

### 1.2 Pad 状态四段分级派工矩阵

Pad 有效状态不能仅凭片数计数，必须融合恒压下 MRR 衰减趋势、WIWNU 偏移（氧化层 $> 3\%$ / 铜层 $> 5\%$ 红线）、修整时长爬升与 Conditioner 切垫率，划定四级状态：

| Pad 状态分段 | 典型特征 / 残余寿命 | 允许承接的工艺层 | RTD 派工与控制动作 |
| :--- | :--- | :--- | :--- |
| **Break-In（开垫磨合）** | 新垫 0–50 片；需完成干/湿修整 + 5–20 片 Dummy 至连续 3 片 MRR 落入 $\pm 5\%$ | 禁止关键层（RMG / 底层 Cu / STI）；仅放行控片与低风险非关键层 | 联动 APC 执行**选择性状态重置**，验证 WIWNU 达标后升入 Stable |
| **Stable（稳态黄金窗）** | 表面粗糙度 $R_a$ 稳在 40–80 µm，WIWNU 1%–2% | 全工艺层开放，**优先锁定关键层、Hot Lot 与严苛 Q-time 批次** | 保护同配方连续流，最大化 R2R 线程稳定性 |
| **Warning（末期预警）** | 残余寿命进入最后 10%–15%，或 FDC 7 天失效概率达橙区（20%–50%） | **降权并硬限制关键层与长工时批**；仅跑宽裕介质层或非关键层 | 触发 CMMS 检视同机其他临期耗材准备打包 PM；残余 $< 25$ 片时切尾数批模式 |
| **EOL（寿命终点）** | 厚度剩余 40%–50%、沟槽深度 $< 50\%$ 或 FDC 失效概率 $\ge 50\%$（红区） | **MES 强制硬锁，禁止一切新派工** | 立刻触发打包换垫 PM，OHT 提前预置 Dummy/Qual FOUP 至 Load Port |

### 1.3 三层耗材同步调度机制

1. **CBM 四色预警 + 机会主义打包维护（Opportunistic PM Bundling）**：
   将 FDC 传感器健康指标输入存活预测模型，按未来 7 天失效概率划分绿（$< 5\%$）、黄（5%–20%）、橙（20%–50%）、红（$\ge 50\%$ 强制禁派）。当主耗材（如 P1 Pad）进入 5%–10% 缓冲带时，系统自动扫描同机处于黄/橙区的其他耗材（如 P2 垫、膜片、PVA 滚刷），在同一停机窗口内一次性合并更换，分摊 4–12 h 的一次性 Qualification 开销（行业实证可延长垫寿命 **15%–25%**、削减 **~30%** 非必要 PM、压低 **30%–50%** 计划外停机）。
2. **剩余寿命感知派工（Remaining-Life-Aware Lot Sizing）**：
   当 `min_remaining_life < standard_lot_size (25)` 时，RTD 立即拦截标准 25 片整批，转而从队列抓取**尾数批/拆批（Partial Lot）**或小批量工程验证片精准“吃干”残余寿命，随后无缝切入 PM——既杜绝中途触顶产生灾难性的**“同批跨新旧垫（Split-Pad Lot）”**，又避免提前丢弃 10–20 片有效垫寿命。
3. **机台群级 PM 错峰防撞车（Fleet-Level PM Staggering）**：
   针对仅 2–4 台的微型 CMP 专机群，严格约束同班次同时处于换垫 PM 状态的机台数上限（如 $\le 1$ 台）。当预测两台机将在未来 1–2 个班次内同时到期时，RTD 主动微调两机派工倾泻权重（加速 A 机早进 PM、略缓 B 机延后到期），人为拉开耗材到期相位差，平抑全群可用率波动。

---

## 2 单 Platen / 单 Head 降级模式与 $C_{pk}$ 分级路由

CMP 拥有大量高速旋转与气动执行件，单头膜片微漏、保持环异常磨损或单盘修整臂/光窗故障在量产中高频发生。整机大修耗时可达 3–7 天，因此 Fab 普遍依赖**降级运行模式（Degraded Mode）**（如 Ebara F-REX 双模块单侧续跑，或 AMAT Reflexion 禁用单头/单盘）。

RTD 必须通过 **SECS/GEM + SEMI E116（EPT 模块级性能追踪）** 实时获取子模块状态，并执行三项闭环保护：
- **拓扑可行性重算**：3 步串联 Cu-CMP 若 P2 阻挡层盘宕机，即便 P1/P3 完好，也必须立即撤销该机台的 3 步 Cu 准入资格，仅保留 1–2 步兼容配方；
- **减速因子（Slow-down Factor）修正 ECT**：依据集群机台基本周期 $FP$（$\text{WPH} = 3600 / FP$），双模块单边停机名义产能减半（$-50\%$），4 头禁单头减产约 $-25\%$。RTD 必须按降级后 WPH 重算机台负载与预计完工时间（ECT），防止队列积压；
- **$C_{pk}$ 感知分级路由 + 防大 lot 独占**：将 Hot Lot、严苛 Q-time 批及窄窗口 RMG/STI 层锁定路由至满配高 $C_{pk}$ 机台；常规高层介质/宽裕批导流至降级机台，并限制连续派入超长工时大 Lot 锁定慢机数小时。

### 2.1 AMAT Reflexion GT 双片同抛调度边界 <span class="ev ev--b">B 原厂规格</span>
**AMAT Reflexion GT** 采用 2-Platen、每盘 42 英寸大垫同时搭载 **2 个抛光头（Dual-Head-per-Platen）** 的高吞吐架构，派工建模须额外施加三项边界约束：
1. **同盘配对同配方约束**：同盘同时运行的 2 片晶圆共享同一抛光垫、浆料与盘转速，必须属于**同一配方与相近工艺目标**（仅允许头气压微调），严禁异构 Recipe 混抛；
2. **奇数片尾数批惩罚**：面对奇数片尾数批（如 13 片或 23 片）时，最后 1 片将导致同盘出现单头空转（浪费 50% 当轮盘槽产能且影响局部垫温均匀性），RTD 宜通过配对合批或补 Dummy 片配平；
3. **2 步物理上限与终点协同**：受限于 2-Platen 拓扑，Reflexion GT 不适合 3 步串联 RMG 复杂层；两片独立终点触发存在微秒至秒级差，需防止早完工片在等待配对头抬起期间产生过抛或干涸风险。

---

## 3 R2R APC / Hybrid 控制与 Feedback Freshness 联锁

### 3.1 为什么纯反馈 R2R 会失效：Hybrid APC、多品种状态继承与公开基准
CMP 的去除率同时受“可修整恢复的活性表面”与“不可逆机械磨损”驱动，单指数加权移动平均（sEWMA）无法无偏跟踪持续漂移，行业标配已演进至 **Chen & Guo（2001）Age-Based Double EWMA（dEWMA）** <span class="ev ev--a">A 文献/SEMI</span>。

- **多品种低产状态继承（PB-dEWMA / ODOB） <span class="ev ev--a">A 文献/SEMI</span>**：在逻辑代工厂高混流（High-Mix, Low-Volume）场景下，大量长尾产品可能数天至数周才跑 1 批，若按 `Product × Tool` 独立建线程，状态必然长期过期失准。工程上采用 **Product-Based dEWMA（PB-dEWMA）** 或 **One-Day-One-Bias（ODOB）** 架构，将漂移拆解为“**共享的机台/抛光垫基线磨损状态**（由高产主流产品持续更新）”与“**产品专属偏置项**（低产产品复用共享基线并叠加自有小样本修正）”，显著压低冷启动与长尾产品首片过抛风险；
- **公开工业基准数据集（PHM 2016 CMP Data Challenge） <span class="ev ev--a">A 文献/SEMI</span>**：学界与工程界验证垫龄退化与 MRR 软测量模型常引用 **PHM Society 2016 CMP 公开数据集**（真实 300mm 晶圆抛光机台多传感器时序与实测去除率数据），适合在厂内部署前用于离线验证特征工程与漂移预测算法（注意跨机台/跨浆料不可直接照搬阈值，须 <span class="ev ev--d">D 厂内标定</span>）。

但工程上更致命的盲区在于**纯反馈控制无法消除前道来料膜厚偏移**：若前道沉积整体偏厚 25 nm，纯反馈 R2R 计算的残差是“实测去除量 − 预测去除量”，来料偏差不会被修正而会在整批每一片晶圆上原封不动残留。因此先进 CMP 必须构建三层 **Hybrid APC**：
1. **Inline Feed-Forward（前道膜厚图谱前馈）**：吸收来料厚度与形貌偏移；
2. **In-Situ EPD（原位多区涡流/光学终点）**：抛光中 50 Hz 实时微调各气室下压力，将终点精度从定时 $\pm 50\text{ nm}$ 压至 **$\pm 2\text{–}5\text{ nm}$**；
3. **Age-Based dEWMA R2R 反馈**：吸收抛光垫、修整盘与保持环的慢速磨损漂移。

### 3.2 Feedback Freshness 校验字段与换垫选择性重置

RTD 在每次派工前调用 `CMP R2R Check`，核心校核以下控制上下文：

| 字段名 | 工程含义 | 异常触发与 RTD 动作 |
| :--- | :--- | :--- |
| `apc_thread_status` | 当前 `Tool × Platen × Recipe/Context` 线程状态 | `LOCKED / BLOCKED` 时硬拦截派工 |
| `last_feedback_time` | 最近一次有效量测回灌时间 | 超过新鲜度阈值触发预警，限制关键层连跑 |
| `metrology_delay_lots` | 已抛光但尚未完成量测的在途批数（滞后环路） | 超出最大未闭环批数（如 2–3 批）时**暂缓新派同类关键批**，防批量偏移 |
| `pad_state_at_feedback` | 上次反馈时的垫龄与当前垫龄差 | 跨换垫 PM 或跨状态段时标记参数置信度降级 |
| `vm_uncertainty_score` | 虚拟量测（VM）基于 FDC 信号预测的不确定度 | 稳态低不确定度可跳检省 1%–3% 周期；突变时自动插入物理控片复核 |

> [!CAUTION] 换垫后的 R2R 状态重置陷阱
> 更换全新抛光垫复机时，APC 线程状态重置严禁走两个极端：
> - **全部继承（Carry All）**：把旧磨损垫的高压力/长抛补偿值直接套给新垫 → **首批正片严重过抛报废**；
> - **粗暴清零（Reset All）**：抹除机台与抛光头固有硬件偏置 → 被迫额外消耗 **6 片以上**昂贵验证片重新收敛。
>
> **最佳实践**：由 MES 下发 `PM_Pad_Change` 事件触发 **选择性状态重置（Partial State Reset）**——仅清零与抛光垫强相关的漂移状态，保留机台/头固有偏置，以 1–2 片测试片快速收敛安全放行。

### 3.3 核心派工决策伪代码（区分串联多盘 vs 并行多台分摊）

在耗材剩余寿命校验中，**必须严格区分机台拓扑**：
- **`serial_3_platen`（如 AMAT Reflexion LK 串联 3 盘）**：整批 $N_w$ 片晶圆需**全部顺序经过** P1、P2、P3 每一盘，因此每盘耗材至少需消耗 $N_w = \text{lot.wafer\_count}$ 片寿命；
- **`parallel_multi_table`（如 Ebara F-REX 并行多台分摊）**：当 $m_{\text{table}}$ 个同功能台面（Platen/Table）并行分摊同一工序时，单个台面承接的等效片数上限为 $\lceil N_w / m_{\text{table}} \rceil$，若按整批 $N_w$ 粗暴校验将过早截断可用寿命。

```text
function required_consumable_passes(lot, tool, step_platen):
    if tool.topology == "serial_3_platen":
        return lot.wafer_count
    else if tool.topology == "parallel_multi_table":
        m_table = count_active_tables_for_step(tool, step_platen)
        if m_table == 0:
            return INFINITY  # 无可用台面，硬拦截
        return ceil(lot.wafer_count / m_table)

function evaluate_cmp_candidate(lot, tool):
    # 1. 准入硬过滤：污染隔离 + 串联/并行路径拓扑 + 多耗材/R2R 锁机
    if not pass_contamination_and_path_qual(lot, tool):
        return REJECT
    if tool.apc_thread_status == BLOCKED or tool.min_consumable_status == EOL:
        return REJECT

    # 2. 按拓扑分摊的残余寿命防 Split-Pad 校验
    for each platen in required_platens(lot, tool):
        req_passes = required_consumable_passes(lot, tool, platen)
        if platen.min_remaining_life < req_passes:
            return REJECT  # 仅允许尾数批/小批吃干残余寿命

    # 3. Pad 分段与降级模式质量门控
    if lot.is_critical_layer:
        if tool.pad_segment in (BREAK_IN, WARNING) or tool.mode == DEGRADED:
            return REJECT_OR_HEAVY_PENALTY
        if tool.metrology_delay_lots >= MAX_OPEN_LOOP_LOTS:
            return HOLD_WAIT_METROLOGY

    # 4. 综合打分：连续流 + 反馈新鲜度 + 降级/PM 错峰修正
    score = base_priority(lot)
    if tool.feedback_fresh and tool.pad_segment == STABLE:
        score += W_RECIPE_CONTINUITY * same_recipe_bonus(lot, tool)
    score -= W_ECT * calc_ect_with_slowdown(lot, tool)
    score += W_PM_STAGGER * fleet_pm_stagger_bias(tool)
    return score
```

---

## 4 核心监控指标

| 指标 | 定义与关注重点 |
| :--- | :--- |
| **Consumable Life Utilization** | Pad / Conditioner / Membrane 实际加工片数 ÷ 额定寿命（CBM 优化目标提升 15%–25%） |
| **Split-Pad Lot Count** | 因残余寿命校验缺失导致的同批跨新旧垫批数（目标严格为 **0**） |
| **Warning-Zone Critical Lot Count** | 在 Pad Warning 段或降级机台上跑过的关键层批数（目标为 **0**） |
| **R2R Feedback Age & Open-Loop Depth** | 反馈滞后时长及未闭环在途批数（防量测滞后导致批量漂移） |
| **Post-PM Qualification Cycle Time** | 换垫到放行正片总时长（4–12 h 压缩抓手：Partial Reset + OHT 预置 Dummy） |
| **WIWNU / WTWNU & Re-Polish Rate** | 片内/片间均匀性（目标 1%–2%）与补抛返工率（目标靠 EPD 削减 50%–80%） |

---

相关：[CMP 研磨区派工档案](index.md) · [Post-CMP 接续、污染隔离与异常治理](02-postCMP与污染隔离.md) · [KPI 与文献索引](03-KPI与文献索引.md) · [CMP 化学机械抛光工艺基础](../basics/cmp.md)
