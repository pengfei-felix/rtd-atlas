---
title: "Stocker 内部调度、满库防死锁与 SEMI 状态机"
description: "300mm Stocker 双 Crane 同轨避碰、热/冷库位动态整理、跨层 Lifter 瓶颈、>85%–90% 满库驱逐、Wafer vs Reticle Stocker 差异，以及 SEMI E84/E87/E94-1107 原子端口防死锁与动态免倒片状态流图谱。"
doc_type: "zone_method"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E40", "E82", "E84", "E87", "E88", "E90", "E94", "E116"]
---

# 02 · Stocker 内部调度、满库防死锁与 SEMI 状态机

<div class="keyline" markdown>

**如果把 Stocker 当成一个“容量无限、取放耗时为 0 的黑盒仓库”，或者把 Sorter 的 4 个 Load Port 当成单盒进出的普通机台口，300 mm AMHS 与派工引擎在峰值负荷下必将死锁瘫痪。** 本页深入拆解 Stocker 立体库内部运筹模型，以及 **SEMI E84 / E87 / E94-1107** 三层协议协同状态机。 <span class="badge badge--done">3.0</span>

</div>

---

## 1 300mm Stocker 内部调度模型与 `>85%–90%` 满库防死锁（对齐 SEMI E88）

遵循 **SEMI E88（Stocker SEM）** 与 **SEMI E82（IBSEM）** 规范 <span class="ev ev--a">A 文献/SEMI</span>，一座承接 Inter-bay 与 Intra-bay 交汇的大型 300 mm Stocker 本身就是一套受空间几何与机械动力学强约束的实时调度子系统：

### 1.1 双/多 Crane 同轨避碰（Dual-Crane Anti-Collision & Relay）
大容量 Stocker（400–1,000+ 库位）普遍在单一巷道导轨上部署 **2 台共轨堆垛机械手（Left Crane $C_L$ 与 Right Crane $C_R$）**。由于物理无法互相跨越且必须保持激光测距防撞安全包络（Anti-Collision Buffer Zone）：
- **静态硬切分的弊端**：若简单将货架一刀两断，当出料口集中在左侧而目标批次存在右侧时，必然产生高昂的**中间交接架（Handover Shelf）两段式接力（Relay Transfer）**；
- **动态干涉区调度**：MCS/Stocker 控制器将每次取放建模为带时空占用走廊的区间任务——当 $C_L$ 需深入中区高优取货时，若 $C_R$ 处于空闲，必须提前主动退避（Push-away Retreat）至右端停泊位；同时入库分配器遵循**出料口亲和原则**，优先将短期即将出库的活跃 WIP 存入直连主 OHT Out-Port 那一侧 Crane 的独立管辖区，从源头消灭跨区接力。

### 1.2 热库位（Hot Shelf）与冷库位动态整理（Defragmentation / Shuffling）
Stocker 单次取货周期（Retrieval Time，含水平走车 + 垂直升降 + 伸叉微调）随库位坐标与 I/O Port 的曼哈顿距离在 **10 秒至 35+ 秒**之间大幅波动：
- **热库位（Hot Zone）**：紧贴 OHT Out-Port（或直连库壁集成 Sorter 端口）的黄金近距格位，专供 **P1/P2 急单、短 Q-time 走廊批、SAW 滞留母批、以及 RTD 已打标未来 15–30 min 内即将派出的 `Next-to-Run` 批次**；
- **冷库位后台重整（Housekeeping / Shuffling）**：利用 Crane 负载 `<40%` 的波谷间隙，后台自动将超 12 小时未动的 `Engineering Hold` 冻结批与备用慢周转空 FOUP 搬迁至高层远端冷库位，把热库位持续腾空给即将到港的热料。

