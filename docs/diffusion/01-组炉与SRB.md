---
title: "组炉与 SRB / Look-Ahead 算法"
description: "Diffusion 并行批处理（p-batch）合批博弈、SRB 现场与学术术语厘清、80% 负载拐点与 DBH 面积博弈图谱、NACH 多族 WSPT 选族、多机前瞻 DJAH、定时开炉对比及 P1/P2 急单拼炉铁律。"
doc_type: "zone_method"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E40", "E87", "E94"]
---

# 01 · Diffusion 组炉与 SRB / Look-Ahead 算法

<div class="keyline" markdown>

**炉管调度的第一问不是“哪批先跑”，而是“现在不满批立刻开炉，还是故意空等上游下一批”。** 立式炉管单步 4–12 小时的不可抢占特性（详见 [00 · 炉管产能物理属性](../basics/diffusion.md#thermal-models)），使任何合批算法本质上都在**产能保护（防半炉永久销毁空槽机时）**与**周期/时间窗保护（防死等满批拖爆 CT 与 Pre-Clean Q-time）**之间做实时动态博弈。 <span class="badge badge--done">3.0</span>

</div>

> [!NOTE] 术语正本清源：一线 Fab 与学术文献中的 `SRB` 三重含义
> 在晶圆厂 CIM/RTD 工程与批处理文献交汇处，缩写 **`SRB`** 存在三类常见语境，跨团队沟通时必须先对齐口径：
> 1. **Same Recipe Batch（同配方组批）** <span class="ev ev--b">B 原厂规格</span>：主流 300 mm Foundry 与商业派工套件（如 Applied Materials APF / RTD 规则模板）最常用的现场术语，指严格按相同 Recipe（或经工艺签核等效的 `Batch_ID` 组炉配方族）将多个 FOUP 合并进同一炉次；
> 2. **Single Run Batch（单跑批次 / 独立开炉批）** <span class="ev ev--d">D 厂内标定</span>：现场工程与 MES 特例标记（部分厂亦称 FML / Single-Lot Run），指工程实验批、特种控片认证或极高优批次禁止混批（或无需等待凑批）单独开炉；
> 3. **Sequential Rule-Based Batching（顺序规则组炉）** <span class="ev ev--a">A 文献/SEMI</span>：运筹与工业启发式分类口径，指以“兼容过滤 → 救窗/急单特判 → 动态阈值与单步前瞻 → 多因子批打分”按序裁剪决策树的线上规则引擎架构（区别于全局 MILP/CP 精确求解器）。
>
> 本页在涉及具体物理混炉边界时明确写作 **同族组批（Same-Recipe / `Batch_ID` Batching）**，在描述线上启发式判定流水线时称作 **SRB 顺序规则决策链**，避免歧义。

---

## 1 五维组炉决策元组与 80% 负载反转规律

Diffusion 的一次派工触发并非单一 `Lot → Tool` 映射，而是联合锁定五维耦合实体：

$$\text{BatchCommit} = \bigl\langle \mathcal{L}_{\text{set}}\ (1\text{–}6\text{ FOUP}),\ f_{\text{batch\_id}},\ m_{\text{tube}},\ \mathcal{R}_{\text{boat+NPW}},\ [t_{\text{start}}, t_{\text{out}}]\bigr\rangle$$

| 决策维度 | 核心校验属性 | 现场高频建模失真 |
| :--- | :--- | :--- |
| **$\mathcal{L}_{\text{set}}$（批次集合）** | 实际总片数 $\sum w_i$（而非仅 Lot 个数）、最高优先级、最短剩余 Q-time、在途 ETA | 只按“4 个 Lot = 满炉”计数，忽略抽片/拆批后的残盒（如 16 片），平白浪费空槽或少补 Filler |
| **$f_{\text{batch\_id}}$（工艺族）** | 热预算积分曲线一致的等效 `Batch_ID`、气氛相容性与混批禁忌表 | 直接按字面 `Recipe_ID` 字符串严格匹配，把本可合法同炉的子产品配方人为切碎 |
| **$m_{\text{tube}}$（炉管实例）** | 工艺认证稀疏度（`flexibility_degree`）、当前待机温区、LPCVD 剩余膜厚预算、双舟锁批阶段 | 仅看 SEMI E10 `STANDBY` 即认为可派，忽略温区跨度或累积膜厚余额不足 |
| **$\mathcal{R}_{\text{boat+NPW}}$（舟与挡控片）** | 石英/SiC 舟状态、内部缓存架（10–22 FOUP）Filler 补空片与三点 Monitor 库存及复用寿命 | 临到开炉才发现缓存架缺合规 Filler，迫使已激活 Q-time 的批次原地空等 AMHS 调盒 |
| **$[t_{\text{start}}, t_{\text{out}}]$（时间窗）** | 上游 Pre-Clean 剩余前窗、双舟预装提前期（60–80 min）、预计出炉时刻下游承接负荷 | 只盯炉前本地队列，无视上游 10 分钟后即将出槽的同族批或出炉时刻多管撞车波峰 |

### 打破“唯满批率论”：80% 有效负载拐点与 DBH 面积博弈

立式炉管升降温与恒温周期几乎与装片数无关：若在满载 6 FOUP（150 片）的炉管上长期以 2 FOUP（50 片）开炉，机台有效产能将直接**骤降至 33%**；一旦有效利用率 $\rho_{\text{eff}}$ 冲破 **80%–85%**，排队等待即按 Kingman 公式 $\frac{\rho}{1-\rho}$ 呈指数级爆炸。但反过来，**低中负载下死守满批同样是周期杀手**——FabTime（INFICON）全厂离散事件仿真（2 产品、115 工步、22 机群）定量证实 <span class="ev ev--c">C 案例/估算</span>：
- **低中负载区（$\rho \le 80\%$）**：极低负载下强制满批（MBS = Full）的平均 Cycle Time 比贪心开炉（MBS = 1）**恶化近 70%**；单炉 20% 负载时，近似满批 X-Factor 高达 **2.87**，而贪心仅 **1.45**；
- **高负载反转区（$\rho > 80\%$）**：唯有当有效负载越过约 **80% 拐点**，高满批率挽回的有效产能才压倒凑批等待时间，令满批策略反超贪心。

<figure class="atlas-figure">
<svg viewBox="0 0 760 295" role="img" aria-label="80%利用率拐点下满批贪心与DBH前瞻组炉CT反转曲线及DBH面积博弈几何示意图">
  <defs>
    <style>
      .d-title { font: 600 13px var(--font-sans); fill: var(--fg); }
      .d-sub { font: 400 10.5px var(--font-sans); fill: var(--fg-muted); }
      .d-lbl { font: 600 11px var(--font-sans); fill: var(--fg); }
      .d-axis { font: 400 10px var(--font-mono); fill: var(--fg-muted); }
      .d-note { font: 500 10px var(--font-sans); fill: var(--fg-secondary); }
    </style>
  </defs>
  <text x="16" y="21" class="d-title">左：80% 利用率拐点下组炉策略 X-Factor 反转规律 · 右：Glassey &amp; Weng (1991) DBH 前瞻面积博弈</text>
  <text x="16" y="37" class="d-sub">低负载死守满批推高 CT 近 70%，高负载贪心开半炉撞上产能悬崖；DBH/NACH 以近未来到达面积差实现全域包络最优</text>

  <!-- Left Panel: Operating Curve -->
  <rect x="48" y="54" width="322" height="196" rx="4" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1" />
  <g stroke="var(--border)" stroke-width="1" stroke-dasharray="3,3">
    <line x1="48" y1="103" x2="370" y2="103" />
    <line x1="48" y1="152" x2="370" y2="152" />
    <line x1="48" y1="201" x2="370" y2="201" />
    <line x1="128" y1="54" x2="128" y2="250" />
    <line x1="209" y1="54" x2="209" y2="250" />
    <line x1="289" y1="54" x2="289" y2="250" />
  </g>
  <!-- 80% inflection vertical line -->
  <line x1="289" y1="54" x2="289" y2="250" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="5,3" />
  <rect x="234" y="59" width="110" height="16" rx="3" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1" />
  <text x="289" y="70" text-anchor="middle" class="d-note" fill="var(--accent)">~80% 反转拐点</text>

  <!-- Full Batch Curve (High at low util, flat until 90%) -->
  <path d="M 65 148 Q 160 156 289 152 Q 332 146 356 96" fill="none" stroke="var(--fg-muted)" stroke-width="2" stroke-dasharray="6,3" />
  <text x="72" y="140" class="d-note">强制满批 (X=2.87 @20%)</text>

  <!-- Greedy Curve (Low at low util, explodes past 75-80%) -->
  <path d="M 65 224 Q 190 218 265 178 Q 295 142 314 62" fill="none" stroke="var(--danger)" stroke-width="2" />
  <text x="208" y="88" class="d-note" fill="var(--danger)">贪心 MBS=1</text>
  <text x="208" y="100" class="d-sub" fill="var(--danger)">(&gt;80% 产能崩盘)</text>

  <!-- DBH / NACH Envelope Curve -->
  <path d="M 65 222 Q 195 214 289 166 Q 334 146 358 102" fill="none" stroke="var(--primary)" stroke-width="2.6" />
  <text x="122" y="236" class="d-lbl" fill="var(--primary)">DBH / NACH 动态前瞻下包络</text>
  <circle cx="289" cy="152" r="4" fill="var(--accent)" />

  <!-- Left Axes Labels -->
  <text x="42" y="252" text-anchor="end" class="d-axis">1.0</text>
  <text x="42" y="204" text-anchor="end" class="d-axis">2.0</text>
  <text x="42" y="155" text-anchor="end" class="d-axis">3.0</text>
  <text x="42" y="106" text-anchor="end" class="d-axis">4.5</text>
  <text x="42" y="62" text-anchor="end" class="d-axis">6.0+</text>
  <text x="65" y="266" text-anchor="middle" class="d-axis">20%</text>
  <text x="128" y="266" text-anchor="middle" class="d-axis">40%</text>
  <text x="209" y="266" text-anchor="middle" class="d-axis">60%</text>
  <text x="289" y="266" text-anchor="middle" class="d-axis">80%</text>
  <text x="355" y="266" text-anchor="middle" class="d-axis">95%</text>
  <text x="209" y="283" text-anchor="middle" class="d-sub">炉管群标称负载率 Utilization (ρ) → 纵轴：X-Factor (CT / RPT)</text>

  <!-- Right Panel: DBH Area Tradeoff -->
  <rect x="406" y="54" width="338" height="196" rx="4" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1" />
  <text x="418" y="73" class="d-lbl">DBH 推迟开炉 (t₀ → t_k) 面积净节省几何判据</text>
  <!-- Axes inside right panel -->
  <line x1="442" y1="220" x2="724" y2="220" stroke="var(--fg-secondary)" stroke-width="1.2" />
  <line x1="442" y1="88" x2="442" y2="220" stroke="var(--fg-secondary)" stroke-width="1.2" />
  <!-- Area 1: q lots waiting from t0 to tk -->
  <rect x="442" y="162" width="76" height="58" fill="var(--danger)" fill-opacity="0.22" stroke="var(--danger)" stroke-width="1.5" />
  <text x="480" y="187" text-anchor="middle" class="d-lbl" fill="var(--danger)">Area₁ 代价</text>
  <text x="480" y="202" text-anchor="middle" class="d-axis" fill="var(--danger)">q·(t_k − t₀)</text>
  <!-- Area 2: k future lots saved from waiting tk to t0+T -->
  <rect x="518" y="114" width="144" height="48" fill="var(--ok)" fill-opacity="0.22" stroke="var(--ok)" stroke-width="1.5" />
  <text x="590" y="135" text-anchor="middle" class="d-lbl" fill="var(--ok)">Area₂ 省下等待收益</text>
  <text x="590" y="150" text-anchor="middle" class="d-axis" fill="var(--ok)">k·(t₀ + T − t_k)</text>
  <!-- Reference dashed box for furnace cycle T -->
  <rect x="518" y="162" width="192" height="58" fill="none" stroke="var(--primary)" stroke-width="1.3" stroke-dasharray="4,3" />
  <text x="614" y="195" text-anchor="middle" class="d-note" fill="var(--primary)">推迟后整炉加工区间 [t_k, t_k + T]</text>
  <!-- Time ticks -->
  <line x1="662" y1="110" x2="662" y2="224" stroke="var(--fg-muted)" stroke-width="1" stroke-dasharray="2,2" />
  <text x="442" y="236" text-anchor="middle" class="d-axis">t₀(当前)</text>
  <text x="518" y="236" text-anchor="middle" class="d-axis">t_k(新批到)</text>
  <text x="662" y="236" text-anchor="middle" class="d-axis">t₀ + T</text>
  <text x="714" y="236" text-anchor="middle" class="d-axis">t_k + T</text>
  <text x="436" y="194" text-anchor="end" class="d-axis">q</text>
  <text x="436" y="142" text-anchor="end" class="d-axis">q+k</text>
  <text x="575" y="283" text-anchor="middle" class="d-sub">判据：Area₂ &gt; Area₁ 且无 Q-time 越界 ⇒ 故意空等至 t_k 合批开炉</text>
</svg>
<figcaption>图 1 · FabTime 80% 负载拐点反转曲线（左）与 Glassey &amp; Weng (1991) DBH 前瞻面积博弈（右）：用上游在途批次到达时间动态取代僵化的静态满批门槛。</figcaption>
</figure>

---

## 2 合批算法谱系演进：定时/MBS → DBH → NACH 多族选族 → 多机 DJAH

### 2.1 专机优先（Least-Flexible Tube First）与基础无预测策略
在同 `Batch_ID` 相容过滤后，多支空闲炉管竞争时始终优先指派**认证配方数最少**的专管（保护多温区通用灵活管）。早期无上游预测时主要有两类基线规则：
- **定时开炉（Periodic / Fixed-Interval Batching）**：按固定时间窗（如每 2 小时或对齐班次节拍）准点发车，有几批装几批。优点是上下游节拍可预测，缺点是在来料随机波动时高频产生“刚开走半炉、3 分钟后新批到达”或“早已凑满 6 批仍傻等发车点”的双重浪费 <span class="ev ev--c">C 案例/估算</span>；
- **静态最小批量（Static MBS）**：队列同族数 $q \ge B$（$1 \le B \le C$）即开炉。对上游完全盲视，既看不见 5 分钟后到港的第 4 批，也会在高混合产线将低频冷门配方无限期饿死。

### 2.2 单机前瞻经典：DBH 与 NACH 多族 WSPT 交互决策

接入 MES/EAP 提供的上游在制品预计到达时刻（正在 Pre-Clean / Etch 加工批次的预计到站序列 $t_1 \le t_2 \le \dots \le t_L$）后，前瞻启发式历经三步飞跃：

1. **DBH（Dynamic Batching Heuristic，Glassey & Weng, 1991, *IEEE TSM*）** <span class="ev ev--a">A 文献/SEMI</span>：针对单产品单炉管（当前队列 $q < C$，炉程 $T$），在向前一个炉程视窗 $[t_0, t_0 + T]$ 内评估将开炉推迟至第 $k$ 个未来批次到达时刻 $t_k$（$q + k \le C$）的净等待节省面积（见图 1 右）：

$$\Delta W_{\text{saved}}(t_k) = \underbrace{k \cdot (t_0 + T - t_k)}_{\text{Area}_2\text{：后到 }k\text{ 批免等本炉周期}} - \underbrace{q \cdot (t_k - t_0)}_{\text{Area}_1\text{：在队 }q\text{ 批陪等损耗}}$$

若 $\max_k \Delta W_{\text{saved}}(t_k) > 0$，则令炉管故意空等（Intentional Idling）至最优 $t_{k^*}$；否则立即开炉。

2. **NACH（Next Arrival Control Heuristic，Fowler et al., 1992 / 2000）** <span class="ev ev--a">A 文献/SEMI</span>：针对真实 Fab 到达预测存在噪声且多工艺族竞争同一炉管的难题，做出两项核心改进：
   - **单步前瞻 + 事件驱动滚动重算（Rolling Horizon）**：每次仅向前看下 1 个到达批次（$k=1$），一旦发生新批实际到站或炉管完工事件立即以最新现场态势重算——实测表明在 ±20%–30% 到达时间预测误差下，NACH 的抗噪鲁棒性显著优于多步 DBH 及成本率规则 MCR/RHCR；
   - **多不相容工艺族 WSPT 选族与交互延迟精算**：当炉管面临 $J$ 个不相容工艺族竞争时：
     - **情形 A（存在满批族 $q_j \ge C_j$）**：无需等待，直接按**批加权最短加工时间（Batch WSPT）**指数选族开炉：
       $$I_{\text{WSPT}}(j) = \frac{\sum_{i \in B_j} w_i}{T_j}$$
       （炉程越短、整炉承载总权重/片数越高的满批族优先放行，最大化下游流动率）；
     - **情形 B（所有在队族均不满批 $0 < q_j < C_j$）**：先对每族独立执行单步 $\text{NACH}_1(j)$ 判据，划分为“应立即开集合 $S_N$”与“值得等下一批集合 $S_W$”。若所有非空族均属 $S_W$ 则整机保持短时等待；否则对候选方案评估其对全部其他在队异族造成的**跨族交互延迟惩罚 $D_j = \sum_{r \neq j} q_r \cdot (\text{Wait}_j + T_j)$**，选取总加权等待代价最小的工艺族开炉（或短等后开炉）。

3. **多并行异构炉管扩展：DJAH 与 BATC** <span class="ev ev--a">A 文献/SEMI</span>：
   - 单机 DBH/NACH 在多炉管池中容易犯“所有空闲炉管看到同一批在途 WIP 都决定空等，或错估几分钟后另一支炉管即将出舟接盘”的错误。**DJAH（Dynamic Job Assignment Heuristic，Cigolini et al. / Kurz & Mason / Mönch et al.）** 将视野扩展至**整组并行炉管池的近期预计可用时刻序列** $\{a_1, a_2, \dots, a_m\}$：若次早可用兼容炉管 $m_2$ 将在 $a_2 < t_1$（早于下一批在途同族到达前）完工释放，则当前空闲炉管 $m_1$ 无需替该族傻等，可直接承接另一急迫工艺族；
   - **BATC-II（Batched Apparent Tardiness Cost with Ready Times，Mönch et al.）** 则进一步把批次交期松弛度（Slack）与在途到达时间融合进指数衰减指标，解决纯最小化平均等待无法保障 OTD 交期的短板。

### 2.3 六类组炉策略全景横向对比

| 组炉策略 | 核心决策机制 | 到达预测抗噪性 | 多族 / 多机协同能力 | 典型适用场景与局限 |
| :--- | :--- | :--- | :--- | :--- |
| **贪心（Greedy, MBS=1）** | 有货且机空即开 | 极高（零预测依赖） | 弱 | 研发线、爬坡期、50 片 Mini-Batch 炉；大炉 >80% 负载必崩盘 |
| **定时开炉（Fixed-Interval）** | 固定时间窗准点发车 | 高（零预测依赖） | 中（易对齐班次） | 来料极其均匀的单一品种线；随机到达下空槽与傻等并存 |
| **静态阈值（Static MBS）** | $q_j \ge B_j$ 开炉 | 极高 | 弱（冷门族易饿死） | 高负载大宗单一专管；低负载 CT 恶化可达 ~70% <span class="ev ev--c">C 案例/估算</span> |
| **DBH (Glassey & Weng 1991)** | $[t_0, t_0+T]$ 多步面积差 | 中（远期预测易漂移） | 单产品单机原型 | 学术基准与高确定性单专管 <span class="ev ev--a">A 文献/SEMI</span> |
| **NACH (Fowler et al. 1992/2000)** | 单步前瞻 + 事件重算 + WSPT 多族交互 | **高（抗噪标杆）** | **强（原生多族）** | 高混合 Foundry 单机/同构组炉核心原型 <span class="ev ev--a">A 文献/SEMI</span> |
| **DJAH + BATC-II 工业混合架构** | **多机可用前瞻 + 动态 MBS/MWT + BATC 交期 + 救窗护栏** | **高（软硬双兜底）** | **极强（异构多管 + 交期）** | **300 mm 先进量产 Fab 主流实战标准** <span class="ev ev--c">C 案例/估算</span> |

---

## 3 工业级 SRB 顺序决策链（严格对齐 P0–P4 仲裁漏斗）

将上述前瞻算法封装为线上毫秒级可解释、可审计的派工流水线（注意严格区分 **P1 救窗** 与 **P2 受控急单**，绝不把急单混入 P0）：

```text
触发事件：炉管进入可派窗口（含双舟完工前 60–80 min 提前锁批窗口）或新 Lot 到达队列
  ├─ [P0 硬约束过滤] 剔除 Batch_ID 不兼容、Zone Inhibit 冲突、累积膜厚余额不足、缺合格 Boat/Filler/Monitor 的候选族
  ├─ [P1 救窗抢占] 是否存在已洗完且剩余 Q-time 跌入红区（CQT_RED）的濒危批次？
  │    └─ 是 ⇒ 压制 MBS 下限与温区 Campaign，立即抢占最早可用兼容管（严守双舟已开始装片的不可逆边界），
  │            并无条件执行同族普通批“搭便车（Piggybacking）”填满剩余空槽！
  ├─ [P2 受控急单与瓶颈保供] 是否存在授权配额内的 Super Hot Lot（或下游主瓶颈断料保供批）？
  │    └─ 是 ⇒ 优先分流空闲 Mini-Batch 小炉；若进大炉，严守双舟装片边界并强制拉入同族普通批拼满空槽；
  │            普通 Hot Lot 施加短 MWT（如 20–30 min）做受控单步 NACH 拼批。
  ├─ [P3 效率与前瞻交换比打分] 常规候选族评估：
  │    ├─ 对未满批族运行多机 DJAH + 单步 NACH 面积收益核验（校验等待 Δt 不会把任何在队批推入 Q-time 红区）；
  │    ├─ 若所有非空族在考虑次早可用炉管 a₂ 后仍净收益 > 0 且未触达 MWT ⇒ 挂起 Intentional Idle（监听新到货事件重算）；
  │    └─ 否则对可开炉候选族按综合交换比打分（融合 BATC 紧迫度、满批率、专机优先、锯齿温区损耗与下游波峰惩罚）择优锁定。
  └─ [P4 平局决胜] 综合分落入容差带 ε 内时，按族内最早入站批次时间戳（FIFO）与就近内部缓存架确定性裁决。
```

### 可审计批次综合打分方程（P3 层）

$$\text{BatchScore}(j, m) = w_1 \cdot \text{QTimeYellowUrgency}_j + w_2 \cdot I_{\text{BATC}}(j) + w_3 \cdot \frac{\sum_{i\in B_j} n_i}{C_m} - w_4 \cdot \text{FlexPenalty}_m - w_5 \cdot s_{\text{temp}}(T_m \to T_j) - w_6 \cdot \text{BurstRisk}(t_{\text{out}})$$

> [!TIP] 最大等待时间（MWT）分段标定原则 <span class="ev ev--d">D 厂内标定</span>
> 严禁全区写死单一 MWT 常数！必须按 `Batch_ID × 炉群实时负载 ρ × Q-time 窗口` 分层标定：无前窗的 8–10 h 场氧/退火在 $\rho > 80\%$ 时 MWT 可放宽至 **60–90 min**，而带 2 h Pre-Clean 前窗的栅氧/Poly 配方必须将炉前 MWT 锁紧在 **15–25 min** 并把等待前移至未洗门控端。

---

## 4 Hot Lot 进入炉管区的产能保护与“搭便车”三条铁律

FabTime 双优先级排队推导指出，高优批占比达 16.7% 时普通批全厂 CT 将恶化至百天量级 <span class="ev ev--c">C 案例/估算</span>；而在 **150 片大批量立式炉管上，放任 1 个 25 片 Hot Lot 独自开炉，等于在未来 6–10 小时内永久销毁 83.3%（125 片槽位）的物理机时**——这绝非批次间的先后零和调换，而是诱发全区队列雪崩的净产能毁灭。成熟 300 mm Fab 必须硬化三条护栏：

1. **强制同族搭便车拼炉（Mandatory Piggybacking / Opportunistic Fill）**：无论触发开炉的是 P1 级 CQT 红区批还是 P2 级 Super Hot Lot，只要炉前缓存架或就近 Stocker 存在同 `Batch_ID` 的合规普通批，RTD **无条件将其合并装入剩余空槽**（不足槽位再补 Filler Dummy）——既不延误急单一分钟，又把单炉装载率从 16.7% 瞬间拉回 67%–100%。
2. **双舟物理装片边界不可强拆**：在单管/双管双舟机台上，一旦机械手已对备用 B 舟启动物理插片（`commit_phase == LOADING_LOCKED`），P2 级急单**严禁自动触发退舟（De-boat）**（退舟不仅倒贴 30–45 min 机械工时，更显著抬升背面擦伤与颗粒风险），必须自动改派同群下一支最早进入锁批窗的兼容炉管。
3. **Mini-Batch 敏捷分流与急单配额封顶**：配置 25–50 片小批量快爬坡炉管（如 TELFORMULA）的产线，RTD 默认将小批量急单、工程试片与冷门尾批路由至 Mini-Batch 池；同时对全区 P2 破格不满炉开炉实施班次配额审计与 `Reason Code` 强制留痕。

---

相关：[Diffusion 区派工档案](index.md) · [00 · Diffusion 工艺基础](../basics/diffusion.md) · [02 · Q-time 联动与温区 Campaign](02-Qtime与温区.md) · [03 · Boat 槽位映射与出炉波峰](03-Boat与出炉波峰.md) · [规则库设计](../method/rule-library.md)
