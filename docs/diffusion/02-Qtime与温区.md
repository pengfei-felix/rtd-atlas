---
title: "Q-time 联动与温区阶梯 Campaign"
description: "Diffusion 区 Wet-Diff 拉动式门控（DBCTC）、虚拟预组批（NACH+/NARCH）与串联时间窗预算方程、非对称温区换型矩阵 Schema 及四层锯齿温区阶梯状态机。"
doc_type: "zone_method"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E87", "E94"]
---

# 02 · Diffusion Q-time 联动与温区阶梯 Campaign

<div class="keyline" markdown>

**Diffusion 最典型的局部优化陷阱，是把炉前“温区连续”和“满批率”刷得极高，却把上游刚洗完的裸硅批推入自然氧化 Q-time 红区。** 温区 Campaign 只是省机时的手段而非目的；而炉管 Q-time 的真正胜负手根本不在炉管门前，而在**上游湿法清洗机（Wet Bench）的进站放行闸门**。 <span class="badge badge--done">3.0</span>

</div>

> 物理机理回链：DHF 剥离氧化层后裸硅在含氧水洗与湿空气中的自然氧化再生速率（Morita & Ohmi 1990 实测数据），以及防滑移位错（1–3 °C/min）导致的升降温非对称热惯性，详见 **[00 · Diffusion 工艺基础 §2.2 自然氧化前窗](../basics/diffusion.md#native-oxide)** 与 **[§5.2 多温区非对称热惯性](../basics/diffusion.md#thermal-asymmetry)**，本页直接进入跨区控制模型与状态机。

---

## 1 Wet-Diff 跨区拉动式排程：从“洗完再凑”转向“凑齐准时洗”

### 1.1 三类炉管关联 Q-time 走廊的工程边界

| 走廊拓扑 | 精确计时起止事件（EAP 硬件级） | 失效后果与返工上限 | RTD 核心控制铁律 |
| :--- | :--- | :--- | :--- |
| **单段进炉前窗**<br>`Wet → Diff` | `Wet Dry_Complete` → `Furnace Boat_In / O2_Purge_Done`（典型 **2–4 h**，薄栅 **15–60 min** <span class="ev ev--d">D 厂内标定</span>） | 界面自然氧化致栅氧击穿/$R_c$ 漂移；重洗受累积硅损（Silicon Loss）次数硬封顶 | **未洗可等，洗后零冗等**：把凑批等待 100% 拦在 Wet 进站闸门之外 |
| **多道串联走廊**<br>`Wet → Diff 1 → Diff 2/RTP` | 全链总窗 $Q_{\text{total}}$ 叠加各子段上限 $(Q_1, Q_2)$ | 第一站踩线过关，第二站遇忙必爆且已无硅损返工余量 | 进洗前联合扣减两站预计排队与炉程，第二站不可达则反向锁死进洗 |
| **出炉后敏感窗**<br>`Diff → Clean / Litho / Metro` | `Furnace Boat_Out / Unload` → 下站 `Track_In` | 薄膜吸潮水解、表面胺类污染（AMC）或 4–6 FOUP 堵爆下站 | 开炉前校验 `projected_out_time` 下站容量并强制错峰开炉 |

### 1.2 破解“凑满批 vs 保 Q-time”死结的三大数学机制

炉管每多等 1 分钟凑第 5、第 6 个 FOUP，都在一比一燃烧前 4 个已洗完 FOUP 的 Q-time 生命线。工业级 CIM 依靠三层拉动式机制解耦：

1. **上游受控 WIP 闸门（DBCTC / Dynamic Kanban Gating）** <span class="ev ev--a">A 文献/SEMI</span>
   废除“Wet Bench 有空槽就推货开洗”的局部利用率导向。设目标炉管群针对工艺族 $f$ 在未来窗口 $[t, t + Q_f - T_{\text{wet}} - T_{\text{AMHS}}]$ 内可释放的可用炉次容量为 $K_{\text{avail}}(f)$，当前已进入“正在清洗 + 已洗完待进炉”回路的在制批数为 $\text{WIP}_{\text{corridor}}(f)$，仅当满足下式时才准许新批次跨越 Wet 虚拟门控：

   $$\text{WIP}_{\text{corridor}}(f) + \Delta n_{\text{release}} \le \min\!\Bigl(S_f,\; K_{\text{avail}}(f) \cdot C_f\Bigr)$$

   （现场经典基线配置：当炉前同族已就绪预组批 `Preformed_Batches ≥ 2` 且近期无空闲炉管释放时，自动冻结该族在 Wet 端的派工资格 <span class="ev ev--d">D 厂内标定</span>）。

2. **虚拟预组批与上游重排（NACH+ / NARCH Linked Scheduling）** <span class="ev ev--a">A 文献/SEMI</span>
   Wet Bench 为多槽流水线（每隔最慢单槽周期 ~10–15 min 即可连续吐出 1 批），而立式炉管为整批同进同出（每隔 4–12 h 才接纳 4–6 批）。**NACH+ / NARCH** 将组炉决策前移至清洗前队列：
   - **Step 1（虚拟成批）**：在 Wet 前待洗池中将 4–6 个同 `Batch_ID` 批次绑定为 `Virtual_Batch_ID`，并锚定目标炉管预计空出装舟时刻 $t_{\text{boat\_ready}}$；
   - **Step 2（倒推 JIT 进洗序列）**：考虑 Wet 多槽流水节拍 $\delta_{\text{wet}}$ 与搬运耗时 $T_{\text{AMHS}}$，倒推虚拟批内第 $i$ 个子批（$i=1\dots b$）的准时进洗窗口：
     $$t_{\text{wet\_start}}^{(i)} = t_{\text{boat\_ready}} - T_{\text{AMHS}} - T_{\text{wet\_total}} - (b - i)\cdot \delta_{\text{wet}} - t_{\text{margin}}$$
   - **量化收益**：离散事件仿真实证表明，带上游重排的 **NARCH** 在传统 NACH 基础上平均再降 **10%** 排队时间（5 产品混合、中负载下改善达 **23%**），湿法-炉管联合预约研究亦记录到炉前敏感等待缩减近 **40%** <span class="ev ev--a">A 文献/SEMI</span>。

3. **多道串联走廊预算前瞻校验**
   对 `Wet → Diff 1 → Diff 2` 串联链路，进洗放行前必须同时满足单站窗与累计走廊剩余预算：

   $$\widehat{W}_{\text{Diff1}} \le Q_1 - \epsilon_1, \quad \widehat{W}_{\text{Diff2}}(t + \widehat{W}_{\text{Diff1}} + T_{\text{Diff1}}) \le Q_2 - \epsilon_2, \quad \sum_{s \in \{1,2\}} (\widehat{W}_{\text{Diff},s} + T_{\text{AMHS},s}) \le Q_{\text{total}} - \epsilon_{\text{total}}$$

---

## 2 非对称温区换型 Schema 与四层锯齿阶梯 Campaign

通用氧化/退火炉管混跑多温区配方时，必须显式维护非对称温区切换矩阵（升温受加热功率与热平衡制约，降温受 1–3 °C/min 防滑移红线硬锁）：

### 2.1 温区换型与温区约束数据契约（`diff_temp_transition_matrix`）

| 字段名 | 类型 | 示例值 | 调度用途与治理规则 |
| :--- | :--- | :--- | :--- |
| `tube_model` / `control_mode` | `string` / `enum` | `TELINDY_PLUS` / `MBTC` | 区分传统 PID（升温 ~92 min）与 MBTC 模型温控（升温 ~47 min） <span class="ev ev--a">A 文献/SEMI</span> |
| `from_standby_c` / `to_standby_c` | `int` / `int` | `1000` → `650` | 切换前待机/出舟基准温区与目标配方进舟基准温区（°C） |
| `transition_sec` | `int` | `9600`（~160 min） | 实测含热电偶稳态收敛的净空管调温秒数（$s_{A\to B} \neq s_{B\to A}$） |
| `rcu_damper_allowed` | `bool` | `true` | 是否允许开启快速冷却风门（受石英件热震寿命与工艺洁净度约束） |
| `max_campaign_runs` | `int` | `6` | 单温区连续 Campaign 最大开炉数上限（防异温区冷门配方无限饥饿） |
| `requires_temp_stab_dummy` | `bool` | `false` | 大跨度跨温区切换后是否强制要求先跑热稳定空程或控片验证 |

### 2.2 四层递进温区治理（Temperature Sequencing）
1. **静态/半静态温区专管化（Dedication）**：大宗配方按化学气氛与核心温区固定绑管（如 Poly 锁 620 °C、SiN 锁 780 °C、场氧锁高温池），物理消灭空管升降温；
2. **最近温区路由（Minimum-$\Delta T$ Routing）**：多支通用管可用时，P3 打分对 $|\Delta T| = 0$ 同温续跑赋最高奖分，必须跨温时优先选正向小步升温管而非反向大幅降温管；
3. **锯齿状温度阶梯（Sawtooth Temperature Ladder）**：RTS 班次滚动排程将通用管待跑队列编排为 **`650 °C → 800 °C → 950 °C → 1,050 °C` 单调阶梯攀升**，集中清空高温 WIP 后利用夜间或 PM/清管窗口执行**单次集中降温回落**，彻底消灭 `650 ↔ 1,050 °C` 乒乓震荡（每消除一次往返即净省 **2–3 小时** 炉时）；
4. **控温固件升级闭环**：设备工程启用 MBTC 或新型低热容加热器后，必须重采 EAP 历史调温分位数刷新 `transition_sec`，避免排程器沿用旧保守参数错失插单窗口。

---

## 3 Q-time 黄区预警与优雅打断 Campaign 状态机

等到 Q-time 跌入红区（P1）才强切温区，往往面临“空管降温就要 2.5 小时、降完温晶圆早已超窗报废”的物理死局！因此**黄区预警（Yellow Margin）才是唯一来得及提前调温锁管的黄金干预点**：

```text
function arbitrate_qtime_vs_temp_campaign(tube_pool, corridor_lots):
    for lot in sort_by_remaining_qtime(corridor_lots):
        if lot.qtime_state == CQT_RED:
            # [P1 救窗抢占] 寻找满足 (tube.ready_in + temp_switch_sec < lot.qtime_rem_sec) 的最快兼容管
            target = find_earliest_feasible_tube(tube_pool, lot, respect_dual_boat_lock=True)
            if target != null:
                commit_immediate_batch_with_piggybacking(target, lot)
            else:
                trigger_exception_hold_and_reclean_routing(lot) # 物理已不可达，及早止损防进炉报废

        elif lot.qtime_state == QTIME_YELLOW:
            # [P1/P3 协同预锁] 核算若维持当前温区 Campaign 续跑下一炉，该黄区批是否会跌穿红线
            cand = select_min_temp_loss_tube(tube_pool, lot)
            if cand.finish_after_one_more_campaign_run + cand.temp_switch_to(lot) > lot.qtime_safe_budget:
                break_campaign_gracefully(cand, reserve_for=lot.virtual_batch_id, valid_until=now + TTL)
                pre_stage_boat_and_npw_to_internal_stocker(cand, lot.batch_id)
```

### 冲突裁决与联合验收准则

| 冲突对 | 工业级裁决准则 | 必须成对绑定的验收指标 |
| :--- | :--- | :--- |
| **满批率 vs Q-time 红黄区** | 凑批等待将把任何已洗完批次推入红区时，无条件牺牲满批率提前开炉 | `qtime_violation_rate`（趋 0%）+ `half_batch_reason_distribution` |
| **温区连跑 vs 冷门异温批** | 触达 `max_campaign_runs` 或异温批触达 `MWT` 时，按锯齿阶梯切入下一温区 | `temp_setup_loss_hours` + 冷门配方 `P95_wait_time` |
| **炉管局部利用率 vs 清洗推货** | 宁可让 Wet Bench 暂空待命，绝不允许突破 DBCTC 上限 $S_f$ 盲目洗出堆炉前 | 全走廊总周期 `Wet-to-Diff Total CT` + 重洗返工率 `reclean_rate` |

---

相关：[Diffusion 区派工档案](index.md) · [01 · 组炉与 SRB / Look-Ahead 算法](01-组炉与SRB.md) · [03 · Boat 槽位映射与出炉波峰](03-Boat与出炉波峰.md) · [Q-time 走廊](../topics/qtime-corridor.md) · [指标体系](../method/metrics.md)
