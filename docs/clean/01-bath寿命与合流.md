---
title: Bath 寿命、组批合流与 HSP 调度
description: Clean/Wet 区域双维度 Bath 寿命与 Opportunity Dump & Fill 换液窗口合并、热磷酸硅浓度与润槽协同、Wet Bench 兼容族 BATC-II 组批、无等待机械臂调度（HSP）内外耦合与 Batch/Single-Wafer 动态分流。
---

# Bath 寿命、组批合流与 HSP 调度

<div class="keyline" markdown>

**Bath 是“看不见的非线性退化资源”，而批量湿法槽则是“外部组批与内部无等待机械臂强耦合”的串行集群。** 离开双维度槽液寿命感知与机台内 HSP 节拍约束，任何只看装载率的组批优化都会在现场制造死锁、过刻与末期缺陷爆发。 <span class="badge badge--done">1.0</span>

</div>

---

## 1 Bath 寿命衰减：为什么比 CMP Pad 更难管

| 对比维度 | CMP Pad | Clean / Wet Bath |
| :--- | :--- | :--- |
| **可观测性** | 厚度、沟槽深度、粗糙度可直接量测 | 化学活性难以直测，高度依赖时间/片数累计 + 在线分析 + 抽检 |
| **退化形态** | 连续机械磨损 + 釉化 | 化学热分解（SPM/SC-1）+ 污染/溶解硅累积（非线性突变） |
| **更换与复机代价** | 换垫 + Break-In（4–12 h） | 排空 + 清洗 + 配液 + 脱水升温 + 润槽 + 控片认证（**1–4+ h**，产能归零） |
| **失效表现** | 去除率慢漂、WIWNU 恶化 | 残留、Haze 雾化、硅沉淀爆片、颗粒与金属交叉污染（当场看不出） |

### 1.1 双维度 RBL 硬校验与多源最保守原则

成熟的 **Bath-Life Aware RTD** 绝不依赖单一计数器，而是通过 SECS/GEM 同步采集四大来源，并在多源不一致时强制执行**最保守原则（Take the Most Conservative）**：

| 计量维度 | 适用化学体系 | 工程优缺点与红线 |
| :--- | :--- | :--- |
| **时间寿命（Time-Based）** | SPM（100 °C 未补液仅 **~4 h**）、SC-1/SC-2（数小时） | 捕捉 $\text{H}_2\text{O}_2$ 高温热分解与 $\text{NH}_3$ 挥发；空槽保温同样消耗寿命 |
| **片数 / 批数寿命（Count-Based）** | 通用各槽（DHF/BOE/有机溶剂 12–36 h） | 简单直观，但忽略片型与重度去胶负载差异 |
| **在线浓度 / 硅分析** | 热磷酸（如 ECI QSF-500）、HF/BOE（如 Horiba） | 最精准；热磷酸溶解硅严控在 **60–120 ppm 双边窗口**（165 °C 严防 $> 120\text{ ppm}$ 析出 $\text{SiO}_2$） |
| **在线颗粒与 TOC / 电阻率** | 循环过滤槽与 UPW 漂洗槽 | 反映真实洁净度；颗粒报警必须立即压倒剩余片数计数 |

派工过滤层执行硬校验：

$$\text{RBL}_{\text{eff}} = \min\!\left(\text{RBL}_{\text{time}},\; \text{RBL}_{\text{count}},\; \text{RBL}_{\text{conc}}\right) \;\ge\; t_{\text{immersion}} + t_{\text{safety\_buffer}}$$

### 1.2 Bath 四段质量门控与 Opportunity Dump & Fill 换液合并

| 阶段 | 有效剩余 | RTD 派工与控制动作 |
| :--- | :--- | :--- |
| **Fresh** | 100% → 80% | **优先分配给关键层（Pre-Gate / 小线宽图形）**，用调度换良率（注：热磷酸需先完成润槽才能进 Fresh） |
| **Stable** | 80% → 30% | 常规全量派工；配合自动补液（Spiking）与 **Bleed-and-Feed** 排旧补新稳态延寿 |
| **Warning** | 30% → 10% | 禁止关键层上机；触发 **Opportunity Dump & Fill** 窗口评估 |
| **EOL** | $< 10\%$ 或红线触发 | 仅允许非关键/假片收尾，或直接硬锁触发换液与升温 |