### 1.3 跨楼层 Lifter 咽喉与 `>85%–90%` 满库双向死锁（Full-Stocker Deadlock）
1. **跨楼层洁净升降机（Inter-floor Lifter）瓶颈**：在双层/多层 Mega-Fab 中，平面 OHT 环轨产能可达数千 CPH，但跨层 Lifter 单井道受垂直行程与两端 E84 交握限制，有效双向吞吐常仅 **60–120 CPH** <span class="ev ev--b">B 原厂规格</span>。因此 RTD 的 `Empty Carrier Transfer` 与 Sorter 选机必须对**跨楼层调盒施加高额物流惩罚**，优先同层 Bay 内闭环消化。
2. **Full-Stocker 满库死锁机理与主动驱逐（Proactive Eviction）**：
   - 当 Stocker 库位占用率冲破 **`85%–90%` 拐点**时 <span class="ev ev--d">D 厂内标定</span>，热库位耗尽且双 Crane 接力交接架被占，平均出库时间呈曲棍球杆飙升；
   - **100% 满库死锁灾难**：一旦库内剩余空位归 `0`，上方满载到港的 OHT 天车在 In-Port 陷入 `UNLOAD_BLOCKED` 停在轨上，而其车身恰好堵住相邻 Out-Port 汇入主轨的道岔，导致库内 FOUP 也无法被空天车接走腾出库位——**瞬间形成“进不去也出不来”的 OHT–Stocker 双向死锁！**
   - **硬防线**：MCS 严锁 **`85%` 高水位预警（启动周边冷盒驱逐分流至邻近低负载 Stocker / OHB）** 与 **`92%–95%` 硬入库熔断（保留最后 5%–8% 物理逃生格位仅准许紧急死锁解环，新到货自动重路由至次近 Stocker）**。

### 1.4 晶圆库（Wafer FOUP Stocker）vs. 光罩库（Reticle Stocker）调度本质差异

| 对比维度 | 晶圆存储库（Wafer FOUP Stocker） | 光罩存储库（Reticle / EUV Pod Stocker） |
| :--- | :--- | :--- |
| **承载对象与标准** | 25 片装 300mm FOUP（SEMI E47.1，满载 ~8.5 kg） | 单张/多张光罩盒 SMIF RSP200（E112）或 **EUV 双层金属真空盒 Dual Pod（SEMI E152）** |
| **资源运筹属性** | **批次流转缓冲（WIP Buffer）+ 可互换空盒池**：同子池空 FOUP 完全等价可互替 | **全厂唯一独占辅助资源（Unique Shared Auxiliary）**：90%+ 图层全厂仅 1 张光罩，多台光刻机争抢同一 ID |
| **微环境与检视耦合** | 常规层流 + 部分货架四口 $\text{N}_2$ Purge 保鲜 | 极严苛超低湿充氮（防 ArF 硫酸铵 Haze 结晶与 EUV 零保护膜微粒），强耦合周期性光罩检视/拆内盒（Pod Opener） |
| **核心调度优化目标** | 控 85% 满库水位、双 Crane 吞吐最大化、三阶 OHB 就近缓冲、空盒 LWM/HWM 平衡 | **提前预取至 Scanner 内置库（IRL $\le 13\text{ s}$ 换罩 vs 跨库送罩 5–15 min）**，最小化瓶颈光刻机等罩饥饿时间 |

---

## 2 SEMI E84 / E87 / E94-1107 协同状态机与端口防死锁

### 2.1 4-Port Sorter 端口死锁机理与 E87 原子端口元组预留
在 4-Port Sorter 上，若按单盒独立派送，当 4 个不同 Split（1 拆 2）工单的源 FOUP 先后落座 `LP1..LP4` 并打开盒门进入 **SEMI E87 `TRANSFER_BLOCKED`** 状态时，每只源盒都在等待 1 只空 FOUP 上机接片，而全机已无 `READY_TO_LOAD` 空端口——Coffman 四大死锁条件（互斥、占有并等待、不可强抢、循环等待）全部闭合！

工业级解法依靠 **SEMI E87 原子端口元组预留（Atomic Port-Tuple Reserve & Bind）** 叠加三重保险：
1. **成套全锁才准发车**：1 拆 2 任务必须在 MCS 锁齐 `(1 源盒 + 2 合规空盒)` 且在目标 Sorter 一次性锁定 `(LP_a, LP_b, LP_c)` 三个端口的 Reservation 令牌后，才按远近 ETA 差序发车；
2. **拓扑安全阀（Dedicated Target/Empty Port）**：4-Port 机台至少将 `LP4` 设为禁止独立源盒首占的“目标/空盒受保护口”，使并发源盒上限物理封顶为 $\le 3$；
3. **配对等待看门狗（Watchdog Eviction）**：若源盒已落座而配对空盒在途遇 OHT 故障超时未到，Host 主动下发 E87 `CancelBind / AccessCancel` 切回 `READY_TO_UNLOAD`，由天车暂退至机顶 NTB/OHB 腾口，绝不陪绑死等。

