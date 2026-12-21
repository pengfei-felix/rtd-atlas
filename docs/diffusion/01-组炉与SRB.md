---
title: 组炉与 SRB / Look-Ahead 算法
description: Diffusion 并行批处理（p-batch）合批核心权衡、FabTime 80% 负载拐点、MBS/DBH/NACH/MCR/RHCR 算法演进、SRB 判断链与 Hot Lot 拼炉铁律。
---

# Diffusion 组炉与 SRB / Look-Ahead 算法

<div class="keyline" markdown>

**炉管调度的第一问不是“哪批先跑”，而是“现在开炉还是等下一批”。** 无论采用 SRB（Sequential Rule-Based Batching，顺序规则组批）还是前瞻式 Look-Ahead 算法，核心都是在**产能保护（防半炉销毁有效机时）**与**周期/窗口保护（防凑批拖爆 CT 与 Q-time）**之间求动态平衡。

> 注：本图志统一采用调度领域常见的 **SRB = Sequential Rule-Based Batching** 定义；部分现场文档中将“单炉次独立批次”简称 Single Run Batch，两者含义不同，不混用。

</div>

## 1 组炉决策对象与 80% 负载拐点

Diffusion 的一次派工决策并非指派单个 Lot，而是联合锁定五维对象：

```text
Batch = Lot Set (1–6 FOUP) + Recipe Family (Batch_ID) + Tube + Boat/Dummy/Monitor + Time Window
```

| 维度 | 必须建模的实体属性 | 现场常见错误 |
| :--- | :--- | :--- |
| **Lot Set** | 片数（Wafer Count）、Lot 数、Priority/Hot 等级、Q-time 剩余、预计到达时刻 | 只按 Lot 数凑批，忽略工程抽片残盒（如 18 片） |
| **Recipe Family** | 等效 `Batch_ID`、温度曲线、气氛体系、相容/禁混矩阵 | 只看单一 Recipe Code，切碎可同炉池 |
| **Furnace / Tube** | 工艺认证矩阵、稀缺度、当前温区、剩余累积膜厚、双舟锁批状态 | 仅看机台 `IDLE` 就认为可开炉 |
| **Boat & NPW** | 舟具容量/污染族/寿命、内部缓存架 Filler 与 Monitor 库存 | 开炉前才找挡控片导致机台空等 |
| **Time Window** | Pre-Clean 前窗倒计时、出炉后下游/AMHS 接续窗口 | 只看本地队列，无视上下游拥堵 |

### 打破“唯满批率论”：FabTime 80% 负载拐点规律

立式炉管加工时长（4–12 小时）几乎不随装片数变化：长期以 2/6 满批率开炉，有效产能直接腰斩至 33%；根据排队论曲棍球杆效应（$\text{X-Factor} \approx 1/(1-\rho)$），有效负载率一旦突破 **80%–85%**，排队时间便呈指数暴涨。但反过来，盲目追求满批同样致命——FabTime（Inficon）全厂仿真（2 产品、115 步、22 机台群）证实：
- **低负载区（≤80%）**：极低负载下强制满批的平均 Cycle Time 比贪心策略（有货就开）**高出近 70%**；单炉 20% 负载下，近似满批 X-Factor 高达 **2.87**，而贪心仅 **1.45**；
- **高负载区（>80%）**：直到有效负载率越过约 **80%** 门槛，高满批率对产能的保护收益才真正反超凑批等待损耗。

因此，**静态固定满批门槛在任何负载波动的量产线都会失效**，必须引入动态阈值与上游前瞻（Look-Ahead）。

---

## 2 经典合批算法演进：MBS → DBH → NACH → 工业混合架构

### 2.1 同族分组与专机优先（Least-Flexible Tube First）
合批前置条件是严格的物理兼容性校验（同 `Batch_ID` / 热预算曲线 / 气氛）。在多炉并行池中，优先将批次指派给**认证配方数最少**的空闲专管，把兼容多配方的通用灵活炉管（Flexible Tube）留作机动产能。

### 2.2 静态最小批量规则（Static MBS）
为每个工艺族设定静态阈值 $B$（$1 \le B \le C$）：队列同族数 $q \ge B$ 即开炉，否则空等。$B = 1$ 为贪心（Greedy），$B = C$ 为强制满批。缺陷在于**对上游完全盲视**——既看不见上游 5 分钟后就到第 4 批，也看不出未来 10 小时上游空无一物，极易在高混合厂饿死冷门配方。

