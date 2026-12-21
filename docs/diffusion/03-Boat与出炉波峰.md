---
title: Boat 槽位映射、双舟锁批与出炉波峰
description: 立式炉管 100–150+ 槽位映射（端头挡片/补空挡片/三点控片）、SEMI GEM300 预备料、双舟提前锁批约束、LPCVD 清管错峰与下游出炉削峰。
---

# Boat 槽位映射、双舟锁批与出炉波峰

<div class="keyline" markdown>

**炉管空不等于可开炉，出炉完成不等于风险结束。** 在 300 mm 立式炉管中，石英舟/碳化硅舟与 100–150+ 个物理槽位的挡控片编排是开炉前的刚性物理门槛；双舟交替带来“提前锁批”边界；而单炉 4–6 FOUP 集中倾倒的出炉波峰，则是开炉数小时后才爆发的下游拥堵炸弹。

</div>

## 1 槽位映射（Slot Mapping）与四类晶圆编排

与单片设备止步于 `Lot → Chamber` 不同，立式炉管派工必须精确到**每一片晶圆在石英舟轴向的物理槽位坐标**。在热壁氧化与 LPCVD 反应管中，任何中段空槽都会导致局部反应表面积骤减与气相流阻畸变，而舟顶/舟底则暴露于热辐射边界（实证显示 900 °C 扩散端头仅放 1 片挡片时，整舟片间方块电阻均匀性即从良态恶化至 **13%**）。

因此，每一炉 Boat Map 都由四类晶圆精密拼装而成：

| 晶圆类别 | 槽位布局位置 | 物理作用 | RTD / MES 管控要点 |
| :--- | :--- | :--- | :--- |
| **端头挡片（End / Side Dummy）** | 舟顶与舟底边缘保护槽位（与隔热挡板配合） | 吸收炉口热散失与气相入口边界效应 | 常驻保护位，追踪累积膜厚与复用寿命 |
| **补空挡片（Filler / Product Dummy）** | 填补不满批开炉或残盒缺片留下的中段空槽 | 维系 100% 等间距满载的流场与热容均匀性 | 存放在内部缓存架专用 Dummy FOUP；派工前硬校验可用库存与复用次数上限 |
| **随炉控片（Monitor / Control Wafer）** | 精准单插至舟**上、中、下（Top / Center / Bottom）**温区（典型 3 片） | 出炉量测膜厚、方阻、颗粒，三点均值与片间均匀性（±1%–2%）达标方放行整炉 | 须由机械手 **1-by-1** 单片精准插槽；出炉自动分拣直送量测区 |
| **产品晶圆（Production Wafer）** | 舟中段核心恒温区（100–150 片，4–6 FOUP） | 正式量产晶圆 | 机械手以 **5-by-5** 并行高速移载，严格按 E90 单片追踪轨迹 |

### 300 mm GEM300 四步全自动槽位闭环
1. **SEMI E87 入站扫描校验**：FOUP 落位 Load Port，光学/激光扫描全盒 25 槽，拦截缺片、叠片、歪斜或跨槽；
2. **控挡片可用性与寿命前置拦截**：RTD 在下发 E40/E94 前，核验内部缓存架（容量典型 **10–22 FOUP**）或周边 Stocker 具备足量合规 Filler/Monitor 且未超复用/累积膜厚寿命，否则提前触发 AMHS 补料或阻断开炉；
3. **双模式高速装舟**：机械手依据 Boat Map 对连续产品区块与 Filler 区块用 **5 片抓手**高速移载，对控片自动切 **1 片抓手**精准插槽；
4. **SEMI E94 出炉自动分拣归盒**：冷却后产品片退回原 FOUP，Filler 归入挡片盒并递增计数，Monitor 单独归入量测盒直送 Metrology。

---

## 2 Boat 资源建模与双舟“提前锁批”硬边界

Boat / Quartzware 绝非附属品，而是 Batch Feasibility 的一等公民，必须在 RTD 中维护独立实体与防“僵尸锁”机制：