> [!TIP] 机会窗口换液合并（Opportunity Dump & Fill）与 WIP 波谷同步
> 换液不是被动等计数器归零的事故，而是可调度的主动窗口：
> - **防空槽白烧**：严禁在夜间低 WIP 时段刚换完 SPM/SC-1 就空槽升温待机，否则早高峰 WIP 抵达时 $\text{H}_2\text{O}_2$ 早已热分解归零；
> - **波谷提前合并**：当槽液进入最后 15% 寿命窗且预测短期将迎来大波次 Q-time 批次时，RTD 趁当前 WIP 间隙主动提前触发换液并合并同机台临期槽位的维护窗口，确保高峰前满血就绪；
> - **热磷酸润槽 OHT 预置**：整槽换液后的“脱水升温 → 硅酸盐/假片润槽（Seasoning）→ 刻蚀率控片验证”耗时极长，RTD 须在升温尾声自动联动 AMHS/OHT 提前调拨润槽假片与控片至 Load Port，消除高温槽空等。

---

## 2 Wet Bench 批量合流与 BATC-II 前瞻组批

批量湿法槽单批可装载 **2–4 Lot（50–100 片）**。与扩散炉组炉不同，清洗槽欠载损失的是化学品与纯水（单次成本远小于炉管 6 小时整炉机时浪费），因此**“装不满可以走”**是 WET 合流的核心铁律。

### 2.1 合流三约束与欠载判定
1. **化学体系与酸槽组合一致**（硬约束）；
2. **洁净度隔离等级与产品混批禁忌**（硬约束，严防跨级污染）；
3. **满批率（Batch Fill Rate）**（软目标，可欠载）。

在轻载或高混合度（High-Mix）产线中，死等满批会把组批等待时间（Batch Building Time, BT）拉爆。现代 RTD 采用结合上游在制品到达预测（Ready Time）的 **BATC-II（Batch Apparent Tardiness Cost with Ready Times）** 策略，动态权衡“立刻放行半批”与“等待 $\Delta t$ 凑满批”对加权总拖期与走廊风险的净影响：

```text
if any_lot_in_batch.qtime_margin < SAFETY_RATIO * expected_wait_for_next_lot:
    release_partial_batch_immediately()   # 紧急半批放行，绝不为省药液爆走廊
elif any_lot_in_batch.is_hot_lot:
    release_partial_batch_immediately()
elif batc_ii_score(wait_delta_t) > batc_ii_score(release_now):
    wait_for_compatible_incoming_lot()
else:
    release_current_batch()
```

---

## 3 无等待机械臂调度（HSP）与内外耦合优化

批次进入批量湿法槽后，调度难题立刻下沉至机台控制器级的 **机械臂调度问题（Hoist Scheduling Problem, HSP）**。

### 3.1 为什么外部 RTD 不能把 Wet Bench 当成黑盒
湿法化学槽具有严苛的**无等待（No-Wait）或极窄驻留时间窗口**——一旦龙门机械臂因服务其他槽位或受同轨防碰撞约束延迟提篮，晶圆就会在强酸/强碱槽中过刻报废；若多配方混跑导致下游槽位或唯一干燥器占满，整台湿法槽甚至陷入**死锁（Deadlock）**。

经典研究（Geiger et al. 1997 禁忌搜索；Leung et al. 2004 / Liu & Jiang 2005 多机械臂无等待 MIP；Lee et al. 2007–2008 赋时事件图 TEG/TPN 分支定界）以及 **Yang & Mönch（2025）** 的内外耦合调度研究表明：
- Lot 在批量湿法槽内的实际周期并非静态常数，而是动态取决于相邻异构配方切换时的并发交叠，必须分解为**启动阶段（$ts\_start_{j,k}$）**、**稳态阶段（$ts\_steady_{j,k}$）**与**收尾阶段（$ts\_close_{j,k}$）**；
- 机械手在各工步的等待时间 $\omega_i^j$ 必须严格受限于系统周期 $\pi_j$ 与下一工步特征周期 $\theta_{i+1}^j$ 之差：