### 2.3 前瞻式动态合批：DBH 与 NACH 的数学本质

为打破信息孤岛，RTD 接入 MES 实时追踪提供的**上游近未来到达预测**（正在 Pre-Clean/Etch 加工、即将流入炉区的批次预计到达时刻 $t_1, t_2, \dots, t_L$）：

1. **DBH（Dynamic Batching Heuristic，Glassey & Weng, 1991, IEEE TSM）**：面向单产品单机台，在当前决策时刻 $t_0$（队列已有 $q < C$ 批，固定炉程 $T$）向前眺望 $[t_0, t_0 + T]$ 内的未来到达。将开炉推迟至第 $k$ 个未来批次到达时刻 $t_k$ 所带来的总等待时间净节省量，等价于两块矩形面积之差：

$$\text{Saved Wait}(t_k) = \underbrace{k \cdot (t_0 + T - t_k)}_{\text{Area}_2\text{：后到 }k\text{ 批省下的等待}} - \underbrace{q \cdot (t_k - t_0)}_{\text{Area}_1\text{：在队 }q\text{ 批多等的代价}}$$

- 若对所有满足 $q + k \le C$ 的候选 $k$ 均有 $\text{Saved Wait}(t_k) \le 0$，立即不满批开炉；否则推迟等待。

2. **NACH（Next Arrival Control Heuristic，Fowler et al., 1992 / 2000）**：针对 DBH 仅限单产品且对多步预测误差敏感的短板做出两项里程碑突破：
   - **单步前瞻 + 滚动时域（Rolling Horizon）**：每次仅评估下 1 个到达批次（$k = 1$）；只要发生新批次实际到达或机台完工事件，立即用最新现场数据重算——这使得 NACH 在真实 Fab 存在到达预测噪声时展现出**远超 DBH 与 MCR/RHCR 的鲁棒性**；
   - **多产品族交互决策**：若任意族已满批（$q_j \ge C_j$），按 WSPT 等规则直接选族开炉；若均未满批，则对各族独立运行 $\text{NACH}_1(j)$ 划分为“值得等 $S_W$”与“应立开 $S_N$”，两者兼有时计算各方案对其他族造成的总交互延迟 $D_j$ 并择优执行。

3. **MCR / RHCR 与 BATC 扩展**：Weng & Leachman（1993）的 **MCR** 与 Robinson 等人（1995）的 **RHCR** 引入单位时间持有与开炉成本率（但存在预测误差时 RHCR 并不优于更简洁的 NACH）；Mönch 等人提出的 **BATC（Batched Apparent Tardiness Cost）** 与 **NACH-T** 则将交期紧迫度与加权延迟纳入合批打分。

### 2.4 横向算法对比与工业级混合标准

| 派工策略 | 核心决策逻辑 | 预测误差鲁棒性 | 产能 vs CT 平衡 | 典型适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| **贪心（MBS = 1）** | 空闲且有货立刻开炉 | 绝对鲁棒（无预测） | ≤80% 负载 CT 最优；>80% 产能崩盘 | 研发线、爬坡期、低负载管群、小批量炉 |
| **静态 MBS** | 队列 $q \ge B$ 开炉 | 绝对鲁棒 | 高负载保满批；低负载 CT 恶化可达 ~70% | 少品种、来料平稳的高负载专管 |
| **DBH (1991)** | 向前看一个周期 $T$，面积法权衡 | 中（依赖多步到达预测） | 显著优于静态 MBS（仅限单产品原型） | 学术基准、单品种高专用度炉管 |
| **NACH (1992)** | 仅看下一到达 + 事件驱动滚动重算 + 多族交互 | **高（抗噪最强）** | 多产品环境下产能与周期平衡极佳 | **高混合 Foundry 前瞻 RTD 核心原型** |
| **MCR / RHCR** | 最小化单位时间等待与开炉成本率 | 中低（有误差不优于 NACH） | 无误差理论最优，可结合电价/开炉成本 | 到达高度确定、强成本导向场景 |
| **工业混合架构** | **动态 MBS + MWT 超时强开 + 短期 NACH + BATC/Q-time 权重** | **高（软硬兜底完备）** | 高负载保产能、低负载保 CT、杜绝饿死 | **300 mm 先进量产 Fab 主流实战标准** |

