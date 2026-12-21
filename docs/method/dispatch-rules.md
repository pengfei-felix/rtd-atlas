---
title: 经典派工规则与故意空等
---

# 经典派工规则与故意空等

<div class="keyline" markdown>

**经典派工规则不是过时的教材名词，而是多目标打分的积木与求解器超时后的安全兜底。** 真正决定成败的不是记住缩写，而是清楚每条规则的公式、所需字段、饿死风险，以及什么时候该选择“现在不派、故意等一下”。

</div>

## 1. 经典启发式派工规则速查

| 规则 | 数学公式 / 排序依据 | 所需核心字段 | 适用场景 | 不适用与退化风险 |
|---|---|---|---|---|
| **FIFO**（先进先出） | 按 $t_{\text{arr},i}$ 升序 | `arrive_time` | 同优先级平局决胜（P4）、节拍平稳的非瓶颈站 | 无交期与 Q-time 意识，急单与长短批混排时拖期放大 |
| **EDD**（最早交期优先） | 按 $d_i$ 升序 | `due_date` | 交期分布差异大、以最小化最大拖期（$L_{\max}$）为主目标的工段 | 忽略剩余加工时间，快完工和刚投料但交期相同的批被同等对待 |
| **CR**（紧迫率，Critical Ratio） | $CR_i(t) = \frac{d_i - t}{RPT_i}$（越小越急；$< 1$ 表示已滞后） | `due_date`、`remaining_pt`（或剩余标准 CT） | 多品种交期导向的主线排序（P3 核心因子） | 极度依赖 APS 交期基准准确性；临近交期时易剧烈震荡 |
| **SPT / SRPT**（最短加工/剩余时间） | 按当站 $p_i$ 或全线 $RPT_i$ 升序 | `step_pt` / `remaining_pt` | 快速降低平均队列长度与平均 CT、清理小批量积压 | **严重饿死长加工时间批**；必须叠加老化升权（Aging）才能上线 |
| **WSPT**（加权最短加工时间） | 按 $\frac{w_i}{p_i}$ 降序 | `priority_weight`、`step_pt` | 最小化加权总完工时间，兼顾高价值/高优批次 | 未显式考虑交期与换线整定（Setup） |
| **LS**（最小松弛时间，Least Slack） | $LS_i(t) = d_i - t - RPT_i$（越小越急；可归一化为每剩余步松弛 $S/RO = \frac{LS_i}{n_{\text{rem},i}}$） | `due_date`、`remaining_pt`、`rem_steps` | 识别绝对时间裕量不足的批次，比 CR 更直观反映剩余缓冲小时数 | 当大量批次已负松弛（滞后）时区分度下降，易被长加工时间批卡死瓶颈 |
| **MDD**（修正交期，Modified Due Date） | $MDD_i(t) = \max\left(d_i,\; t + RPT_i\right)$（升序） | `due_date`、`remaining_pt` | 兼顾交期与流转速度：未拖期时退化为 EDD，已拖期时自动转为 SRPT 优先清理快完工批 | 对高权重急单缺乏显式加权，且未考虑换型损耗 |
| **ATC / ATCSR**（含换型与就绪时间的表观拖期成本） | $I_j(t,l) = \frac{w_j}{p_j}\exp\left(-\frac{\max(0, d_j - t - p_j)}{k_1 \bar{p}}\right)\exp\left(-\frac{s_{lj}}{k_2 \bar{s}}\right)\exp\left(-\frac{\max(0, r_j - t)}{k_3 \bar{p}}\right)$（越大越先） | `w_j`、`p_j`、`d_j`、`s_lj`（换型）、`r_j`（在途就绪时刻）、$\bar{p},\bar{s}$、前瞻系数 $k_1,k_2,k_3$ | 交期紧张、权重差异大、存在显著序列相关 Setup 且含在途前瞻的瓶颈站（如注入、光刻） | 需按工段负载与换型特征标定前瞻系数 $(k_1, k_2, k_3)$ |
| **MIVP / MIVS**（最小库存波动策略） | 基于上游供料站（Feeder）与下游消耗站（Bleeder）相对目标 WIP 偏差 $\Delta W_{\text{up}}, \Delta W_{\text{down}}$ 构建二维优先级矩阵 | 各站实时 `WIP`、APS 目标 `WIP_target` | 重入晶圆厂全线 WIP 平衡：上游拥堵且下游饥饿时最高优，反之最低优 | 强依赖上层 APS 给出合理的目标 WIP 线；局部急单需由更高层覆盖 |

> **与多因子加权打分的关系**：实际 12 寸 Fab RTD 很少单跑某一条经典规则，而是采用「硬过滤 → 分层分级排序 → 软目标加权打分」的三级漏斗，把 `CR / LS / ATCSR / MIVP / 老化` 归一化为 P3 目标函数中的分项，再叠加 `Setup / Q-time / 下游可接性 / 辅助资源就绪度`，最后用 `FIFO` 做 P4 平局决胜。