<figure class="atlas-figure">
<svg viewBox="0 0 760 315" role="img" aria-label="4-Port Sorter交换死锁对比E87原子端口元组预留及SEMI E84与E94-1107欠指定动态合盒协同状态流图">
  <defs>
    <style>
      .s-title { font: 600 13px var(--font-sans); fill: var(--fg); }
      .s-sub { font: 400 10.5px var(--font-sans); fill: var(--fg-muted); }
      .s-lbl { font: 600 11px var(--font-sans); fill: var(--fg); }
      .s-mono { font: 600 10px var(--font-mono); fill: var(--fg-secondary); }
      .s-small { font: 400 10px var(--font-sans); fill: var(--fg-secondary); }
    </style>
  </defs>
  <text x="16" y="21" class="s-title">上：4-Port Sorter 单盒贪心循环死锁 vs. E87 原子元组预留 · 下：SEMI E84 / E87 / E94-1107 免倒片协同状态流</text>
  <text x="16" y="37" class="s-sub">破坏“占有并等待”根除端口锁死；利用 E94-1107 欠指定 MtrlOutSpec 提前释放源盒并在移动中动态合盒（削减 12.5% 测试片搬运）</text>

  <!-- Top Left: 4-Port Deadlock -->
  <rect x="20" y="50" width="352" height="114" rx="6" fill="var(--bg-subtle)" stroke="var(--danger)" stroke-width="1.4" />
  <text x="32" y="69" class="s-lbl" fill="var(--danger)">❌ 单盒独立 FIFO 派送：4 源盒占满死锁</text>
  <rect x="32" y="80" width="74" height="44" rx="4" fill="var(--danger)" fill-opacity="0.22" stroke="var(--danger)" />
  <text x="69" y="98" text-anchor="middle" class="s-mono">LP1: Src_A</text>
  <text x="69" y="113" text-anchor="middle" class="s-small" fill="var(--danger)">等空盒!</text>
  <rect x="116" y="80" width="74" height="44" rx="4" fill="var(--danger)" fill-opacity="0.22" stroke="var(--danger)" />
  <text x="153" y="98" text-anchor="middle" class="s-mono">LP2: Src_B</text>
  <text x="153" y="113" text-anchor="middle" class="s-small" fill="var(--danger)">等空盒!</text>
  <rect x="200" y="80" width="74" height="44" rx="4" fill="var(--danger)" fill-opacity="0.22" stroke="var(--danger)" />
  <text x="237" y="98" text-anchor="middle" class="s-mono">LP3: Src_C</text>
  <text x="237" y="113" text-anchor="middle" class="s-small" fill="var(--danger)">等空盒!</text>
  <rect x="284" y="80" width="76" height="44" rx="4" fill="var(--danger)" fill-opacity="0.22" stroke="var(--danger)" />
  <text x="322" y="98" text-anchor="middle" class="s-mono">LP4: Src_D</text>
  <text x="322" y="113" text-anchor="middle" class="s-small" fill="var(--danger)">等空盒!</text>
  <text x="196" y="148" text-anchor="middle" class="s-small" fill="var(--danger)">全处于 E87 TRANSFER_BLOCKED · 空 FOUP 在空中无口可落!</text>

  <!-- Top Right: Atomic Tuple Reservation -->
  <rect x="388" y="50" width="352" height="114" rx="6" fill="var(--bg-subtle)" stroke="var(--ok)" stroke-width="1.4" />
  <text x="400" y="69" class="s-lbl" fill="var(--ok)">✅ E87 原子端口元组预留 + LP4 保护口 + 看门狗</text>
  <rect x="400" y="80" width="238" height="48" rx="5" fill="var(--primary)" fill-opacity="0.14" stroke="var(--primary)" stroke-width="1.5" stroke-dasharray="4,2" />
  <rect x="408" y="87" width="70" height="34" rx="3" fill="var(--primary)" fill-opacity="0.22" stroke="var(--primary)" />
  <text x="443" y="108" text-anchor="middle" class="s-mono">LP1: Src_A</text>
  <rect x="484" y="87" width="70" height="34" rx="3" fill="var(--ok)" fill-opacity="0.22" stroke="var(--ok)" />
  <text x="519" y="108" text-anchor="middle" class="s-mono">LP2: Emp_1</text>
  <rect x="560" y="87" width="70" height="34" rx="3" fill="var(--ok)" fill-opacity="0.22" stroke="var(--ok)" />
  <text x="595" y="108" text-anchor="middle" class="s-mono">LP3: Emp_2</text>
  <rect x="648" y="80" width="80" height="48" rx="4" fill="var(--accent)" fill-opacity="0.18" stroke="var(--accent)" stroke-width="1.3" />
  <text x="688" y="101" text-anchor="middle" class="s-mono" fill="var(--accent)">LP4 保护口</text>
  <text x="688" y="116" text-anchor="middle" class="s-small">快道/防锁阀</text>
  <text x="564" y="148" text-anchor="middle" class="s-small" fill="var(--ok)">原子锁齐 {LP1,LP2,LP3} + OHT ETA 对齐到港；超期自动退 NTB</text>

  <!-- Bottom Full-Width: E84 -> E87 -> E94-1107 State Machine -->
  <rect x="20" y="178" width="720" height="122" rx="6" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.2" />
  <text x="32" y="197" class="s-lbl" fill="var(--primary)">SEMI E84 硬件交握 → E87 载具验证 → E94-1107 欠指定 MtrlOutSpec 动态免倒片协同流</text>

  <!-- Step 1: E84 -->
  <rect x="32" y="210" width="154" height="74" rx="5" fill="var(--bg-elevated)" stroke="var(--primary)" stroke-width="1.3" />
  <text x="42" y="228" class="s-mono" fill="var(--primary)">1. SEMI E84 (16-Pin IR)</text>
  <text x="42" y="244" class="s-small">VALID→CS_0→TR_REQ→BUSY</text>
  <text x="42" y="259" class="s-small">监控 TP1–TP6 超时</text>
  <text x="42" y="274" class="s-small" fill="var(--danger)">TP3 落座失灵会挂死 OHT!</text>
  <path d="M 186 247 L 204 247" stroke="var(--fg-muted)" stroke-width="1.5" />
  <polygon points="204,243 211,247 204,251" fill="var(--fg-muted)" />

  <!-- Step 2: E87 -->
  <rect x="212" y="210" width="156" height="74" rx="5" fill="var(--bg-elevated)" stroke="var(--primary)" stroke-width="1.3" />
  <text x="222" y="228" class="s-mono" fill="var(--primary)">2. SEMI E87 &amp; E90</text>
  <text x="222" y="244" class="s-small">RFID 核验 Cu/Non-Cu 等级</text>
  <text x="222" y="259" class="s-small">FIMS 开门 25 槽激光扫槽</text>
  <text x="222" y="274" class="s-small">拦截斜片/叠片，建 E90 账</text>
  <path d="M 368 247 L 386 247" stroke="var(--fg-muted)" stroke-width="1.5" />
  <polygon points="386,243 393,247 386,251" fill="var(--fg-muted)" />

  <!-- Step 3: E40/E94-1107 Early Source Release -->
  <rect x="394" y="210" width="164" height="74" rx="5" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.4" />
  <text x="404" y="228" class="s-mono" fill="var(--primary)">3. E94-1107 欠指定输入</text>
  <text x="404" y="244" class="s-small">MtrlOutSpec = 欠指定(空)</text>
  <text x="404" y="259" class="s-small">待测片全进量测腔后：</text>
  <text x="404" y="274" class="s-lbl" fill="var(--ok)">立即提前退走源盒腾口!</text>
  <path d="M 558 247 L 576 247" stroke="var(--fg-muted)" stroke-width="1.5" />
  <polygon points="576,243 583,247 576,251" fill="var(--fg-muted)" />

  <!-- Step 4: Dynamic Redirection Merge -->
  <rect x="584" y="210" width="144" height="74" rx="5" fill="var(--bg-elevated)" stroke="var(--ok)" stroke-width="1.4" />
  <text x="594" y="228" class="s-mono" fill="var(--ok)">4. 动态重定向合盒</text>
  <text x="594" y="244" class="s-small">RTD 动态指定目标盒收片</text>
  <text x="594" y="259" class="s-small">巡回多台量测机自动拼齐</text>
  <text x="594" y="274" class="s-lbl" fill="var(--ok)">省去独立 Sorter 倒片!</text>
