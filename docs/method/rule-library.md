---
title: 规则库设计
---

# 规则库设计

<div class="keyline" markdown>

**RTD 的规则库一定会膨胀。** 这不是管理不善，而是 Fab 现场的结构性结果：产品变多、异常变多、工程限制变细，每一次例外都会长出一条新规则。专业能力不在“规则少”，而在“规则可控”。

</div>

## 先给结论

国际一线 RTD 的差距不主要在算法，而在规则 Know-How：

- 什么场景该加规则；
- 规则该加在哪里；
- 加完怎么验证；
- 什么时候下线；
- 冲突后谁压谁。

如果这些靠工程师脑子记，规则库迟早会变成黑箱。

<div class="rtd-strip" markdown>

<span>核心目标</span> 规则可解释、可回放、可下线  
<span>最低要求</span> 每条规则有对象、条件、动作、指标、有效期

</div>

## 规则分层

| 层级 | 作用 | 例子 | 管理方式 |
|---|---|---|---|
| **硬约束** | 不允许违反 | 污染隔离、qualification、Q-time hard limit | 不能被权重覆盖 |
| **通用规则** | 每个区都加载的基础排序 + 跨区仲裁 | 优先级继承、老化升权、setup 估算、Hot Lot、瓶颈优先 | 版本化发布，区域层只许覆写参数 |
| **区域规则** | 区域特有逻辑 | Litho Reticle、Etch chamber、Diffusion 组炉 | 区域 owner 维护 |
| **产品/层规则** | 特定产品或关键层 | critical layer dedication | 工艺 owner 审核 |
| **临时规则** | 异常期间兜底 | 某设备降级、某材料短缺 | 必须有过期时间 |

最危险的是临时规则长期不下线。它们通常最缺验证，也最容易和正式规则冲突。

> [!NOTE] 「通用规则」与稳定性治理已合并收敛
> 上表里的**通用规则**见 [通用规则层](../common/index.md)（G1 优先级与排序、10 阶段参考能力模型 S1–S10、P0–P4 唯一仲裁序列）。
> 原 `G4 稳定性治理`（冻结窗、改派门槛、三类 Override 治理）已无损合并到本页下方章节，避免“规则字段/生命周期”与“稳定性防抖”双页漂移。

## 规则字段标准

| 字段 | 说明 |
|---|---|
| rule_id | 唯一编号，便于追踪 |
| name | 人能读懂的名称 |
| scope | fab / area / tool group / product / layer |
| object_type | lot / tool / chamber / resource / qtime |
| condition | 触发条件 |
| action | filter / boost / penalty / lock / reserve / hold_idle（故意空等） / alert |
| priority | 与其他规则冲突时的顺序 |
| owner | 业务负责人，不是开发人员 |
| valid_from / valid_until | 生效和过期时间 |
| reason_code | 命中后写入日志的原因码 |
| metric | 验证该规则是否有效的指标 |
| rollback | 出问题时如何回滚 |

没有 owner、metric、valid_until 的规则，不应进入正式库。

## 冲突类型

| 冲突 | 例子 | 处理 |
|---|---|---|
| 过滤冲突 | A 规则允许，B 规则禁止 | 硬约束优先，禁止优先 |
| 优先级倒挂 | Hot Lot 升权压过 Q-time 红区 | 定义风险等级，红区优先 |
| 范围重叠 | 通用规则和产品规则同时命中 | scope 更细者优先，但需留痕 |
| 时间冲突 | 临时规则过期后仍生效 | 自动失效，不允许无限期 |
| 指标冲突 | 提吞吐规则造成 move 暴涨 | 约束指标触线后降级或回滚 |

规则上线前至少做两件事：静态冲突扫描、历史回放。

## 规则生命周期

<div class="flowline" markdown>

<div class="flow-step" markdown>
<strong>提出</strong><br>
现场问题 + 证据
</div>
<div class="flow-arrow">→</div>
<div class="flow-step" markdown>
<strong>建模</strong><br>
对象 / 条件 / 动作
</div>
<div class="flow-arrow">→</div>
<div class="flow-step" markdown>
<strong>回放</strong><br>
历史事件验证
</div>
<div class="flow-arrow">→</div>
<div class="flow-step" markdown>
<strong>灰度</strong><br>
影子 / 小范围
</div>
<div class="flow-arrow">→</div>
<div class="flow-step" markdown>
<strong>复盘</strong><br>
保留 / 调整 / 下线
</div>

</div>

## 上线前检查

