---
title: 经典派工规则与故意空等
---

# 经典派工规则与故意空等

<div class="keyline" markdown>

**经典派工规则不是过时的教材名词，而是多目标打分的积木与求解器超时后的安全兜底。** 真正决定成败的不是记住缩写，而是清楚每条规则的公式、所需字段、饿死风险，以及什么时候该选择“现在不派、故意等一下”。

</div>

## 1. 六大经典派工规则速查

| 规则 | 公式 / 排序依据 | 所需核心字段 | 适用场景 | 不适用与退化风险 |
|---|---|---|---|---|
| **FIFO**（先进先出） | 按 `arrive_time` 升序 | `arrive_time` | 同优先级平局决胜（P4）、节拍平稳的非瓶颈站 | 无交期与 Q-time 意识，急单与长短批混排时拖期放大 |
| **EDD**（最早交期优先） | 按 `due_date` 升序 | `due_date` | 交期分布差异大、以最小化最大拖期（Lmax）为主目标的工段 | 忽略剩余加工时间，快完工和刚投料但交期相同的批被同等对待 |
| **CR**（紧迫率，Critical Ratio） | `CR = (due_date − now) / remaining_pt`（越小越急；`< 1` 表示已滞后） | `due_date`、`remaining_pt`（或剩余标准 CT） | 多品种交期导向的主线排序（P3 核心因子） | 接近交期时 `CR` 易剧烈震荡；`remaining_pt` 估不准会导致全线误判 |
| **SPT / SRPT**（最短加工/剩余时间） | 按当站 `pt` 或全线 `remaining_pt` 升序 | `step_pt` / `remaining_pt` | 快速降低平均队列长度与平均 CT、清理小批量积压 | **严重饿死长加工时间批**；必须叠加老化升权（Aging）才能上线 |
| **WSPT**（加权最短加工时间） | 按 `weight / pt` 降序 | `priority_weight`、`step_pt` | 最小化加权总完工时间，兼顾高价值/高优批次 | 未显式考虑交期与换线整定（Setup） |
| **ATC**（表观拖期成本，Apparent Tardiness Cost） | `I_j(t) = (w_j / p_j) · exp(−max(0, d_j − t − p_j) / (k · p̄))`（越大越先） | `w_j`、`p_j`、`d_j`、平均加工时间 `p̄`、前瞻系数 `k` | 交期紧张且权重差异大的瓶颈站（在 WSPT 与 EDD 之间平滑过渡） | 需标定前瞻系数 `k`；直接套用时不考虑序列相关 Setup（扩展版为 ATCS） |

> **与多因子加权打分的关系**：实际 Fab RTD 很少单跑某一条经典规则，而是把 `CR / ATC / 老化` 归一化为 P3 目标函数中的分项，再叠加 `Setup / Q-time / 下游可接性 / 辅助资源就绪度`，最后用 `FIFO` 做 P4 平局决胜。

## 2. 经典规则叠加 Fab 约束时的退化

当叠加 **Batching、Setup、Q-time、辅助资源** 时，单规则会立刻变形：

- **叠加 Setup**：纯 CR/EDD 会让机台在不同 Recipe/能阶间反复横跳，Setup Loss 吞掉全部交期收益。需改用 ATCS 或在打分中加入 `setup_cost_inverse` 与 Campaign 窗。
- **叠加 Q-time**：CR 按全线交期算，对 2 小时级的局部硬窗完全钝感。必须由 P1 层独立拦截 Q-time 红区。
- **叠加辅助资源**：CR 排第一的 Lot 若 Reticle 还在别台机锁着，硬等只会制造白空间；必须在候选过滤或打分中引入 `resource_ready_time`。
- **叠加 Batching**：炉管/槽式清洗的排序对象是“批次集合”而非单个 Lot，单 Lot 规则只能用于计算批内代表紧急度（如取批内最急 Lot 或加权均值）。

## 3. 核心决策动作：现在派还是等（Dispatch vs. Intentional Idle）

传统规则库往往默认“只要机台空闲且队列非空，就必须立刻派一个上去”（Non-delay Schedule）。但在 Fab 现场，**故意空等（Intentional Idle / Hold-Idle）** 是四类场景下的关键动作：

| 场景 | 为什么“等一会”比“立刻派”更好 | 触发与止损条件 |
|---|---|---|
| **1. 瓶颈等 Hot / Q-time 批** | 常规长批一旦上机，会在未来 1~2 小时锁死瓶颈机台，导致 8 分钟后到达的红区批超窗 | `arriving_eta ≤ max_idle_wait` 且 `不等待的惩罚（超窗/拖期） > 空等产能损失` |
| **2. 组批等满炉（Batching）** | 当前仅 2 批，15 分钟后同族再来 2 批即可满炉，立刻开半炉会浪费数小时炉管产能 | 校验批内所有 Lot 的 Q-time 余量是否允许等待 Δt，设硬上限防无限等 |
| **3. 避免破坏 Campaign / Setup** | 刚跑完一批 Recipe A，队列里只有需要 60 分钟换线的 B，而另一批 A 正在 10 分钟外的搬送途中 | `eta(A) < setup_time(A→B)` 且不触发 B 的饿死/Q-time 红线 |
| **4. 下游走廊暂堵** | 本站虽空，但下游机台全部 PM/宕机，此时出片会立刻触发 Q-time 倒计时 | 配合 G2 入口限流（Qtime Loop Control），将 Lot 留在安全站等待 |

### 故意空等的工程防线

在规则库中，应把 `hold_idle` 作为与 `filter / boost / penalty / reserve / lock` 并列的一等动作，且必须带三条硬保护：

1. **必须设最长等待时限（`max_idle_horizon`）**，超时自动释放并触发常规派工；
2. **必须绑定目标批次或目标事件**（例如“等 Lot X 到位”），若目标 Lot 被 Hold 或改派，空等立即取消；
3. **必须写入决策日志的 `reason_code = INTENTIONAL_IDLE`**，并在白空间报表中单独归类，避免被误算成“无料空转”或“RTD 漏派”。

---

相关：[求解器与算法选型](solver-playbook.md) · [规则库设计](rule-library.md) · [跨区组批方法](batching.md)
