---
title: 跨区组批方法（Batching）
---

# 跨区组批方法（Batching）

<div class="keyline" markdown>

**组批不只是扩散炉管的事。** 凡是多批共享同一加工周期或同一槽体/腔体环境的区域——Diffusion 炉管、Wet Clean 槽式清洗、Batch CVD 薄膜以及部分批式注入/量测设备——都在解同一个问题：凑满批省产能，还是早开批保 Q-time 和下游节拍。

</div>

## 1. 各区组批形态对照

| 区域 | 典型设备形态 | 批容量粒度 | 核心矛盾 |
|---|---|---|---|
| **Diffusion** | 立式/卧式高温炉管 | 4~6 Lots（100~150 Wafers） | 炉程长（数小时），半炉开损失极大 vs 进炉前 Q-time 紧 + 出炉波峰打穿下游 |
| **Clean / Wet** | 批式湿法槽（Wet Bench） | 2 Lots（50 Wafers）常见 | 药液 Bath 寿命与换液成本 vs 出槽即触发全厂大部分 Q-time 走廊 |
| **Thin Film** | Batch CVD / 批式原子层沉积 | 2~6 Lots | 靶材/前驱体与腔体污染兼容 vs 装载率 |
| **Implant** | 传统批式注入机（注：现代 12" 机台多为单片 Lot→Tool，仅部分旧款/特殊机型为批式） | 视机型而定 | 换气体/能阶 Setup 极贵 vs 批内剂量一致 |

## 2. 组批建模的六个核心要素

1. **批次兼容族（Incompatible Job Families）**：明确哪些 Recipe 可以同批（可同炉/同槽），哪些仅可连续跑，哪些严禁同批（污染、温度、剂量/药液冲突）。
2. **最小/最大装载（Min / Max Batch Size）**：最大装载由物理 Boat/槽位决定；最小经济装载（MBS）需按产品紧急度分层（红区/Super Hot 允许打破最小装载，常规批遵守 MBS）。
3. **等待阈值 Δt（Look-ahead / Wait Window）**：当当前凑批未满时，看未来 Δt 内 AMHS 在途与上游即将完工的同族 Lot。Δt 不应全厂写死，应随加工时长、到达率与 Q-time 剩余余量动态缩放。
4. **批优先级聚合（Batch Priority Aggregation）**：一炉里混着不同优先级的 Lot 时，不能简单取平均。常用写法：`batch_urgency = max(lot_urgency)`（保证最急 Lot 不被拖死）+ `load_factor_bonus`（奖励高装载）。
5. **批内出片时间差与拆合批**：批式设备同进同出，若批内某 Lot 的下一站下游拥堵，整批出片会同时制造多个 Q-time 倒计时起点。
6. **下游波峰控制（Downstream Burst Control）**：避免多台炉管/清洗槽在同一 15 分钟窗口内集中出片，把下游量测或光刻入口瞬间打穿。

## 3. 通用组批判断骨架（跨区版 SRB）

```text
当批式主资源即将可用：
  1. P0 过滤：剔除 Hold、污染不兼容、辅助资源（Boat/Bath）不可用的候选 Lot
  2. 按兼容族（batch_family）分组生成候选批
  3. 检查批内是否存在 P1（Q-time 红区）或 P2（Super Hot）批：
     - 若存在且继续等待会导致红区超窗 → 允许低装载立即开批
  4. 若装载率 < min_batch_size 且允许等待：
     - 扫描未来 Δt 内同族到达预测（含上游在制 + AMHS ETA）
     - 若预期能凑足且不触发任何 Lot 进入红区 → 执行 hold_idle（故意空等）
  5. 若多个兼容族均可开批，按综合得分排序：
     batch_score = urgency_score + load_gain + downstream_readiness
                 - switch_loss（温区/药液切换） - burst_penalty（下游波峰惩罚）
  6. 同步锁定辅助资源（Boat / Quartzware / Bath）并预通知下游接收
```

## 4. 组批与 Q-time 联合约束

组批与 Q-time 是天敌：等满批会吃掉进站前的 Q-time，满批出炉又会同时引爆出站后的 Q-time。工程上必须双端联控：

- **进站端**：等待上限 `Δt_max ≤ min(批内各 Lot 剩余 Q-time − 安全缓冲)`；
- **出站端**：在开批前预检预计完工时刻 `t_out` 下游的可用产能，若下游不可接，宁可拆小批或错峰开炉，也不要把一整炉送进死胡同。

## 5. 验收指标

| 指标 | 说明 |
|---|---|
| **Average Load Factor** | 平均装载率（不可单独做主指标，否则诱发无限等料） |
| **Half-Batch / Forced-Fire Ratio** | 因救火被迫低装载开批的比例 |
| **Batch Wait-induced Q-time Breach** | 因组批等待导致的进站前超窗率 |
| **Downstream Burst Index** | 同窗口集中出片导致下游队列突增的频次与峰值 |

---

相关：[Diffusion 组炉与 SRB](../diffusion/01-组炉与SRB.md) · [Clean Bath 寿命与批式合流](../clean/01-bath寿命与合流.md) · [经典派工规则与故意空等](dispatch-rules.md)