## 2. 多因子加权复合评分公式（APF Composite Score 模型）

在 Applied Materials APF RTD 等主流工业平台中，通过硬约束过滤（P0）和紧急分层仲裁（P1–P2）后，同层级候选批次在 P3 阶段进入可解释的多因子加权评分模型。为防止量纲不一致或单一极端值（如负无穷 CR）冲垮整体排序，所有子项必须先映射到 $[0, 1]$ 归一化区间（或带饱和上界的分段函数）：

$$S(i, m, t) = \mathbb{I}_{\text{feasible}}(i, m) \cdot \left[ w_{\text{qt}}\,\phi_{\text{qt}}(i,t) + w_{\text{due}}\,\phi_{\text{due}}(i,t) + w_{\text{setup}}\,\phi_{\text{setup}}(m,i) + w_{\text{wb}}\,\phi_{\text{wb}}(i,t) + w_{\text{amhs}}\,\phi_{\text{amhs}}(i,m,t) + w_{\text{age}}\,\phi_{\text{age}}(i,t) \right]$$

| 评分分项 | 典型归一化表达 | 物理含义与交换比标定建议 |
|---|---|---|
| **硬可行指示** $\mathbb{I}_{\text{feasible}}(i, m)$ | $\in \{0, 1\}$（不合规直接剔除，不参与加权） | Hold、腔室锁机、污染隔离、绑定违背、缺光罩一律归零拦截 |
| **Q-Time 紧迫项** $\phi_{\text{qt}}(i,t)$ | $\text{clip}\left(1 - \frac{QT_{\text{rem}}(i,t) - T_{\text{proc+move}}}{QT_{\text{warn}}},\; 0,\; 1\right)$ | 进入黄区后随剩余安全余量线性或指数爬升；红区直接由 P1 硬抢占 |
| **交期紧急项** $\phi_{\text{due}}(i,t)$ | $\text{clip}\left(\frac{CR_{\max} - CR_i(t)}{CR_{\max} - CR_{\min}},\; 0,\; 1\right)$ 或归一化 `LS / ATCSR` | 避免 $CR < 0$ 时数值爆炸，截断下界 $CR_{\min}$ 防止滞后老批永久霸占瓶颈 |
| **换型亲和项** $\phi_{\text{setup}}(m,i)$ | $1 - \frac{s(r_{\text{curr}}(m),\, r_i)}{s_{\max}}$ | 同配方得分 1.0，大换型得分 0.0；按「1 次大换型 = $X$ 分钟产能损失」标定 $w_{\text{setup}}$ |
| **线平衡/下游感知项** $\phi_{\text{wb}}(i,t)$ | $\sigma\left(\alpha \cdot \frac{W_{\text{target,down}} - W_{\text{curr,down}}}{W_{\text{target,down}}}\right)$ | 下游瓶颈饥饿时趋近 1.0，下游严重拥堵时趋近 0.0（融入 MIVP 思想） |
| **物流搬运项** $\phi_{\text{amhs}}(i,m,t)$ | $\text{clip}\left(1 - \frac{\text{ETA}(i \to m)}{\text{ETA}_{\max}},\; 0,\; 1\right)$ | 优先同 Bay/本机侧边缓存 FOUP，防止跨区长途搬运造成机台空等或 Q-Time 风险 |
| **防饿死老化项** $\phi_{\text{age}}(i,t)$ | $\min\left(\frac{t - t_{\text{arr},i}}{T_{\text{starve}}},\; 1\right)$ | 保障长加工时间或冷门配方批次在超过等待上限 $T_{\text{starve}}$ 后必然出队 |

## 3. 经典规则叠加 Fab 约束时的退化

当叠加 **Batching、Setup、Q-time、辅助资源** 时，单规则会立刻变形：

- **叠加 Setup**：纯 CR/EDD 会让机台在不同 Recipe/能阶间反复横跳，Setup Loss 吞掉全部交期收益。需改用 ATCSR 或在打分中加入 $\phi_{\text{setup}}$ 与 Campaign 窗。
- **叠加 Q-time**：CR 按全线交期算，对 2 小时级的局部硬窗完全钝感。必须由 P1 层独立拦截 Q-time 红区，并在起始站前做前置截断。
- **叠加辅助资源**：CR 排第一的 Lot 若 Reticle 还在别台机锁着，硬等只会制造白空间；必须在候选过滤或打分中引入 `resource_ready_time`。
- **叠加 Batching**：炉管/槽式清洗的排序对象是“批次集合”而非单个 Lot，单 Lot 规则只能用于计算批内代表紧急度（如取批内最急 Lot 或加权均值）。

## 4. Anti-thrashing 防抖机制（抗震荡治理）

在亚秒级事件驱动环境中，如果每次状态微变都重新排序并立刻改派，极易引发 **Thrashing（高频震荡）**：机台在两个得分相近的 Recipe 间反复换型、OHT 天车在途频繁收到取消/改派指令导致轨道拥堵。工业级 RTD 必须内置四条定量防抖防线：

