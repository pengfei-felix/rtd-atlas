---
title: 约束模型
---

# 约束模型

<div class="keyline" markdown>

**现场约束只有翻译成资源、状态、窗口和动作，RTD 才能计算。** 如果约束只停留在“这批最好不要跑那台机”这种口头经验，系统一定会把不可行计划排出来，再由人兜底。

</div>

## 四类资源

任何区的派工约束，最终都能归到四类资源里。

| 类别 | 定义 | 典型例子 | 常见错误 |
|---|---|---|---|
| **主资源** | 真正执行加工的设备或子单元 | tool、chamber、tube、platen、head | 粒度过粗，只建 tool 不建 chamber |
| **② 辅助资源** | 加工必需且受独占、成组或连续退化约束的资源 | Reticle、Pod、Boat、Pad、Conditioner、**靶材**、Bath | 建成 available 布尔值，漏位置/寿命/搬送 |
| **③ 时间窗资源** | 只能在指定时间内消耗的机会 | Q-time、Timelink、hold time | 只做报警，不进派工目标 |
| **④ 外部能力与消耗品** | 受库存水位、班次、管路或跨系统运力限制的连续投入 | AMHS、工程师、**连续供液特种气体**、**Slurry**、化学品、exhaust | 认为“不归 RTD 管”就不建模 |

判断一个约束属于哪一类，不看它叫什么，看它怎么限制派工：限制加工对象的是 **① 主资源**，限制可开工条件且具独占/成组/退化特征（含靶材、Pad）的是 **② 辅助资源**，限制时间的是 **③ 时间窗资源**，限制连续供液/特气/Slurry/运力水位与外部支撑能力的是 **④ 外部能力与消耗品**。

## 全区域四类资源对照（合并原约束四类图例）

> [!DANGER] 最贵的一个错误
> 把 **Reticle 建成布尔量**。正确建模是带位置、容量上限、搬运时延与寿命计数的受限资源。前者会让 RTD 排出大量“看起来可行、实际做不到”的派工——这是光刻区白空间的第一大来源。

| 区域 | ① 主资源 | ② 辅助资源（独占/成组/退化） | ③ 时间窗资源 | ④ 外部能力与消耗品 |
|---|---|---|---|---|
| **Litho** | Scanner / Track | **Reticle + Pod**、Tool Library | 涂胶→曝光、显影→刻蚀 | ARHS/OHT、BRS、掩模检查能力 |
| **Etch** | Chamber | 腔体资质、matching 状态、clean kit | Etch out→strip/clean/metrology | 特种气体、尾气处理（abatement） |
| **Diffusion** | 炉管（Furnace / Tube） | 舟具（Boat）、石英件 | 清洗后进炉 / 出炉后 | 工艺气体、石英件更换人力 |
| **Implant** | 注入机（Implanter） | 离子源（气源/固体源）、束流状态 | 注入后到退火 | 专用掺杂气体、确认量测 |
| **TF** | 沉积腔体 | **靶材（退化型）** | 沉积后到下一道（native oxide） | 前驱体供应、靶材交期 |
| **CMP** | 研磨机 / Platen | **Pad / Conditioner（连续退化）** | 研磨后到下一层/量测 | **Slurry**、后清洗能力 |
| **Clean** | 清洗槽 / 单片设备 | **Bath（化学退化）** | **清洗出槽 → 下一道（走廊起点）** | 药液补给、超纯水 |
| **Metrology** | 量测机台 | 校准片、标准片 | 量测结果反馈时限 | 校准与工程支持能力 |
| **Sorter** | Sorter / Stocker | **载具（FOUP/Cassette）** | 时效性弱 | 载具清洗能力、AMHS 运力 |

这张表是建模入口：两个规律——① **② 辅助资源越强的区，规则越难配**（占“计划可行、做不到”问题大头）；② **③ 时间窗起点集中在 Clean**，因此 Clean 在规则体系里权重远超其产能占比。

## 资源字段标准