$$\omega_i^j \le \gamma_{i+1}^j = \pi_j - \theta_{i+1}^j$$

### 3.2 RTD 层的工程落地抓手
1. **配方成簇派工（Recipe Clustering）**：严禁按纯 FIFO 向批量湿法槽随机灌入槽位路径差异巨大的异构配方；RTD 将槽位路径与浸泡节拍相近的配方连续排入，大幅压缩配方切换时的排空等待与多槽空转；
2. **瓶颈槽（Bottleneck Tank）不 Idle 保护**：识别机台内单步浸泡最长或共享最频繁的槽位（如热磷酸槽、唯一 HiLPD 干燥器），排程锚定瓶颈槽节拍，避免其陷入饥饿停顿；
3. **禁止跨向回跳（Re-entrant）混排**：批量槽顺序在装机时物理固化，机械臂可跨槽跳过非必要工步，但回跳极易放大碰撞与死锁，需在能力矩阵与组合规则中硬约束。

---

## 4 Batch vs. Single-Wafer 动态分流与局部降级

对于同时认证了批量湿法槽与单片旋转清洗机的工序层，RTD 依据负荷、优先级与时间窗执行动态分流：

| 场景特征 | 推荐路由目标 | 核心收益与降级考量 |
| :--- | :--- | :--- |
| **长刻蚀（10–30 min，如热磷酸去 SiN）** | **锁定批量湿法槽** | 24 腔单片机上限仅 48 WPH，批量槽稳出 200–400+ WPH |
| **大宗常规短清洗 + 宽 Q-time** | 优先批量湿法槽凑满批 | 压低化学品与单位加工成本（CoO） |
| **Hot Lot / 工程试片 / 极紧 Q-time（$< 1\text{–}2\text{ h}$）** | **直切单片旋转清洗机快车道** | 零组批等待（BT = 0）、零换液排队、零批内交叉污染 |
| **批量槽宕机或集中换液溢流** | 自动触发 **Overflow Routing** 至空闲单片机 | 批量槽呈“木桶效应”（唯一干燥器/主 Hoist 坏即全停）；单片机坏 1 腔仍留 91.7%–95.8% 产能 |
| **高深宽比防倒塌（$\text{scCO}_2$ 干燥）** | 专用多腔单片机（如 CELLESTA SCD） | 严密监控稀缺高压 $\text{scCO}_2$ 腔节拍（坏 1 腔产能腰斩 50%）及湿态转移零等待 |

---

## 5 核心数据字段清单与实操建议

| 字段 | 说明 |
| :--- | :--- |
| `bath_id` / `chamber_subset` | 批量槽唯一标识 / 单片机具备相同 CDS 管线与回收杯的腔室子集 |
| `cleanliness_level` | 1–5 级洁净度隔离标签（P0 硬过滤） |
| `rbl_time` / `rbl_count` / `si_ppm` | 时间剩余寿命、片数剩余寿命、热磷酸在线溶解硅浓度（取最保守） |
| `bath_segment` | `fresh` / `stable` / `warning` / `eol` |
| `next_dump_fill_plan` | 计划机会换液窗口时刻（与 WIP 波谷联动） |
| `hsp_recipe_cluster` | 机台内机械臂路径兼容簇标识（防异构交叠阻塞） |

> [!IMPORTANT] 一条落地铁律
> **先做“谁能进这个槽（污染 + CDS + RBL）”的 P0/P1 硬过滤，再做“怎么合流与成簇（BATC-II + HSP）”的 P2 优化。** 顺序反了，优化出来的满批方案本身就可能是违规混批或触发中途换液的废案。

---

相关：[Clean / Wet 清洗区派工档案](index.md) · [Q-time 走廊起点与入口限流协同](02-走廊起点.md) · [Clean / Wet 湿法清洗工艺基础](../basics/clean.md)
