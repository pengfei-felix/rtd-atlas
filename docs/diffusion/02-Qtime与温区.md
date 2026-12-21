---
title: Q-time 联动与温区阶梯 Campaign
description: Diffusion 区 Pre-Clean 自然氧化层 Q-time 动力学、Wet-Diff 联动门控（DBCTC / NACH+ / NARCH）、非对称温度换型与四层温区阶梯排序策略。
---

# Diffusion Q-time 联动与温区阶梯 Campaign

<div class="keyline" markdown>

**Diffusion 最容易犯的错，是把“温区连续”和“炉前满批”做到报表漂亮，却把 Pre-Clean Q-time 推进红区。** 温区 Campaign 是产能工具，不是绝对目标；而 Q-time 管控的真正战场不在炉管门前，而在**上游湿法清洗槽（Wet Bench）的进站闸门**。

</div>

## 1 自然氧化前窗与 Wet-Diff 跨区联动排程

### 1.1 物理根源：为什么清洗后一分钟都等不起？
关键栅氧与 Poly-Si 沉积前，晶圆须经 Wet Bench（RCA + 稀 HF）彻底剥离氧化层。Morita & Ohmi 与 Balazs 的表面科学实测表明：HF 氢钝化后的裸硅表面在含氧超纯水冲洗 **10 分钟**内即可再生约 **1.3 Å**（约半个单原子层）自然氧化层，2 min 冲洗至 60 min 浸泡可增厚至 **2.6–3.3 Å**；暴露于常规洁净室湿空气 15 h 可达 **5.1 Å**（干燥空气仅 0.2 Å）。仅超纯水溶氧差异（6 ppm vs 50 ppb）即可导致后续 Poly-Si 工艺失效。因此，行业对 `Pre-Clean Track-Out → Furnace Boat-In` 强制设定 **2–4 小时** Q-time（超敏感界面可紧缩至 15–60 分钟）。

| Q-time 走廊 | 计时起止点 | 物理风险 | 核心控制铁律 |
| :--- | :--- | :--- | :--- |
| **进炉前窗（Pre-Furnace）** | Wet Bench Track-Out → Furnace Boat-In | 自然氧化层再生与表面有机污染，致栅氧失效或接触电阻异常 | **清洗前可以等，清洗后少等**：在进洗前做门控与虚拟合批，严禁推货 |
| **多道串联窗（Multi-Stage）** | Wet → Diff 1 → Diff 2（或 RTP） | 单段都合规，串联后第二站排队超总窗 | 联评两站下游产能，第二站将超时则反向拦截第一站进洗 |
| **出炉后窗（Post-Furnace）** | Furnace Unload → 下游 Clean / Metrology / Litho | 表面吸潮/颗粒沉积与下游堵塞 | 开炉前预约下游产能并错峰出炉 |

### 1.2 破解“Q-time vs 合批”死结的三大联动解法

炉管每多等 1 分钟凑满批，都在直接消耗已洗完批次的 Q-time 余额。打破区域壁垒必须实施**拉动式联动排程（Pull-Based Linked Scheduling）**：

1. **上游闸门控制（Upstream Gating / WIP Cap，如 DBCTC 模型）**
   - 彻底废除“Wet Bench 空着就推货进洗”的推动式逻辑；
   - 在 Wet 进站前实时核验目标炉管群受控 WIP 是否低于安全上限 $S_i$（如炉前 Preformed Batch < 2），且预测炉管在 Q-time 窗口内必然可承接，才放行进洗；否则让批次停留在**尚未启动 Q-time 倒计时的未洗状态**排队。
2. **虚拟合批与上游重排（Virtual Batching & Linked Scheduling，如 NACH+ / NARCH）**
   - 将合批决策前移至 Wet Bench 上游：RTD 先把 4–6 个同配方 Lot 编组为**预备虚拟批次（Preliminary Batch）**并预约下游炉管完工窗；
   - 利用 Wet Bench 多槽流水线节拍（每间隔最慢单槽周期连续投批）与炉管“整炉完工方能进下一炉”的节拍差，倒推各 Lot 进洗时刻，使其恰好在炉管出舟前 **Just-In-Time（准时）**洗完送入内部缓存架；
   - 仿真对比表明：引入上游重排的 **NARCH** 算法可在传统 NACH 基础上平均再降 **10%** 排队时间（5 产品混合、0.5 负载下改善幅度达 **23%**），部分湿法-炉管联合分配研究亦报告平均等待缩短近 **40%**。
3. **CQT 最高抢占与硬件延寿**
   - 当炉管突发宕机导致已洗完批次逼近超时红线（Critical Queue Time, CQT），RTD 按剩余时间倒数计算紧急度指数 $I_x$，赋予其**高于普通交期乃至常规 Hot Lot 的最高抢占权**，自动打破 MBS 开局部批或跨管重路由；
   - 硬件侧结合**充氮 FOUP（$\text{N}_2$ Purge）**与低氧氮气装载腔（$\text{O}_2 < 10\text{ ppm}$），从物理上延缓自然氧化为调度赢得缓冲。