| 字段组 | 字段 | 说明 |
|---|---|---|
| 身份 | id、type、area、owner | 资源是谁，归哪个区 |
| 位置 | location、target_location、transfer_time | 资源在哪里，到位要多久 |
| 能力 | qualified_recipe、product、layer、family | 能跑什么 |
| 状态 | state、available_time、lock_owner | 当前能不能用，被谁占 |
| 寿命 | usage_count、warning_limit、inhibit_limit | 还能用多久 |
| 维护 | pm_due、clean_due、inspection_due、seasoning_state | 是否临近维护 |
| 约束 | exclusive_scope、group_id、capacity | 独占、成组、容量限制 |

最小可用模型不一定所有字段都齐，但结构要预留。否则后面接辅助资源时会推倒重来。

## 两类建模错误

### 1. 把连续量建成布尔量

Reticle 不是“有/没有”，Pad 不是“好/坏”，chamber 也不是“可用/不可用”。它们都有中间状态。

| 资源 | 错误模型 | 正确模型 |
|---|---|---|
| Reticle | available | location + lock + transfer_time + inspection_limit |
| Pad | usable | age + removal_rate_segment + warning_zone |
| Chamber | up/down | qualification + PM state + seasoning + drift |
| Boat | available | material + location + clean state + compatible family |

布尔化的后果是：系统认为“可用”，现场认为“不适合”。

### 2. 把辅助资源留在模型外

只对主资源建模，辅助资源靠现场临时调度，是白空间最常见来源。

```text
RTD：Tool 空闲，Lot 可加工 → 派工
现场：Reticle 不在 / Boat 不合适 / Pad 末期 → 等
结果：系统显示已派工，机台实际空转
```

正确做法是把辅助资源作为候选集的一部分，而不是派工后的补丁。

## 目标函数怎么写

目标函数不是越复杂越好。第一版可以从可解释的加权评分开始：

```text
score(lot, resource) =
  w1 · due_risk
+ w2 · qtime_risk
+ w3 · setup_cost_inverse
+ w4 · resource_ready_score
+ w5 · bottleneck_feed_score
- w6 · downstream_block_risk
- w7 · auxiliary_move_cost
```

关键不是公式，而是每个权重有业务含义、能回放、能解释。

## 权重标定方法

| 方法 | 适用 | 注意 |
|---|---|---|
| 专家初值 | 项目早期 | 必须配回放验证 |
| 历史回放 | 有完整事件流 | 最推荐，用旧数据比较新规则 |
| 影子模式 | 上线前 | 系统给建议但不执行，看命中率与风险 |
| A/B 对比 | 局部上线 | 要控制产品 mix 和设备状态 |
| 自动调参 | 规则稳定后 | 不能绕过硬约束和解释要求 |

别一上来就自动调参。约束没建对，调出来的是错误局部最优。

## 从现场话到系统约束

| 现场说法 | 系统翻译 |
|---|---|
| 这批不要上那台机 | dedication / qualification rule |
| 这张罩快到检查限 | resource remaining_life warning |
| 这台 PM 后先别跑关键层 | post-PM seasoning state |
| 这个 recipe 最好连着跑 | setup family / campaign rule |
| 这批再等就要超时 | qtime_risk nonlinear weight |
| 这台高能力机别跑低要求活 | scarce capability protection |

RTD 项目成败，很大程度取决于这张翻译表做得细不细。

## 建模检查清单

- [ ] 主资源粒度是否正确到 chamber / tube / platen？
- [ ] 辅助资源是否有位置、锁定、寿命、搬送时间？
- [ ] Q-time 是否进入派工排序，而不是只报警？
- [ ] setup 是否区分序列相关和固定代价？
- [ ] 规则是否有原因码和日志？
- [ ] 每条软约束是否有验证指标？
- [ ] 硬约束是否绝不被权重覆盖？

---

相关：[辅助资源流转](../topics/support-resource.md) · [Q-time 走廊](../topics/qtime-corridor.md) · [数据模型](data-model.md)