---

## 3 工业级 SRB 判断链与等待上限标定

将上述算法封装为可解释、可追溯的线上规则引擎，即形成标准的 **SRB 决策链**：

```text
触发条件：炉管进入预备窗口（含双舟提前锁批窗口）
  1. [P0 红线] 校验合规候选族（Batch_ID / Zone Inhibit / 剩余累积膜厚 / Boat 与 Filler·Monitor 可用性）
  2. [P0 抢占] 是否存在 CQT（Q-time 红区）或 Super Hot Lot？
       → 若存在：强制破 MBS 立即组批，并执行同族普通批“搭便车”拼满空槽
  3. [动态 MBS] 是否存在已达当前负载动态阈值 B_j(ρ) 或触达 Max Waiting Time (MWT) 的工艺族？
       → 若达到且尚未满炉：执行短期 NACH Look-Ahead（扫描 Δt 内上游即将完工的同族 Lot），
         若等待不触发任何在队 Lot 进入 Q-time 红区且净收益 > 0，则短暂缓开拼批，否则立即开炉
  4. [未达阈值] 计算所有候选族的 NACH 面积收益与 BATC 交期紧迫度：
       → 全部值得等 → 保持短时等待（挂载事件监听，到货即重算）
       → 否则按综合 batch_score 择优开炉
  5. [下游校验] 核验同配方最小开炉间隔与预计出炉时刻下游/AMHS 承接能力，最终锁舟发令
```

可解释的批次综合打分公式示例：

$$\text{BatchScore}_j = w_1 \cdot \text{QTimeRisk}_j + w_2 \cdot \text{BATC\_Urgency}_j + w_3 \cdot \text{LoadFactor}_j - w_4 \cdot \text{TempSwitchLoss}_j - w_5 \cdot \text{DownstreamBurst}_j$$

> [!TIP] 最大等待时间（MWT）与前瞻窗 $\Delta t$ 标定原则
> 切忌全区写死一个常数！应按 `Recipe Family × 负载区间 × Q-time 窗口` 分段标定：长炉程（8–12 h）且非敏感退火可容忍较长等待（如 60–90 min），而 2 h Pre-Clean 栅氧配方须将 MWT 压缩至 20–30 min 量级并与上游 Wet 联动。

---

## 4 Hot Lot 进入炉管区的分级处置与“搭便车”铁律

据 FabTime 基于双优先级 M/M/1 队列的推导与晶圆厂实证：当高优批次占比升至 16.7% 时，普通批次全厂总 CT 可拉长至 ~100 天。而在 **150 片容量的大炉管上，允许 1 个 25 片 Hot Lot 独自开炉意味着未来 6–10 小时内永久销毁 83.3% 的有效产能**——这不再是零和再分配，而是直接诱发全区雪崩的产能净损失。成熟 Fab 因此立下三条铁律：

1. **强制带普通 Lot 拼炉（Piggybacking / Opportunistic Fill）**：无论 Hot Lot 优先级多高，只要炉前队列或内部缓存架存在同配方普通批，RTD **无条件**将其装入剩余 3–5 个空槽同炉加工——既不延误 Hot Lot 一分钟，又能把满批率从 17% 瞬间拉回 67%–100%。
2. **Super Hot 严守双舟装片边界**：仅次于 CQT 抢占下一支可用兼容炉管；但若当前炉管备用 B 舟已触发提前锁批开始装片，RTD 不自动拆舟（防退舟耗时与破片），而是抢占同群下一支最早出炉炉管。
3. **普通 Hot Lot 有限等待与小批量炉分流**：配置短 MWT（典型 ~30 min 量级）结合短期 Look-Ahead 拼炉；若产线配有 50 片级小批量炉管（如 TELFORMULA），优先将急单与冷门配方分流至小批量炉，以极小容量代价换取极低 X-Factor。

---

相关：[Diffusion 区派工档案](index.md) · [Q-time 与温区 Campaign](02-Qtime与温区.md) · [Boat 与出炉波峰](03-Boat与出炉波峰.md)
