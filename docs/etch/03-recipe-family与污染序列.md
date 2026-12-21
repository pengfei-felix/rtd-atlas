---
title: Etch Recipe Family 与污染序列
description: 干法刻蚀化学交叉污染物理根因（FEOL/BEOL、F/Cl/Br、AlFx/TiOCl）、ESC 大跨度调温、非对称 From-To 切换矩阵、有界 Campaigning 三模式与派工打分骨架。
---

# Etch Recipe Family 与污染序列

<div class="keyline" markdown>

**Etch 的 Setup 是强非对称、序列相关且带硬污染红线的。** A 后跑 B 与 B 后跑 A 的切换代价可能截然不同——有的只需 60 秒干洗，有的必须执行 Full WAC + 多片 Seasoning 假片，还有的因金属或卤素交叉污染被永久硬禁切。只写一条“同 Recipe 优先”的简单规则，必然同时低估切换损耗并埋下整批报废的隐患。 <span class="badge badge--done">1.0</span>

</div>

---

## 1 化学污染记忆与热切换的物理根因

刻蚀腔室的腔壁聚合物与表面吸附层具有极强的**记忆效应（Memory Effect）**，四大物理化学机制构成了 RTD 序列约束的底层边界：

1. **FEOL vs. BEOL 金属污染绝对隔离**：前道晶体管区（FEOL）对铜（Cu）、铝（Al）等快扩散金属污染零容忍，微量残留即破坏栅氧可靠性与结漏电。FEOL 与 BEOL 不仅刻蚀机台物理隔离，连刻后清洗路径亦彻底独立，绝不允许跨区混派。
2. **F / Cl / Br 卤素化学体系禁混**：
   - **氟（F，如 $\text{SF}_6/\text{CF}_4/\text{C}_4\text{F}_8$）残留记忆**：氟元素电负性极强、极难抽净，残留氟离子会直接引发后续硅刻蚀速率剧烈漂移；在铝刻蚀腔中引入过多 $\text{SF}_6$ 清洗更会生成难挥发 **$\text{AlF}_x$** 沉积物（必须用 $\text{SiCl}_4/\text{Cl}_2$ 才能清除）；
   - **氯/溴（Cl/Br，如 $\text{Cl}_2/\text{BCl}_3/\text{HBr}$）遇氧沉积**：钛（Ti）或钽（Ta）在氯溴工艺中一旦引入含氧气体或掩膜侵蚀释放氧，会在腔壁生成厚重难清的 **$\text{TiOCl}$ / $\text{TaOCl}$** 沉积层，诱发严重颗粒剥落。
3. **ESC 大跨度温区切换滞后**：不同配方的静电卡盘温区跨度悬殊（例如低温 HARC **-60 °C** 切换至常温/中温 **+60 °C**），腔体热平衡与稳定至 $\pm 0.3\text{ }^\circ\text{C}$ 需消耗漫长机时。
4. **ARDE 与微负载（Microloading）开孔率差异**：不同版图开孔率与深宽比在腔壁形成的聚合物化学计量比不同，跨产品切换后腔壁状态失稳，往往需要 Full WAC（~150 s 至数分钟）+ WRS + 多片 Seasoning 假片重新拉稳。

---

## 2 非对称 From-To 切换与污染矩阵

RTD 必须维护由工艺（PE）、设备（EE）与历史实测数据共同标定的**非对称 From-To 矩阵**，明确区分“物理硬禁切”与“带代价可切换”：

| From \ To | Family A（FEOL Si/Poly · Cl/Br） | Family B（FEOL Spacer · F/H） | Family C（BEOL Low-k · F/C） | Family D（BEOL Al-Cu · Cl） | Family E（Cryo HARC · -60 °C） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Family A（FEOL Cl/Br）** | `0 min`（同族连跑） | `Full WAC + 5 片 Season (~12 min)` | **FORBIDDEN（跨 FEOL/BEOL）** | **FORBIDDEN（金属隔离）** | `大跨度降温 + Season (~35 min)` |
| **Family B（FEOL F/H）** | `Full WAC + WRS + 8 片 Season (~18 min)`（除残氟） | `0 min` | **FORBIDDEN（跨 FEOL/BEOL）** | **FORBIDDEN（金属隔离）** | `降温 + Season (~25 min)` |
| **Family C（BEOL Low-k F/C）** | **FORBIDDEN** | **FORBIDDEN** | `0 min` | **FORBIDDEN（防 $\text{AlF}_x$ 沉积）** | `不可跨机群` |
| **Family D（BEOL Al-Cu Cl）** | **FORBIDDEN** | **FORBIDDEN** | `仅限 Wet PM 后（禁止在线切）` | `0 min` | `不可跨机群` |
| **Family E（Cryo HARC）** | `升温平衡 + Season (~30 min)` | `升温平衡 + Season (~25 min)` | `不可跨机群` | `不可跨机群` | `0 min` |

### 五类污染与切换规则处置口径