---

## 2 非对称温度换型与四层温区阶梯排序

当一支通用炉管承接多温区配方时，炉体保温层的巨大热惯性与防硅片滑移位错约束会带来极其显著的**非对称序列相关换型时间（Asymmetric SDST）**：

| 换型方向 | 典型温差示例 | 物理限制因素 | 典型换型稳定耗时 |
| :--- | :--- | :--- | :--- |
| **低温 → 高温（Ramp-Up）** | 650 °C → 1,000 °C | 电阻丝加热功率 + 整舟热电偶稳态收敛 | 传统 PID 约 **92 分钟**；引入模型温控（MBTC）可压至 **~47 分钟** |
| **高温 → 低温（Ramp-Down）** | 1,000 °C → 650 °C | 受硅片防滑移与石英件热冲击约束，即便开强冷风门（RCU Damper）仍受限于 **1–3 °C/min** | **约 2–3 小时以上**（350 °C ÷ 3 °C/min ≈ 117 min；÷ 2 °C/min = 175 min，尚未计稳态收敛） |

### 四层递进温区排序策略（Temperature Sequencing）

1. **宏观：机台-温区预绑定（Tool-Temperature Dedication）**
   - 在产能充足的量产线按化学体系与基准温区做静态/半静态划分（如 Poly 管锁 620 °C、SiN 管锁 780 °C、氧化管分高/中温池），从源头消灭跨温区切换。
2. **中观：同温连跑与最近温区匹配（Same-Temp Campaigning）**
   - 在实时派工打分中为“与炉管当前待机温区一致”的批次赋予高权重；必须换型时优先路由至温差最小（Setup Time 最短）的可用炉管。
3. **微观：锯齿状温度阶梯排序（Temperature Ladder / Sawtooth Sequencing）**
   - 对必须混跑多温区的通用氧化/退火炉，后台排程引擎在滚动时域内执行**单调阶梯攀升**：按 `650 °C → 800 °C → 950 °C → 1,050 °C` 逐级向上跑完高温队列，再执行一次集中降温回落；严防 `650 → 1,050 → 700 → 1,000 °C` 式的“乒乓震荡”（每少一次往返即直接挽回 2–3 小时有效炉时）。
4. **软硬协同：MBTC 控温升级同步刷新 Setup Matrix**
   - 设备侧部署模型温控（MBTC）或加热-冷却联合时间最优控制压缩爬坡耗时后，必须同步更新 RTD 中的非对称 `Setup Matrix`，避免算法沿用过时的保守换型估算而错失派工窗口。

---

## 3 黄区预警与 Campaign 打断骨架

红区才救火通常只剩“半炉开”或“强行打断”两种高损选择。**黄色预警阶段**才是成本最低的干预窗口（可提前锁炉管、锁 Boat、调慢上游 Wet 节奏、预约下游并优雅收尾当前 Campaign）：

```text
if lot.qtime_state == CQT_RED:
    # 最高抢占：打破 MBS 与温区 Campaign，立即抢占最早可用兼容炉管（严守双舟已装片边界）
    preempt_and_fire_with_piggybacking()
elif lot.qtime_state == YELLOW:
    # 黄区预锁：锁炉管与 Boat、评估继续当前 Campaign 是否会令黄区批跌入红区
    reserve_tube_and_boat()
    if projected_wait_under_campaign > lot.qtime_safe_margin:
        break_campaign_gracefully()
else:
    # 绿区常规：优先同温连跑与锯齿温度阶梯，结合动态 MBS + NACH 优化装载率
    optimize_load_factor_and_temperature_ladder()
```

### 典型冲突判定与验收口径

| 冲突场景 | 工程裁决原则 | 联动验收指标（不可只看单一指标） |
| :--- | :--- | :--- |
| **满炉 vs Q-time** | 凑批等待将把批次推入红区时，无条件牺牲装载率 | Q-time 违约率趋零 + `half_batch_ratio` 受控 |
| **温区连续 vs Hot Lot** | Super Hot 做全局影响面评估，优先分流温差最小管或小批量炉 | 温区切换次数 + 普通批平均 CT 波动 |
| **Campaign 过长 vs 冷门配方** | 设置最大 Campaign 连跑炉数/时长与 MWT 防饿死上限 | 尾延迟（P95 CT）+ 冷门族最大等待时长 |

---

相关：[组炉与 SRB / Look-Ahead 算法](01-组炉与SRB.md) · [Boat 槽位映射与出炉波峰](03-Boat与出炉波峰.md) · [指标冲突链](../topics/metric-conflict.md)