</svg>
<figcaption>图 1 · 4-Port 端口防死锁机制与 SEMI E84 / E87 / E94-1107 协议协同状态流图。</figcaption>
</figure>

### 2.2 SEMI E84（TP1–TP6）光电交握与 SEMI E87 载具状态机要点
- **SEMI E84 硬件级独立运行**：OHT 车辆与机台 Load Port 通过 16 信号红外光通讯（主动端信号 `VALID, CS_0/1, TR_REQ, BUSY, COMPT`；被动端信号 `L_REQ, U_REQ, READY, HO_AVBL, ES`）在微控制器级直接闭环，**不经过 Host/MES** <span class="ev ev--a">A 文献/SEMI</span>。六个监控定时器 **TP1–TP6** 严守握手每一步（其中 **TP3 监控吊爪放盒触发端口在位开关 `Carrier_Placed`**，**TP4 监控吊爪升回释放 `BUSY OFF`**）——一旦传感器沾灰漂移在 `BUSY ON` 期间报超时，天车即死挂在端口正上方阻断整条 Bay 环轨！
- **SEMI E87 端口与载具双状态机**：端口维护 `TransferState`（`OUT_OF_SERVICE / TRANSFER_BLOCKED / READY_TO_LOAD / READY_TO_UNLOAD`）与 `ReservationState`（`NOT_RESERVED / RESERVED`）；载具依次跨越 `ID_VERIFICATION_OK` → `SLOT_MAP_VERIFICATION_OK` → `ACCESSING` → `COMPLETE`。