| 规则类型 | 系统处理方式 | 典型场景 |
| :--- | :--- | :--- |
| **`FORBIDDEN`（硬禁切）** | **P0 硬过滤拦截**（严禁写入打分权重） | FEOL ↔ BEOL、金属 ↔ 硅/氧化层、含氟 ↔ 铝刻蚀 |
| **`ONE_WAY`（单向许可）** | 序列方向硬校验（允许 A→B，禁止 B→A） | 低污染/温和配方可切高污染，反向必须大修或长清腔 |
| **`CLEAN_REQUIRED`（洗后可切）** | 自动插入 Full WAC + WRS + Seasoning 工时，并联动 `Seq Run` 预约假片 | 同区内跨卤素体系（如 Cl/Br ↔ F）或大跨度开孔率切换 |
| **`ENG_OVERRIDE`（工程审批特批）** | 默认拦截；仅当具备有效期内的 `override_id`、审批人与原因码时放行 | 极特殊研发试片或紧急保交期破例 |
| **`CRITICAL_DEGRADE`（切后限关键层）** | 允许切换，但切换后首 1–2 批屏蔽 Critical 层，先以 Normal 批稳态过渡 | 跨温区或跨膜厚家族切换后的首批缓冲 |

---

## 3 同配方聚合（Campaigning）三模式与打断边界

通过让同 `Recipe Family` 批次背靠背连续加工（Campaigning），可以显著摊薄跨化学 WAC、调温与 Seasoning 假片损耗；但过度聚合会把其他家族批次饿死在队列里，直接击穿交期与 Q-time。工厂需按业务形态在三种模式间精准选型：

| 策略维度 | 强切分 / 硬聚合（Strict Partitioning & Long Campaign） | 动态短聚合 + 软绑定（Adaptive Campaign & Soft Dedication） | 全柔性短周期调度（Fully Flexible / Q-Time First） |
| :--- | :--- | :--- | :--- |
| **核心适用场景** | 3D NAND HARC 低温大单品、单一化学体系高产能产线 | 多品种先进逻辑代工厂（Foundry）、中高负载关键层 | 研发线、多品种小批量（HMLV）及强 Q-time 金属/Low-k 层 |
| **切换与假片损耗** | 极低（几乎无跨化学 WAC 与大跨度调温） | 低—中（仅在同族队空或触达打断边界时切线） | 高（频繁 Full WAC、调温与 Seasoning 假片损耗） |
| **OEE / WPH 表现** | 最高（腔壁态极稳、产能利用率最高） | 均衡优良 | 偏低（大量有效机时消耗于 Setup 与 Recovery） |
| **CT 与 Q-time 风险** | 差（非当前家族批次产生极端长尾排队） | 优秀（由边界门限与急件打断兜底） | 周期时间最短、急件响应极快 |

### Campaign 必须配置的五大打断边界

| 边界参数 | 工程定义 | 推荐治理口径 |
| :--- | :--- | :--- |
| `max_lot_count` ($N_{\max}$) | 同家族连续加工的最大批次数 | 常规 4–8 批（按换型耗时与 WIP 混杂度标定），防冷门家族无限饥饿 |
| `max_run_time` ($T_{\max}$) | 同家族连续运行的最长机时（或累计 RF Hours 上限） | 与腔室聚合物沉积速率和 MTBC 错峰节奏联动 |
| `qtime_break` | 队列中出现进入黄区/红区的 Q-time 批次（如剩余 Slack < 阈值） | 立即允许打断当前 Campaign，前提是满足污染矩阵与上游门控 |
| `hot_lot_break` | Hot / Super Hot Lot 触发切线的最小门槛 | 严控全区 Hot Lot 占比（**≤10%–15%**）；超 50% 急件占比会使普通批等待暴增 **74%** |
| `downstream_break` | 下游 Strip/Clean 对应路径拥堵或即将大修 | 主动停止继续放大同族波峰，切跑流向空闲下游的配方家族 |

---

## 4 派工打分函数骨架与验证指标

经过 P0 硬过滤（污染禁切、腔室状态、RUL 不足、R2R Block、上游 Q-time 门控）后，合法的 `(Lot, Tool, Chamber_Subset)` 候选对进入多目标打分：

$$S(l, c) = w_1 \cdot P_{\text{qtime/hot}}(l) + w_2 \cdot M_{\text{match}}(l, c) + w_3 \cdot B_{\text{chamber\_count}}(l, c) + w_4 \cdot D_{\text{down}}(l) - w_5 \cdot C_{\text{setup}}(f_{\text{prev}}, f_l) - w_6 \cdot P_{\text{AMHS}}(l, c)$$

- **绝对铁律**：`FORBIDDEN` 污染禁切、FEOL/BEOL 隔离与 RUL 不足**绝不能写进 $C_{\text{setup}}$ 惩罚项**，必须在 P0 层直接硬过滤——否则一个超高权重的 Hot Lot 就会轻松冲破罚分酿成报废事故；
- **换型成本 $C_{\text{setup}}$**：由 `from_to_matrix(f_prev, f_l)` 查出，统一折算为等效机时（包含 Full WAC 时长 + ESC 调温平衡时长 + Seasoning 假片耗时）。

### 核心验证指标

| 指标 | 含义与诊断价值 |
| :--- | :--- |
| `setup_loss_by_family` | 各 Recipe Family 的切线、调温与干洗耗时占比 |
| `clean_triggered_switch_count` | 因跨化学切线被动触发 Full WAC / Seasoning 的次数 |
| `campaign_interruption_rate` | Campaign 被 Q-time / Hot Lot 中途打断的比例（过高说明边界或上游节奏失调） |
| `contamination_block_count` | P0 污染矩阵拦截的非法候选对数量 |
| `manual_contamination_override` | 人工特批污染规则的次数（需 100% 审计原因与良率追踪） |

---

相关：[Etch 区派工档案](index.md) · [Chamber 级建模](01-chamber级建模.md) · [PM / Clean / Seasoning](02-PM-clean-seasoning.md) · [求解器与算法选型](../method/solver-playbook.md)
