---
title: G1 优先级与排序
---

# G1 · 优先级与排序

<div class="keyline" markdown>

**优先级是全厂唯一的，不是每个区各排一份。** 一个 Lot 在 Litho 是 Hot，到 CMP 变成 Normal，这种事只要发生过一次，现场就不会再相信系统给的顺序。

</div>

## 核心结论

1. **Hot Lot 的等级跨区继承，不衰减。** 降级只能由计划明确下达，不能由区自己决定。
2. **瓶颈位置是动态变量，不是常量。** 写死在规则里，产品组合一变就失效。
3. **本区有空不等于能放。** 下游接不住，放过去只是把排队位置换个地方。
4. **等太久的 Lot 必须自动升权。** 否则低等级 Lot 会在队列里饿死，最后集中爆出来。
5. **仲裁序列必须是显式的。** 隐含在代码里的优先级，等于没有。

## 优先级（Urgency）与批次类型（Lot Type）拆开建模

最常见的建模失误，是把 Super Hot、Rework、Fill、Monitor 混在同一张等级表里。**紧急度（`priority_class`）、批次类型（`lot_type`）与特殊工艺指令（`special_instruction`）是三个正交维度**，必须分开存、分开算：

### 1. 紧急度分级（`priority_class`）

| 档位 | 典型来源 | 跨区行为 | 治理要求 |
|---|---|---|---|
| **Super Hot** | 客户极急件、关键工程验证 | 全厂最高（P2 急单顶格），可抢占常规队列 | 必须记录授权人、配额与 `valid_until` |
| **Hot** | 订单交付风险、关键客户承诺 | 跨区继承，不衰减 | 受 P0 硬约束与 P1 CQT 红区抢救压制 |
| **Normal** | 常规量产批 | 按 P3 多目标交换比评分 + P4 确定性兜底排序 | 配合老化升权防饿死 |
| **Low** | 低紧迫度库存补货、可延迟批 | 队列富余时加工 | 不得占用瓶颈或稀缺资源 |