### 2.3 `SEMI E94-1107` 欠指定重定向免倒片（严谨厘清 GF ASMC 2009 归因边界）
在传统 GEM300 实现中，Control Job 启动前必须在 `MtrlOutSpec` 字段写死每一片晶圆完工后退回哪只物理 FOUP，导致测试片套组（Test Wafer Kits）在多台量测机测量前后必须频繁拉回独立 Sorter 拆盒、拼盒。

**GLOBALFOUNDRIES 德累斯顿 300 mm 厂（ASMC 2009 工业论文）** 落地了 **SEMI E94-1107** 标准引入的**动态重定向模式（Redirection Mode）** <span class="ev ev--a">A 文献/SEMI</span>：
1. 创建 Control Job 时将 `MtrlOutSpec` 置为**欠指定（Underspecified / Empty）**；
2. 源盒内最后一片待测硅片被机械手抓入量测腔后，机台无需苦等测量结束，**立刻关闭并退走空源盒**释放 Load Port；
3. 在腔内测量的同时，RTD 动态计算并绑定一只巡回目标盒到港接收出腔硅片（通过 `CJModify / MtrlOutSpec` 动态回填），使测试片在流经多台量测站的过程中**顺路完成跨机自动合盒**，彻底取消独立 Sorter 拼拆工步！

> [!IMPORTANT] 文献量化收益归因边界声明（严防张冠李戴） <span class="ev ev--a">A 文献/SEMI</span>
> 引用 GLOBALFOUNDRIES（ASMC 2009）与同期小批量制造研究时，必须严格区分两项不同维度的工程收益：
> - **`SEMI E94-1107` 动态重定向免倒片的独立实测收益**：在测试片监控工作流中消除独立 Sorter 中转后，实测**削减该相关流约 `12.5%` 的 AMHS 搬运次数**并同步释放 Sorter 端口工时；
> - **`23%–76%` 的周期时间（Cycle Time）缩减幅度**：源自**全厂采用小批量载具（Small Lot Size，如 6–13 片小批替代 25 片满盒）结合动态合盒架构的离散事件仿真研究**（因消除了凑 25 片串行等待），**绝不可将 `23%–76%` 的全厂周期压缩错误归功于单开一项 E94 重定向开关**！

---

## 3 Stocker 与端口协同核心数据契约 Schema（`stocker_and_port_state`）

| 字段名 | 类型 | 来源 | 工程含义与防死锁控制逻辑 |
| :--- | :--- | :--- | :--- |
| `stocker_id` / `occupancy_pct` | `string` / `float` | MCS (E88) | 库体标识与实时库位占用率（**`>85%` 触发周边冷盒驱逐，`>92%` 锁非紧急入库防满库死锁**） |
| `hot_shelf_free_cnt` | `int` | MCS | 近 Out-Port 低延迟热库位剩余空位数（优先分配给 `Next-to-Run` 与 SAW 母批） |
| `crane_l_load` / `crane_r_load` | `float` | MCS | 左右共轨双 Crane 实时任务队列负荷与避碰交接频率 |
| `lifter_queue_depth` | `int` | MCS | 跨楼层 Lifter 实时排队盒数（超水位时对跨层空盒调拨与跨层选 Sorter 施重罚） |
| `port_tuple_resv_id` | `string` | RTD/EAP | Sorter E87 原子端口元组事务号（锁齐全部源盒+空盒+端口组方可置 `COMMITTED`） |
| `e94_redirection_enabled` | `bool` | EAP 配置 | 目标机台是否支持 SEMI E94-1107 欠指定 `MtrlOutSpec` 动态重定向收片 |

---

相关：[Sorter / Stocker 区派工档案](index.md) · [00 · Sorter / Stocker 工艺基础](../basics/sorter.md) · [01 · 载具池与污染分区](01-载具池与污染分区.md) · [03 · 异常恢复与文献索引](03-异常恢复与文献索引.md) · [约束模型](../method/constraints.md)