| 防抖机制 | 定量工程规则 | 解决的现场痛点 |
|---|---|---|
| **1. 迟滞带 / 切换死区（Hysteresis Deadband）** | 仅当新候选批得分严格超过当前锁定/连续配方批一个最小阈值差，即 $S_{\text{new}} - S_{\text{curr}} > \Delta S_{\min}$ 时，才允许打断当前排序或切换配方 | 消除 $S_A = 0.812$ 与 $S_B = 0.815$ 间的噪声抖动 |
| **2. 最小/最大连续运行窗（Min/Max Run Length）** | 机台切入某配方族后，在完成 $N_{\min}$ 批（或持续时长 $T_{\min}$）前锁定配方（除非 P1 红区 Q-Time 或 Super Hot 强制打断）；达到 $N_{\max}$ 后强制释放防止其他族饿死 | 守住注入/光刻 Campaign 效率，同时防止单族垄断 |
| **3. 在途搬运提交锁（In-Transit Commit Lock）** | 一旦 MCS 已派 OHT 取盒且 $\text{ETA} \le T_{\text{commit}}$（如 2–3 分钟内到达 Load Port），禁止因普通 P3 分数微调而取消搬运，仅允许 P0 宕机/Hold 或 P1 救命批抢占 | 避免 OHT 空跑、机械手无效交握与 AMHS 吞吐浪费 |
| **4. 得分平滑与重算冷却期（Cooldown Window）** | 对易波动的下游队列/ETA 特征做指数滑动平均（EMA），并对非关键状态变更设置重算节流窗口（如 15–30 秒） | 防止下游单次短停引发上游整区批量误重排 |

## 5. 核心决策动作：现在派还是等（Dispatch vs. Intentional Idle）

传统规则库往往默认“只要机台空闲且队列非空，就必须立刻派一个上去”（Non-delay Schedule）。但在 Fab 现场，**故意空等（Intentional Idle / Hold-Idle）** 是四类场景下的关键动作，必须由可编程的**定量判据**驱动：

| 场景 | 为什么“等一会”比“立刻派”更好 | 定量触发与止损判据 |
|---|---|---|
| **1. 瓶颈等 Hot / Q-time 批** | 常规长批一旦上机，会在未来 1–2 小时锁死瓶颈机台，导致 8 分钟后到达的红区批超窗 | $\text{ETA}(i^*) \le H_{\max}$ 且不等待将引发超窗：$\text{ETA}(i^*) + p_{\text{curr}} > QT_{\text{rem}}(i^*)$，且 $C_{\text{viol}}(i^*) > c_{\text{idle}} \cdot \text{ETA}(i^*)$ |
| **2. 组批等满炉（Look-ahead Batch Hold）** | 当前仅 2 批，15 分钟后同族再来 2 批即可满炉，立刻开半炉会浪费数小时炉管产能 | 机台存在产能富余（Slack）时，等待时长 $\Delta t \le \min_{k \in B}\left(QT_{\text{rem}}(k) - T_{\text{buf}}\right)$，且 $\Delta t \le \Delta t_{\max}$ 且满批产能收益大于在队批次等待成本增量 |
| **3. 避免破坏 Campaign / Setup** | 刚跑完一批 Recipe A，队列里只有需要 60 分钟换线的 B，而另一批 A 正在 10 分钟外的搬送途中 | $\text{ETA}(A) < s_{A \to B} - \delta_{\text{margin}}$，且对在队 B 批满足 $QT_{\text{rem}}(B) > \text{ETA}(A) + p_A + s_{A \to B}$ 与老化未越线 |
| **4. 下游 Q-Time 走廊前置截断（Look-ahead Prevention）** | 本站虽空，但下游终点站全部 PM/宕机，此时出片会立刻触发 Q-time 倒计时并导致大概率报废 | 预测下游总耗时 $\hat{T}_{\text{move}} + \hat{T}_{\text{queue,down}} + p_{\text{down}} > QT_{\text{limit}} - T_{\text{safety}}$ 时，主动延迟起始站开工，将晶圆安全扣留于上游缓冲位 |

### 故意空等的工程防线

在规则库中，应把 `hold_idle` 作为与 `filter / boost / penalty / reserve / lock` 并列的一等动作，且必须带三条硬保护：

1. **必须设最长等待时限（`max_idle_horizon`）**，超时自动释放并触发常规派工；
2. **必须绑定目标批次或目标事件**（例如“等 Lot X 到位”），若目标 Lot 被 Hold 或改派，空等立即取消；
3. **必须写入决策日志的 `reason_code = INTENTIONAL_IDLE`**，并在白空间报表中单独归类，避免被误算成“无料空转”或“RTD 漏派”。

---

相关：[求解器与算法选型](solver-playbook.md) · [规则库设计](rule-library.md) · [跨区组批方法](batching.md)
