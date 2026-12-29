---
title: APC/R2R、采样与派工边界
---

# APC / R2R、采样与派工边界

<div class="keyline" markdown>

**工艺控制（APC/R2R）和量测采样不是挂在派工外面的旁路系统。** 当下一批能不能上机取决于上一批的量测结果时，量测的排队时间就成了生产机的隐形停机时间。

</div>

## 1. 哪些区存在 R2R 与派工强耦合

| 区域 | 典型反馈量 | R2R 对派工的直接约束 |
|---|---|---|
| **CMP** | 膜厚、去除率（RR）、平坦度 | Pad 连续退化 + 上批厚度决定下批研磨时间；反馈超时则阻塞下一批 |
| **Litho** | 套刻（Overlay）、关键尺寸（CD） | APC 按机台/层别/上下文计算剂量与套刻补偿；采样断档导致漂移放大 |
| **Etch** | 刻蚀深度、CD、刻蚀速率 | Chamber 老化与 PM 后漂移需靠反馈修正；跨腔体不能共用过旧参数 |
| **TF** | 膜厚、均匀性、应力 | 靶材消耗与腔体沉积速率漂移需要周期性量测校准 |

## 2. R2R Block 的触发、持续与解除

当反馈链断裂时，APC/R2R 会向 MES/RTD 发出阻断信号（R2R Block / Context Inhibit）：

| 环节 | 工程规则 | 常见失误 |
|---|---|---|
| **触发条件** | ① 超过最大连续未量测批数（Max Skip Count）；② 反馈数据超过有效期（Feedback Freshness Timeout）；③ 上批量测值超出 SPC/APC 控制限；④ 机台刚完成 PM / 换 Pad / 换靶材 | 只按时间判断，漏掉“PM 后旧上下文作废” |
| **`blocked_waiting_metrology`** | 触发 `BLOCK_FOR_R2R` 决策动作，对应 `tool / chamber + recipe_context` 进入 P0 不可派状态，仅允许指定 Monitor / Send-ahead 批进入 | 全机台一刀切锁死，把不共享上下文的层也一起堵住 |
| **解除机制** | 量测完成 → 数据写入 APC/YMS → 参数校验通过 → 自动解除 Block 并触发 RTD 重算队列 | 依赖人工看邮件手动解锁，白白增加 15~30 分钟空转 |

## 3. 量测反馈延迟对下一批派工的约束

```text
生产机出片（t0） → AMHS 搬至量测机（t1） → 量测排队与加工（t2） → 数据回传 APC（t3） → 下一批可上机（t4）
```

总反馈延迟 `L_fb = t3 − t0`。若 `L_fb` 大于生产机消耗当前在制品的时间，生产机就会出现**等数据空转（Data-Wait Idle）**。

RTD 的应对手段有三条：

1. **Send-ahead / 采样批在量测站提权**：只要某批承载着解除瓶颈机台 R2R Block 或刷新关键上下文的任务，其在 Metrology 区的优先级应从常规 P3 提到 P2（甚至接近 P1）。
2. **量测机双身份调度**：区分“纯良率监控采样（可容忍一定排队）”与“闭环控制采样（直接影响下游参数新鲜度）”，不能混按 FIFO 排。
3. **长短 Recipe 隔离**：避免 90 分钟级的全片缺陷扫描把 3 分钟级的 R2R 膜厚/套刻反馈批堵在队尾。

## 4. 采样规则与 Q-time / CT 的联动影响

采样本身会引入额外的搬送、排队与量测耗时：

- **Q-time 影响**：若采样点落在 Q-time 走廊内部，采样批的有效走廊余量必须扣减 `量测排队 + 量测加工 + 往返搬送` 耗时；必要时在走廊临近红区时按工艺授权动态降采样（Dynamic Sampling Skip），严禁盲目跳过导致质量失控。
- **动态采样（Dynamic Sampling）边界**：机台稳定期降低采样率释放量测产能；刚复机、换耗材或 SPC 预警期自动加密采样率。RTD 必须实时感知采样率变化，防止量测站突发拥堵。

## 5. 字段与验证指标

| 字段 / 指标 | 说明 |
|---|---|
| `r2r_context_id` / `feedback_freshness` | 参数上下文标识与最近一次有效反馈的距今时间 |
| `r2r_block_state` | `open / warning / blocked_waiting_metrology` |
| `metrology_purpose` | `r2r_feedback / post_pm_monitor / pilot / routine_spc / defect_scan` |
| **Feedback Turnaround Time（FTT）** | 生产机出片到 APC 参数更新完成的耗时分布（P50/P95） |
| **Data-Wait Idle Time** | 生产机因等待量测反馈/解除 R2R Block 产生的空转时长 |
| **Sampling-induced Q-time Breach** | 因量测排队导致的走廊超窗占比 |

---

相关：[CMP 研磨区](../cmp/index.md) · [Metrology 量测区](../metrology/index.md) · [例外、Hold 与处置闭环](exception-and-hold.md)