| 字段 | 工程用途 | 关键治理规则 |
| :--- | :--- | :--- |
| `boat_id` / `material` | 唯一标识与材质（Quartz vs 高温抗蠕变 SiC） | 高温推阱/氧化强校验 SiC 舟准入 |
| `contamination_group` | 掺杂族与金属/洁净度隔离标签 | 严禁跨污染族混用 |
| `cum_deposition_thick` | 舟体与反应管累积膜厚（LPCVD 关键） | 余额不足以承接下炉膜厚即锁死并触发清管 |
| `clean_state` | `CLEAN` / `DIRTY` / `IN_CLEAN` / `VERIFYING` | 清洗后未通过空管检漏 + 控片验证不得释放 |
| `lock_owner` / `valid_until` | 预约批次与锁定有效期 | **所有预约必带 `valid_until`**，超时自动释放防僵尸锁 |

### 双舟交替（Dual-Boat）带来的“提前锁批（Advance Batch Commit）”
在单管双舟（TELINDY PLUS 双舟版、Kokusai Zestone）或双管双舟（ASM A412 / SONORA）平台上，A 舟在炉内高温反应时，B 舟在底部低氧氮气腔同步冷却、卸片并装入下一炉晶圆——只要配方耗时 >80 分钟即可完全掩盖装卸与冷却开销。但这强制要求 RTD 改变触发时机：
- **必须提前锁批**：RTD 不能等当前炉出舟 Idle 才做决策，而须在完工前预留完整备料与装舟窗口提前锁定下一炉组合并向内部缓存架调货；
- **严守不可逆装片边界**：一旦机械手开始向 B 舟装片，即进入物理不可逆区间；此时即便突发 Hot Lot 也不应自动触发退舟（De-boat 会带来显著耗时、颗粒与破片风险），而应改由同群下一支最早出炉炉管承接。

---

## 3 LPCVD 累积膜厚清管与错峰（Staggering）

热壁 LPCVD（Poly-Si、$\text{Si}_3\text{N}_4$、TEOS）会在石英管壁与石英舟上同步堆积高应力薄膜（如化学计量比 SiN 残余拉应力高达 **1,000–1,250 MPa**），超限即龟裂剥落致爆粒甚至舟裂。RTD 须深度联动两级清管闭环：
1. **残余膜厚硬卡控与“薄膜收尾”**：每次派工前校验 `remaining_thickness_budget ≥ next_recipe_thickness`；当余额偏小不足以跑厚膜时，优先派入薄膜配方“吃干榨净”再进 **原位干法清管（$\text{ClF}_3$ / $\text{NF}_3$）**，避免过早清管浪费预算；
2. **多炉清管错峰（PM / Clean Staggering）**：若多支同配方 LPCVD 炉管同步撞上清管或离线湿洗拆换（Ex-Situ Tube & Boat Swap）红线，将制造长达半天的产能真空。排程器须主动调控各炉负载，人为错开同类炉管的清管与复机验证（空管检漏 + 挡片润管 + 控片 SPC）窗口。

---

## 4 冷却、出炉波峰与下游削峰协同

单炉完工冷却后一次性向产线倾倒 **4–6 个 FOUP（100–150 片）**。若两支同配方炉管同步开炉，6–10 小时后 **8–12 个 FOUP（200–300 片）**同步涌出，将瞬间击穿下游量测、湿法清洗、光刻缓冲与 AMHS 天车口，制造剧烈的**库存气泡（Inventory Bubbles）**与随后的断料饥饿。

### 开炉前出炉预测与削峰策略
开炉前 RTD 必须前瞻校验四项下游指标：

```text
projected_out_time = start_time + ramp_and_soak_time + cooling_unload_time(wafer_count)
projected_downstream_load(projected_out_time ± horizon)
AMHS_port_and_transfer_capacity(projected_out_time)
min_inter_start_interval_check(same_recipe_group)
```

- **同配方最小开炉间隔（Minimum Time between Same-Recipe Batches）**：对并行同类炉管设定强制错峰开炉间隔，确保出炉波峰在时间轴上均匀错开；
- **可变装卸时长建模**：将 `cooling_unload_time` 按实际片数（如 150 片满载 vs 50 片半载）与跨区 AMHS 调运耗时动态计算，消除固定常数假设带来的节拍漂移；
- **核心监控指标**：`boat_wait_time`（等舟空耗）、`zombie_lock_count`（过期未释放锁）、`downstream_burst_index`（出炉单位时间下游涌入量）、`post_furnace_wait`（出炉等待下游耗时）。

---

相关：[Diffusion 区派工档案](index.md) · [Q-time 与温区 Campaign](02-Qtime与温区.md) · [Diffusion 避坑清单](04-避坑清单.md) · [AMHS/MCS 联动](../topics/amhs-mcs-coupling.md)
