---
title: "Boat 槽位映射、双舟锁批与出炉波峰"
description: "300mm 立式炉管 117 槽 Boat Map 剖面图谱、tube_state/batch_recipe_family/dual_boat_commit_state 与累积膜厚预算 Schema、Batch ALD 与高压退火（HPA）调度差异及出炉削峰模型。"
doc_type: "zone_method"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E40", "E87", "E90", "E94"]
---

# 03 · Boat 槽位映射、双舟锁批与出炉波峰

<div class="keyline" markdown>

**炉管空不等于可开炉，出舟完成更不等于调度风险结束。** 在 300 mm 立式炉管中，115–170 个轴向物理槽位的四类晶圆精密拼装与累积膜厚预算是开炉前的刚性 P0 门槛；双舟交替带来提前 60–80 分钟的不可逆锁批边界；而单炉 4–6 FOUP 集中出炉则是数小时后才引爆的下游拥堵炸弹。 <span class="badge badge--done">3.0</span>

</div>

> 硬件机理回链：石英/SiC 舟材质抗蠕变边界、端头单挡片致片间均匀性恶化至 13% 的实验警示、10–22 FOUP 内部缓存架及高应力 $\text{Si}_3\text{N}_4$（1,000–1,250 MPa）膜剥落物理根源，详见 **[00 · Diffusion 工艺基础 §5 关键硬件子系统](../basics/diffusion.md#hardware)**。本页聚焦 **Slot Mapping 图谱、RTD 核心数据契约 Schema、新型 Batch ALD / HPA 差异与下游削峰算法**。

---

## 1 117 槽立式舟 Boat Map 轴向编排与 GEM300 闭环

立式炉管派工不能止步于 `Lot Set → Tube`，必须由 EAP/MES 依据 Layout Recipe 生成精确到单槽坐标的 **Boat Map**，驱动 `1+4` 机械手在 **5-by-5 高速批量移载**与 **1-by-1 控片精准单插**之间无缝切换：

<figure class="atlas-figure">
<svg viewBox="0 0 760 275" role="img" aria-label="300mm立式炉管117槽石英舟Boat Map轴向槽位剖面与GEM300双模式移载示意图">
  <defs>
    <style>
      .b-title { font: 600 13px var(--font-sans); fill: var(--fg); }
      .b-sub { font: 400 10.5px var(--font-sans); fill: var(--fg-muted); }
      .b-lbl { font: 600 11px var(--font-sans); fill: var(--fg); }
      .b-mono { font: 600 10px var(--font-mono); fill: var(--fg-secondary); }
      .b-small { font: 400 10px var(--font-sans); fill: var(--fg-secondary); }
    </style>
  </defs>
  <text x="16" y="21" class="b-title">300 mm 立式炉管典型 117 槽石英舟（额定 100 片产品）轴向 Boat Map 剖面与装舟模式</text>
  <text x="16" y="37" class="b-sub">示例：3 个满盒产品 Lot（75 片）不满批开炉 ⇒ 25 槽中段空位必须由内部缓存架 Filler Dummy 100% 补齐流场与热容</text>

  <!-- Horizontal Boat Layout representing Vertical Axis Top (Slot 117) -> Bottom (Slot 1) for wide readability -->
  <rect x="24" y="64" width="712" height="84" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5" />
  <text x="34" y="57" class="b-mono">▲ 舟顶 Top (Slot 117 · 炉顶辐射区)</text>
  <text x="728" y="57" text-anchor="end" class="b-mono">▼ 舟底 Bottom (Slot 001 · 炉口保温筒端)</text>

  <!-- Top End Dummy: Slots 111-117 (7 slots) -->
  <rect x="34" y="74" width="54" height="64" rx="4" fill="var(--fg-muted)" fill-opacity="0.25" stroke="var(--fg-muted)" stroke-width="1.3" />
  <text x="61" y="102" text-anchor="middle" class="b-lbl">End</text>
  <text x="61" y="116" text-anchor="middle" class="b-mono">111-117</text>

  <!-- Top Monitor: Slot 110 -->
  <rect x="92" y="70" width="22" height="72" rx="3" fill="var(--danger)" fill-opacity="0.25" stroke="var(--danger)" stroke-width="1.5" />
  <text x="103" y="109" text-anchor="middle" class="b-mono" fill="var(--danger)">M_T</text>

  <!-- Prod FOUP 1: Slots 85-109 (25 wafers) -->
  <rect x="118" y="74" width="132" height="64" rx="4" fill="var(--primary)" fill-opacity="0.20" stroke="var(--primary)" stroke-width="1.5" />
  <text x="184" y="101" text-anchor="middle" class="b-lbl" fill="var(--primary)">Prod Lot #1 (25片)</text>
  <text x="184" y="117" text-anchor="middle" class="b-mono">Slots 085–109 · 5×5移载</text>

  <!-- Prod FOUP 2: Slots 60-84 (25 wafers) -->
  <rect x="254" y="74" width="132" height="64" rx="4" fill="var(--primary)" fill-opacity="0.20" stroke="var(--primary)" stroke-width="1.5" />
  <text x="320" y="101" text-anchor="middle" class="b-lbl" fill="var(--primary)">Prod Lot #2 (25片)</text>
  <text x="320" y="117" text-anchor="middle" class="b-mono">Slots 060–084 · 5×5移载</text>

  <!-- Center Monitor: Slot 59 -->
  <rect x="390" y="70" width="22" height="72" rx="3" fill="var(--danger)" fill-opacity="0.25" stroke="var(--danger)" stroke-width="1.5" />
  <text x="401" y="109" text-anchor="middle" class="b-mono" fill="var(--danger)">M_C</text>

  <!-- Prod FOUP 3: Slots 34-58 (25 wafers) -->
  <rect x="416" y="74" width="132" height="64" rx="4" fill="var(--primary)" fill-opacity="0.20" stroke="var(--primary)" stroke-width="1.5" />
  <text x="482" y="101" text-anchor="middle" class="b-lbl" fill="var(--primary)">Prod Lot #3 (25片)</text>
  <text x="482" y="117" text-anchor="middle" class="b-mono">Slots 034–058 · 5×5移载</text>

  <!-- Filler Dummy Block: Slots 9-33 (25 wafers filling missing 4th FOUP) -->
  <rect x="552" y="74" width="102" height="64" rx="4" fill="var(--accent)" fill-opacity="0.22" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="4,2" />
  <text x="603" y="101" text-anchor="middle" class="b-lbl" fill="var(--accent)">Filler 补空 (25片)</text>
  <text x="603" y="117" text-anchor="middle" class="b-mono">Slots 009–033</text>

  <!-- Bottom Monitor: Slot 8 -->
  <rect x="658" y="70" width="22" height="72" rx="3" fill="var(--danger)" fill-opacity="0.25" stroke="var(--danger)" stroke-width="1.5" />
  <text x="669" y="109" text-anchor="middle" class="b-mono" fill="var(--danger)">M_B</text>

  <!-- Bottom End Dummy: Slots 1-7 (7 slots) -->
  <rect x="684" y="74" width="44" height="64" rx="4" fill="var(--fg-muted)" fill-opacity="0.25" stroke="var(--fg-muted)" stroke-width="1.3" />
  <text x="706" y="102" text-anchor="middle" class="b-lbl">End</text>
  <text x="706" y="116" text-anchor="middle" class="b-mono">01-07</text>

  <!-- Bottom Legend & GEM300 Callouts -->
  <rect x="24" y="164" width="226" height="92" rx="6" fill="var(--bg-subtle)" stroke="var(--border)" stroke-width="1" />
  <text x="36" y="183" class="b-lbl">① 端头与补空挡片 (End &amp; Filler)</text>
  <text x="36" y="200" class="b-small">• End (14槽)：常驻吸收炉顶/炉口热边界散失</text>
  <text x="36" y="216" class="b-small">• Filler：取自缓存架 Dummy FOUP 填平空缺</text>
  <text x="36" y="232" class="b-small">• P0 校验累积膜厚与最大复用次数上限</text>

  <rect x="266" y="164" width="228" height="92" rx="6" fill="var(--bg-subtle)" stroke="var(--danger)" stroke-width="1" />
  <text x="278" y="183" class="b-lbl" fill="var(--danger)">② 三温区控片 (M_T / M_C / M_B)</text>
  <text x="278" y="200" class="b-small">• Slot 110 / 059 / 008 监控上中下轴向温区</text>
  <text x="278" y="216" class="b-small">• 机械手切 1-by-1 单抓手精准插拔</text>
  <text x="278" y="232" class="b-small">• 出炉 SEMI E94 自动分拣直推 Metrology</text>

  <rect x="510" y="164" width="226" height="92" rx="6" fill="var(--primary-soft)" stroke="var(--primary-border)" stroke-width="1" />
  <text x="522" y="183" class="b-lbl" fill="var(--primary)">③ GEM300 账实闭环 (E87/E40/E90/E94)</text>
  <text x="522" y="200" class="b-small">• E87 扫槽拦截叠片/斜片；E90 追踪单片槽号</text>
  <text x="522" y="216" class="b-small">• 连续区块 5-by-5 移载，残盒零头切 1-by-1</text>
  <text x="522" y="232" class="b-small">• 控片 SPC 未放行前整炉产品批自动挂 Hold</text>
</svg>
<figcaption>图 1 · 117 槽立式石英舟（TELINDY PLUS 典型 100 片级配置）轴向槽位映射图谱：任何中段空缺都会破坏反应气流阻与辐射对称性，因此 Filler 库存不足与炉管宕机同等构成 P0 不可开炉硬阻断。</figcaption>
</figure>

---

## 2 核心数据契约 Schema（Tube / Recipe Family / Dual-Boat / 膜厚预算）

为消灭“炉管账面 Idle 实则缺舟/超膜厚/双舟已锁死”的现场失真，RTD 内存模型必须维护以下三张强类型状态表（与 [约束模型](../method/constraints.md) 对齐）：

### 2.1 炉管与石英管累积膜厚预算表（`diff_tube_state`）

| 字段名 | 类型 | 来源 | 工程语义与 P0–P3 校验逻辑 |
| :--- | :--- | :--- | :--- |
| `tube_id` / `platform_type` | `string` / `enum` | MES | 唯一炉管号；`VERTICAL_LARGE / MINI_BATCH / BATCH_ALD / HPA / RTP` |
| `e10_state` / `tube_substate` | `enum` / `enum` | EAP | SEMI E10 六态 + 炉管细分子态：`IDLE_AT_STANDBY / RAMPING / SOAK / COOLING / IN_SITU_CLEAN / SEASONING / VERIFYING` |
| `current_standby_temp_c` | `int` | EAP | 当前炉膛热电偶稳态待机温区（°C），用于查表计算非对称调温耗时 |
| `zone_inhibit_mask` | `bitmask` | MES/PIE | 被禁用的温区或侧向进气组掩码（P0 硬过滤不兼容配方） |
| `cum_dep_thickness_nm` | `float` | EAP/APC | 自上次清管以来反应管/舟体累计沉积膜厚（nm），出炉按实跑配方逐炉累加 |
| `max_dep_budget_nm` | `float` | PIE 签核 | 工艺允许最大累积膜厚硬红线（如高应力 SiN 依厂规标定微米级上限 <span class="ev ev--d">D 厂内标定</span>） |
| `rem_dep_budget_nm` | `float` | 派生字段 | `max_dep_budget_nm - cum_dep_thickness_nm`；**P0 硬校验** `rem_dep_budget_nm ≥ recipe.dep_nm` |
| `internal_stocker_free_ports` | `int` | EAP | 机台内置旋转缓存架（10–22 口）当前空闲可接纳 OHT 预备料端口数 |
| `filler_avail_cnt` / `mon_avail_cnt` | `int` / `int` | EAP/MES | 缓存架内合格未超寿命的 Filler 挡片与 Monitor 控片实时可用片数 |

### 2.2 组炉配方族与槽位需求表（`batch_recipe_family`）

| 字段名 | 类型 | 工程语义与调度用途 |
| :--- | :--- | :--- |
| `batch_id` | `string` | 经 PIE 签核的唯一可同炉组批族键（热预算曲线 $T(t)$、气氛、压力与转速 100% 等效） |
| `process_category` | `enum` | `DRY_OX / WET_OX / ANNEAL / LPCVD_SIN / LPCVD_POLY / BATCH_ALD / HPA` |
| `entry_temp_c` / `soak_temp_c` | `int` / `int` | 进舟基准温度与恒温反应温度（驱动锯齿温区阶梯排序） |
| `nominal_cycle_sec` | `int` | 进舟至出舟炉管本体占用时长（不含随片数线性变化的机械装卸片时长） |
| `dep_thickness_nm` | `float` | 单炉次消耗的石英管累积膜厚预算（纯氧化/退火为 `0` 或按石英蚀刻折算系数计） |
| `req_boat_material` / `contam_group` | `enum` / `string` | 强制舟材质（`QUARTZ` vs 高温抗蠕变 `SIC`）与金属/掺杂污染隔离标签 |
| `min_end_dummy` / `req_mon_slots[]` | `int` / `array<int>` | 端头常驻挡片数与强制控片槽位数组（如 `[8, 59, 110]`） |

### 2.3 双舟交替提前锁批状态机（`dual_boat_commit_state`）

在单管双舟（TELINDY PLUS 双舟、KE Zestone）或双管双舟（ASM A412）机台上，A 舟在炉内执行 4–12 h 工艺的同时，B 舟在底部充氮冷却腔（$\text{O}_2 < 10\text{–}100\text{ ppm}$）并行执行“冷却 → 卸片 → 下一炉预装片”：

| 字段名 | 类型 | 状态流转与防退舟（De-boat）铁律 |
| :--- | :--- | :--- |
| `in_tube_boat_id` / `est_boat_out_ts` | `string` / `ts` | 当前炉内正在加工的舟号与预计降舟完成时间戳 |
| `staging_boat_id` / `staging_boat_state` | `string` / `enum` | 底部预备舟号及其物理态：`COOLING → UNLOADING → READY_EMPTY → LOADING → LOADED_WAITING` |
| `commit_phase` | `enum` | `OPEN`（自由重排）→ `PRE_RESERVED`（召唤 OHT 送盒进缓存架）→ `LOADING_LOCKED`（**物理不可逆边界**）→ `COMMITTED_IN_TUBE` |
| `locked_batch_lots[]` | `array<string>` | 已锁定装入预备舟的 Lot 列表 |
| `reservation_valid_until` | `timestamp` | `PRE_RESERVED` 阶段的超时释放锁（防上游卡料导致僵尸锁死预备舟） |

> [!CAUTION] 双舟不可逆边界（`LOADING_LOCKED`）
> 一旦 `staging_boat_state` 切入 `LOADING`（机械手已从 FOUP 抓取首组硅片插上 B 舟），`commit_phase` 立即硬锁为 `LOADING_LOCKED`。此时哪怕到达 P1/P2 急单，RTD 也**严禁自动下发拆舟指令**（人工或自动 De-boat 倒贴 30–45 min 且极易引发晶圆背面划伤与槽位账实错乱），必须自动改派同机群次早释放的兼容炉管。

---

## 3 300mm 新型炉管特化调度差异：Batch ALD vs. 高压退火（HPA）

随着 3D NAND 与 GAA 节点演进，传统氧化/LPCVD 之外的两类新型批处理设备对 RTD 提出了截然不同的约束结构：

| 调度维度 | 传统热氧化 / 退火立式炉 | 热壁 LPCVD 炉管 | **300mm 批处理 ALD（Batch ALD）** | **高压退火炉（HPA, 10–25 atm $\text{H}_2/\text{D}_2$）** |
| :--- | :--- | :--- | :--- | :--- |
| **温区切换特性** | 400–1,200 °C 跨度极大，非对称降温损失 2–3 h，强依赖锯齿阶梯 | 配方高度锚定固定温区（如 Poly 620 °C），几乎不跨大温区混跑 | **恒温循环主导**（250–650 °C 窄窗），瓶颈不在调温而在数百次脉冲/吹扫循环时长 | 低温恒定（300–450 °C），热惯性小，但**升压/保压检漏/梯级泄压**占固定大头 |
| **累积膜厚与清管** | 无沉积膜剥落问题（定期离线酸洗石英件即可） | 高应力厚膜，每数十微米须 $\text{ClF}_3/\text{NF}_3$ 原位清管 | **极严苛**：前驱体在喷嘴与管壁逐原子层沉积，副产物盐类易致颗粒，**清管与 Pre-coat 周期高度刚性** <span class="ev ev--b">B 原厂规格</span> | 无沉积清管，但对氢/氘气纯度、氧含量与高压密封圈寿命次数有硬计数锁 |
| **双舟与装载上限** | 100–200 片，广泛配双舟掩盖装卸 | 100–150 片，广泛配双舟 | 50–125 片（极高纵横比需拉大槽距保前驱体均匀穿透，装载上限随配方变化！） | **25–75 片，多为单腔单舟**（高压容器无法做大开口双舟腔），无双舟预装掩盖 |
| **RTD 特化规则** | Wet-Diff Q-time + 锯齿温区 Campaign | 薄膜收尾吃干预算 + 多管清管错峰 | **按配方槽距动态折算最大批容量 $C_j$**（如隔槽装片容量减半）+ 前驱体源瓶余量联动 | **按高压密封循环寿命管控 PM** + 1–3 FOUP 轻量化组批，严控充放压安全联锁期间零干预 |

---

## 4 LPCVD 清管错峰与 4–6 FOUP 出炉波峰削峰模型

### 4.1 累积膜厚“薄膜收尾”与清管错峰（Clean Staggering）
1. **薄膜收尾（Thin-Recipe Tail Packing）**：当某支 SiN/Poly 炉管 `rem_dep_budget_nm` 剩余 180 nm，已不足以承接 300 nm 厚膜批次但足以跑一炉 120 nm 薄膜批次时，P3 打分自动向薄膜候选族倾斜，把残余膜厚预算“吃干榨净”后再切入 `IN_SITU_CLEAN`，减少全年清管总次数与 $\text{NF}_3/\text{ClF}_3$ 特气消耗；
2. **多管清管防共振**：原位清管 + 空管检漏 + Pre-coat 润管 + 控片量测复机常耗时 **6–12 小时**（离线拆管湿洗更达 16–24 小时）。RTS 层监控同工艺池各管的 `rem_dep_budget_nm` 消耗斜率，若预测两支主力管将在同一班次触顶，主动提前对其中一支在 WIP 波谷触发预防性清管，强制拉开至少 **1 个完整清管复机周期**的相位差。

### 4.2 出炉集中倾倒波峰与开炉前四项削峰校验
单炉出舟瞬间向产线倾倒 **4–6 FOUP（100–150 片）**；若两支同配方炉管同刻开炉，8 小时后 **8–12 FOUP（200–300 片）** 同步涌出，瞬间打爆下游单盒进出的 Metrology、Wet Clean 与 Bay 内 OHT 天车。因此 RTD 在锁定 `t_start` 前必须通过四项前瞻护栏：

$$\begin{aligned}
t_{\text{out}}(m, B_j) &= t_{\text{start}} + T_{\text{nominal}}(j) + t_{\text{cool\_unload}}\bigl(\textstyle\sum_{i\in B_j} n_i\bigr) \\
\bigl|t_{\text{out}}(m, B_j) - t_{\text{out}}(m', B_k)\bigr| &\ge \Delta t_{\text{min\_stagger}}(f_{\text{downstream}}) \quad \forall m' \in \mathcal{M}_{\text{running}}
\end{aligned}$$

- **可变装卸时长参数化**：将 $t_{\text{cool\_unload}}$ 按实际装舟片数与 5-by-5 / 1-by-1 步数精确建模（消除 50 片半载与 150 片满载共用常数导致的双舟预约漂移）；
- **同下游最小错峰开炉间隔 $\Delta t_{\text{min\_stagger}}$**：共享同一下游瓶颈清洗机或关键量测机群的炉次，强制按“下游消化 4–6 FOUP 所需净工时”错开开炉时刻；若 `projected_downstream_wip(t_out)` 超水位，宁可在 P3 层微调延迟 15–30 分钟开炉，也不在数小时后制造下游走廊连环超时。

---

相关：[Diffusion 区派工档案](index.md) · [01 · 组炉与 SRB / Look-Ahead 算法](01-组炉与SRB.md) · [02 · Q-time 联动与温区 Campaign](02-Qtime与温区.md) · [04 · 避坑清单与文献索引](04-避坑清单.md) · [辅助资源流转](../topics/support-resource.md) · [约束模型](../method/constraints.md)