> 命名隔离：Lot 紧急度统一用 `Super Hot / Hot / Normal / Low`，不再使用 `P1/P2/P3`，以免与全站 [P0–P4 仲裁序列](index.md#p0p4-仲裁序列全站权威定义) 混淆。

### 2. 批次类型（`lot_type`）与特殊指令（`special_instruction`）

| 维度 | 取值 | 派工与约束特征 |
|---|---|---|
| **`lot_type`** | `production` | 常规生产批，按 `priority_class` 与正常路线流转 |
| | `rework` | 返工批；**不应默认等同于高优先级**，需按剩余工序价值与交期独立算权，并遵守回原机台/原腔体 Dedication、单独统计返工率 |
| | `engineering` | 工程实验批；常带特殊工艺或人工审批，不能无条件压制量产瓶颈 |
| | `monitor` / `qualification` | 控片 / 复机验证批；用于恢复机台或校准 R2R，紧迫度取决于被阻塞机台的瓶颈价值 |
| | `season` / `dummy` | 暖机片 / 陪片；通常需与生产批绑定（如 Season + Product）或填槽，禁止占用稀缺光罩 |
| | `fill` | 填炉 / 填批用途；可随时被高优生产批替换，严禁消耗关键辅助资源 |
| **`special_instruction`** | `run_card` / `pilot` / `send_ahead` / `recipe_lock` | 附加执行约束：如首片验证（Pilot）未过前禁止后续同批放行、Send-ahead 需优先进入量测回路 |

两条容易做错的：

- **Rework 不应该自动归为固定高优先级，也不应混在 Normal 里不加区分。** 返工批带质量风险和回原机台要求，既要按剩余价值/交期算权，又要防打断稳定 run 并单独计入返工口径。
- **Fill / Dummy Lot 不能占用稀缺资源。** 用稀缺 Reticle 去跑填炉批或控片，等于拿瓶颈资源换表面利用率。

## 瓶颈识别与漂移

瓶颈不是设计产能最低的区，是**实际负荷最高的区**。判定方法见 [瓶颈判定](../zones/bottleneck.md)，这里只讲规则怎么配。

| 字段 | 说明 |
|---|---|
| `bottleneck_area` | 当前瓶颈区，按时段滚动计算 |
| `bottleneck_confidence` | 判定置信度，负荷率接近时需要 |
| `recalc_window` | 重算周期，建议小时级，不按季度 |
| `hysteresis` | 切换门槛，防止瓶颈在边界来回跳 |

`hysteresis`（滞回）这条必须要有。两个区负荷率分别是 91% 和 90% 时，如果没有切换门槛，系统会每半小时换一次瓶颈，派工策略跟着抖。

### 瓶颈优先的具体动作

| 对象 | 动作 |
|---|---|
| 瓶颈区队列 | 供料优先，减少饥饿时间，不打断已开始的 run |
| 非瓶颈区 | 按瓶颈消耗速度投料，队列设上限 |
| 瓶颈区的上游 | 提前备料，缩短瓶颈等料时间 |
| 瓶颈区的下游 | 预留接收能力，防止瓶颈出片即堵 |

非瓶颈区的目标函数里必须出现"不超过队列上限"这一项。只写"最大化利用率"，系统一定会把 WIP 推到瓶颈门口。

## 下游可接性

派工当下最容易犯的错：本区有台机空着，就把 Lot 排上去，不管下游接不接得住。

| 检查项 | 数据来源 | 不检查的后果 |
|---|---|---|
| 下一站是否有合格机台 | 工艺路线 + 机台资质 | Lot 到了下一站排队，本区空转收益被抵消 |
| 下一站 Q-time 余量 | Timelink 计算 | 本区快了，下一站超时 |
| 下一站辅助资源 | Reticle / Pad / boat 状态 | 到了没资源，只能等 |
| 搬送能力 | AMHS ETA | 出片了 FOUP 送不走 |

这条规则的技术难点不在判断，在**深度**。看一站还是看三站，取决于派工周期和工艺路线长度。经验做法：跨关键 Q-time 节点的，至少看两站。

## 老化升权

队列里的 Lot 等太久会饿死。老化机制给等待时间一个正向权重：

```text
priority_score = base_priority
               + hot_lot_weight
               + bottleneck_weight
               + aging_factor( waiting_time )
               - setup_penalty
               - downstream_risk_penalty
```

| 参数 | 典型处理 |
|---|---|
| `aging_factor` | 分段线性，不是一条斜线到底 |
| 起点 | 该产品正常等待时间的 1.5–2 倍 <span class="ev ev--d">D 厂内标定</span> |
| 上限 | 不得超过 Hot Lot 权重，否则优先级失效 |
| 清零 | Lot 被派工后归零，重入下一站重新计 |

**上限这一条很关键。** 老化权重如果没上限，一个等了三天的 Normal Lot 会压过刚进来的 Hot Lot，现场立刻炸。

## 典型派工问题

### 问题 1：Hot Lot 在某个区被降权

| 项 | 内容 |
|---|---|
| 现象 | 同一个 Lot 在 A 区优先，到 B 区排到队尾 |
| 根因 | 各区自己维护优先级表，没有统一来源 |
| 解法 | 优先级由通用层唯一发布，区域只读 |
| 指标 | hot lot cycle time 分段统计、跨区优先一致性 |

### 问题 2：瓶颈判定滞后

| 项 | 内容 |
|---|---|
| 现象 | 瓶颈已经转移，派工还在按老瓶颈供料 |
| 根因 | 瓶颈按周/月计算，或者只看理论产能 |
| 解法 | 滚动窗口重算 + 滞回门槛 |
| 指标 | 瓶颈判定与实际队列排行的偏差、瓶颈饥饿时间 |

### 问题 3：只看一站，下游爆掉

| 项 | 内容 |
|---|---|
| 现象 | 本区吞吐提升，全厂周期时间变长 |
| 根因 | 派工不检查下游可接续性 |
| 解法 | 下游可接性检查，覆盖关键 Q-time 节点 |
| 指标 | 下一站等待时间、跨区超时率 |

### 问题 4：老化权重压过 Hot Lot

| 项 | 内容 |
|---|---|
| 现象 | 急件排不进去，被老批挡住 |
| 根因 | 老化系数无上限，或与 Hot Lot 同量纲累加 |
| 解法 | 老化权重设绝对上限，且低于 Hot Lot 权重 |
| 指标 | hot lot wait、priority inversion count |

## 字段清单

| 字段 | 类型 | 说明 |
|---|---|---|
| `priority_class` | enum | `super_hot / hot / normal / low`（与 P0–P4 仲裁层级分离） |
| `lot_type` | enum | `production / rework / engineering / monitor / dummy / fill / season / qualification` |
| `special_instruction` | list | `run_card / pilot / send_ahead / recipe_lock` 等执行标记 |
| `priority_source` / `valid_until` | string / time | 谁授的权、有效期与班次配额校验，用于追责和自动回落 |
| `bottleneck_area` | string | 当前瓶颈区 |
| `bottleneck_confidence` | float | 0~1，低置信时降级为不启用瓶颈权重 |
| `downstream_check_depth` | int | 下游检查站数 |
| `aging_start` / `aging_cap` | duration | 老化起算点和上限 |
| `arbitration_trace` | list | 命中/压制了哪些规则，冲突时必填 |

## 派工规则骨架

```text
对每个候选 Lot：
  1. 读 priority_class + lot_type + special_instruction（通用层唯一来源）
  2. 若命中 P0 硬过滤（Hold / 污染 / 资格 / 设备不可用）→ 直接过滤
  3. 若位于 Q-time critical（红区）→ 提到 P1 不可逆工艺风险抢救，跳过 P2–P4
  4. 检查 downstream_check_depth 站内的可接续性，评估是否触发 HOLD_IDLE（故意空等）
  5. 计算 priority_score（含 bottleneck、aging、setup 交换比、下游风险）
  6. 按 P2（瓶颈防饥饿与配额急单）→ P3（多目标交换比打分）→ P4（确定性平局决胜）排序
  7. 写入 arbitration_trace：谁命中、谁压制、决策动作枚举与原因码
```

第 7 步不是可选的。没有 trace，规则冲突时无法归因，只能靠人吵。

---

相关：[通用层总览](index.md) · [瓶颈判定](../zones/bottleneck.md) · [指标体系](../method/metrics.md)