- [ ] 规则要解决的现场症状是否明确？
- [ ] 是否已有数据证明症状存在？
- [ ] 规则作用对象是否能被系统识别？
- [ ] 是否违反硬约束？
- [ ] 是否和现有规则冲突？
- [ ] 是否有回放结果？
- [ ] 是否有上线后观测指标？
- [ ] 是否有过期时间或复审时间？

## 下线机制

规则下线比上线更重要。没有下线机制，规则库只会越来越厚。

| 下线条件 | 动作 |
|---|---|
| 临时异常解除 | 自动过期 |
| 指标无改善 | 回滚或降权 |
| 副作用超阈值 | 立即停用 |
| 被更高层模型替代 | 标记 deprecated |
| 长期未命中 | 归档复审 |

建议每月做一次 rule audit：看命中次数、指标贡献、冲突次数、人工 override 次数。

## 稳定性治理：冻结窗、改派门槛与 Override（合并原 G4）

**RTD 每 30 秒重算一次；没有冻结期和改派门槛，系统就会把 Lot 在 A 机与 B 机之间反复改派。** 最优计划 ≠ 可执行计划，改派成本必须显式建模。

### 1. 冻结窗（Freeze Window）

| 冻结对象 | 冻结到什么时候 | 经验取值与理由 |
|---|---|---|
| 已 track-in 的 Lot | 加工结束 | 物理上不可改 |
| 已搬送到机台 port 的 Lot | 上料完成 | 改派等于白付一次搬送 |
| 已锁定辅助资源的 Lot | 资源释放 | Reticle / Boat 已在机台上 |
| 已被下游预留的走廊 | 预留兑现或超时 | 否则预留形同虚设 |
| 刚派工尚未执行的 Lot（全自动 12 寸） | **10–20 min** <span class="ev ev--d">D 厂内标定</span> | 一个搬送周期 + 上料时间，防 EAP「指令打架」 |
| 异常期间（机台宕机） | 临时缩短 | 允许快速重排；半自动/8 寸厂则需按班次最短操作间隔拉长 |

### 2. 改派门槛（Reassignment Hysteresis）

```text
改派收益 = 新方案目标值 - 当前方案目标值
改派成本 = 额外搬送时间 + 重新 setup 损失 + 辅助资源重配代价 + 操作员认知成本
改派条件：改派收益 > 改派成本 × 安全系数（1.2–1.5）
```

安全系数建议取 **1.2–1.5** <span class="ev ev--d">D 厂内标定</span>。仅当 **P0 硬约束 / P1 CQT 红区触发** 或 **带授权人/原因的人工授权** 时允许突破门槛。

### 3. 三类 Override 与必填字段

**Override 不是失败，是数据。** 禁止 override 的系统一定会被绕过；不回填 `outcome` 的系统永远学不会：

| 类型 | 场景 | 系统应做什么 |
|---|---|---|
| **修正型** | 系统信息不全，现场更清楚 | 接受，记录缺失字段 |
| **规避型** | 操作员图省事、怕麻烦 | 接受但计数，高频需干预 |
| **冲突型** | 规则之间打架，操作员被迫选 | 接受并告警——这是规则库的 bug 报告 |

必填字段：`override_reason`（枚举禁自由文本）、`override_by`、`original_decision`、`actual_decision`、**`outcome`**（事后回填好/坏/无差异）。

> 8 寸与 12 寸关键差异：12 寸全自动 AMHS 下指令是命令，override 是例外；8 寸大量靠人工搬送，**override 回写是一等公民**。

## 规则 vs 优化

规则不是低级，优化也不是高级。两者分工不同。

| 适合规则 | 适合优化 |
|---|---|
| 硬约束、污染隔离、资格过滤 | 多目标排序、组批、campaign |
| 现场解释要求强 | 候选组合多，人工难判断 |
| 异常兜底 | 稳态重复场景 |
| 临时策略 | 可回放可评估的问题 |

可行路线是：**规则做边界，优化做排序，日志做解释。**

## 日志要求

每次派工至少记录：

| 字段 | 用途 |
|---|---|
| candidate_set | 当时有哪些候选 Lot / resource |
| filtered_by | 哪些规则过滤掉了候选 |
| boosted_by / penalized_by | 哪些规则改变了分数 |
| selected_reason | 最终选择原因 |
| override_reason | 人工覆盖原因 |
| outcome | 实际执行结果、等待、超时、返工 |

没有日志，规则库无法学习，只能靠人吵。

---

相关：[数据模型](data-model.md) · [指标体系](metrics.md) · [APS / RTS / RTD 闭环](aps-rts-rtd-loop.md)
