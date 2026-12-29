---
title: "Sorter / Stocker 区派工档案"
description: "300mm 半导体晶圆厂 Sorter 与 Stocker 区域 CIM/RTD/MCS 实时派工档案：多载具协同与立体库双核心定位、Stage 1–4 共 16 项专有派工功能谱系、协议级源头免倒片与三篇深度分幅导航。"
doc_type: "zone_overview"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E40", "E47.1", "E82", "E84", "E87", "E88", "E90", "E94", "E116", "M13", "M31", "T7"]
lab: "sorter"
---

# Sorter / Stocker 区派工档案

<div class="keyline" markdown>

**Sorter / Stocker 是全厂唯一以“多载具成套到达 + 立体空间库位（热/冷架与双 Crane 避碰）+ 载具级污染/充氮分区”做联合决策的隐形物流心脏。** 它回答的不是“这批料派哪台工艺机”，而是“源盒与空盒何时同步到港不死锁、Stocker 水位破 85% 往哪驱逐、哪只脏盒该进 34 分钟洗盒机、以及哪些倒片干脆能用 GEM300 协议直接消灭”。 <span class="badge badge--done">3.0</span>

</div>

> [!TIP] 前置工艺阅读（消除跨页重复）
> 本分幅专攻 **FOSB→FOUP 载具池水位与污染隔离、Stocker 双 Crane/热冷库位/满库防死锁调度、SEMI E84/E87/E94-1107 协同状态机及异常恢复闭环**。关于 8.5 kg（5.4 kg 空盒 + 3.1 kg 硅片）质量核算、六大作业模式、四类端拾器、M13/T7 光学读码、Entegris EBM 充氮防返潮及全球 OEM 平台谱系，统一收敛于底座篇 👉 **[00 · Sorter / Stocker 工艺基础](../basics/sorter.md)**。

---

## 1 调度问题形式化定位：Sorter 多盒同步 $\times$ Stocker 空间缓冲耦合

在 300 mm 全自动晶圆厂中，RTD 与 MCS（Material Control System）在 Sorter / Stocker 交界处面临五大强耦合结构矛盾：

| 核心矛盾维度 | 关键量化反差与证据等级 | 忽略它的直接后果 |
| :--- | :--- | :--- |
| **多 FOUP 成套协同 vs 2–4 个有限端口** | 1 拆 2 需 **3 盒**同在位，3 合 1 需 **4 盒**同在位；主流 Sorter 仅 2–4 个 Load Port | 单盒贪心派工使 4 个源盒占满 LP1–LP4 进入 `TRANSFER_BLOCKED`，无口降落空盒，触发**全机循环等待死锁** |
| **Stocker 双 Crane 干涉与 >85% 满库死锁** | 双 Crane 同轨共享避碰区；库位占用破 **85%–90%** 后腾挪崩塌，达 100% 时触发 OHT 卸货与出库双向锁死 <span class="ev ev--d">D 厂内标定</span> | Stocker 检索延迟从 15 s 飙至分钟级，甚至倒灌堵死整条 Inter-bay / Lifter 空中主干道 |
| **分级载具子池断供与 34 min 洗盒滞后** | 载具池按 `(Cu/Non-Cu × N₂/普通)` 刚性切分；自动洗盒机（DMS M300）水洗烘干周期约 **34 min** <span class="ev ev--b">B 原厂规格</span> | 空 FOUP 回流断档导致千万美元工艺机“有片无框”假性 Idle，或脏盒堆积堵死 Sorter 出料口 |
| **纯传输(550) vs 分选(250 WPH) 断崖** | 纯换盒 **300–550 WPH**，带 Notch 对准（4–6.5 s）与 OCR 骤降至 **~250 WPH** <span class="ev ev--b">B 原厂规格</span>；拆 1–2 片由开关门开销主导 | 单一最高 WPH 排程严重低估工时；连续 25 片大单占框会彻底饿死先导片（SAW）与小批 |
| **盲目扩买硬件 vs 协议级源头免倒片** | 独立 Sorter 每次倒片衍生 2–4 趟额外 OHT 搬运；**SEMI E94-1107** 重定向可直接削减测试片流 **12.5%** AMHS 搬运 <span class="ev ev--a">A 文献/SEMI</span> | 排队一长就盲目买 Sorter、占洁净室面积，忽视 `S16F11` 机台端洗牌与 E94 动态合盒的零成本高杠杆 |

---

## 2 Sorter / Stocker 专有派工功能谱系（Stage 1–4 共 16 项，严格对齐 P0–P4 仲裁漏斗）

> [!IMPORTANT] 标尺约定
> 商业 RTD 标准模板在本区通常提供 8 项基础规则（载具状态检查、负载均衡、大小批穿插、Idle 优先、OHB 阶梯路由、无下站兜底、Job Merge、空盒调拨）。本档案完整融合 **Sorter 端口防死锁** 与 **Stocker 库内空间调度**，划分为 **Stage 1–4 四个功能阶段（共 16 项）**，括号内严格映射全站 **[P0–P4 派工仲裁序列](../common/index.md#p0p4-仲裁序列全站权威定义)**，绝不把 `P0–P3` 挪作分组号。

| 功能阶段 | 条数 | 对应仲裁层级 | 核心职责边界 |
| :--- | :---: | :--- | :--- |
| **[Stage 1 · 载具污染硬校验与原子端口防死锁](#stage1)** | 3 | **P0 硬过滤** | 载具三维资质（Cu/Non-Cu + $\text{N}_2$ 升降气嘴）、E87 原子端口元组预留绑定、超时看门狗退避 |
| **[Stage 2 · Stocker 满库防死锁、微环境救窗与急单双提权](#stage2)** | 4 | **P0/P1 护栏 + P2 急单** | **Stocker >85%–90% 满库周边驱逐（P0/P1）**、$\text{N}_2$ $T_1\text{–}T_4$ 返潮重吹救窗（P1）、E90 单片边界挂起 + RTD/MCS 双提权（P2）、OHT ETA 到达对齐 |
| **[Stage 3 · 空盒池水位、Stocker 热冷架与 Sorter 均衡](#stage3)** | 6 | **P3 效率打分（P4 决胜）** | 分级空盒 LWM/HWM + 34m 洗盒联动、**Stocker 双 Crane 避碰与热/冷库位整理**、OHB 三阶就近路由、BWS/独立 Sorter 分流、大小批分档穿插、Longest Idle 选机 |
| **[Stage 4 · 协议级源头免倒片与硬件异常账实恢复](#stage4)** | 3 | **架构优化与容灾闭环** | 机台端 `S16F11` 精益随机化、`SEMI E94-1107` 欠指定重定向合盒、四大硬件异常锁港重路由 + E90 账实对账 |

### Stage 1 · 载具污染硬校验与原子端口防死锁（对应 P0 硬过滤） {#stage1}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **3D Carrier & $\text{N}_2$ Nozzle Compatibility Check** | 校验 | P0 硬核验源/目标载具的 `(物理健康 × Cu/Non-Cu 污染绑定 × EBM 充氮壳体/可升降气嘴兼容)` 三维状态（厂商基线升级） | 根绝 Cu 载具混入前道 FEOL 整批报废，及固定气嘴顶撞普通无孔 FOUP 机械事故 |
| **E87 Atomic Port-Tuple Reserve & Bind** | 校验 | 基于 **SEMI E87**，仅当任务所需全部源盒与配对空盒均已锁定且能一次性锁齐端口组时才准发车；4-Port 机常设 1 个空盒保护口 | 从根源斩断占有并等待（Hold-and-Wait），彻底消灭 4 源盒占满端口的循环死锁 |
| **Port Sync Watchdog & NTB/OHB Eviction** | 接口 | 监控已落座 FOUP 等待配对盒的超时阈值；超期即下发 E87 `Access Cancel` 暂退至近机台缓存（NTB/OHB）腾出端口 | 防止跨楼层 Lifter 或远端 OHT 塞车导致单只盒子霸占 Sorter 端口半小时 |

### Stage 2 · Stocker 满库防死锁、微环境救窗与急单双提权（对应 P0/P1/P2） {#stage2}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **Stocker >85%–90% Full-Lock Proactive Eviction** | 校验/策略 | 实时监控各 Stocker 库位水位；越过 **85% HWM** 即限制非紧急入库并主动将冷架空盒/长 Hold 批驱逐至低水位库或跨区库 | 预防 100% 满库引发“OHT 卸不下货、库内出不去货”的双向满库死锁 |
| **$\text{N}_2$ Purge $T_1\text{–}T_4$ & Corridor Freshness Rescue（P1）** | 策略 | 追踪充氮 FOUP 离线驻留计时 $T_2/T_3$；逼近水氧反渗红线或 Q-time 敏感阈值时升至 **P1** 优先送入充氮 Stocker 货架或带气嘴端口 | 防止敏感晶圆在非吹扫普架超期吸湿氧化或受 HF 壳体反吐污染 |
| **E90 Wafer-Boundary Preempt & RTD/MCS Dual-Boost（P2）** | 策略/接口 | **P2 级** SAW 先导片与 Super Hot 拆合批仅在 **SEMI E90 单片安全落槽边界**挂起低优 Job，并对**源盒与配对空盒在 OHT 队列同步提权** | 杜绝运动中途急停碎硅片，根治“Sorter 已空口等急单、配对空盒却在慢速排队”的优先级反转 |
| **OHT ETA-Synchronized Staggered Dispatch** | 接口 | 结合 Stocker 检索与跨 Bay/Lifter 路况预测，先发远端空盒、延后本 Bay 近端源盒，压缩同组载具到港时间差 $T_{\text{sync\_wait}}$ | 将多盒异步占口干等损耗压缩 50% 以上 |

### Stage 3 · 空盒池水位、Stocker 热冷架与 Sorter 均衡（对应 P3 打分） {#stage3}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **Tiered Empty Carrier LWM/HWM & 34m Washer Loop** | 策略 | 按 `(Cu/Non-Cu × N₂/普通)` 子池维护 Stocker/OHB 空盒高低水位，并将自动洗盒机（~34 min 周期）在途产出纳入跨区补给方程（基线升级） | 消除“有片无框”假性 Idle 与脏盒积压无处卸载 |
| **Stocker Dual-Crane Anti-Collision & Hot/Cold Shuffling** | 策略 | Stocker 内将高频 `Next-to-Run` 与 SAW 母批置近出料口**热库位（Hot Shelf）**；空闲期后台将长 Hold 批移远端冷库位，协调双 Crane 分区减干涉 | 压缩出库检索延迟（~30s→12s），最大化双堆垛机有效并发搬运率 |
| **3-Tier OHB / Stocker Proximity Storage** | 策略 | 出站暂存严格按 `下站 Dedicate OHB → 本 Bay OHB → Default Stocker` 优选；无明确下站机台按当前 Bay 阶梯兜底（厂商基线项） | 缩短下一道工艺的 OHT 取货半径，杜绝完工盒挂死在机台 Load Port |
| **Stocker-Integrated BWS vs. Standalone Split** | 策略 | 高频测试片配给、Dummy 回收、FOSB→FOUP 起始换盒走**零 OHT 消耗的库壁集成 Sorter / BWS**；Bay 内紧急 SAW 拆合走独立 Sorter | 为全厂 OHT 天车环轨卸除大宗辅助搬运负荷，避免与出库 Crane 抢峰值 |
| **Mode-Stratified Time & Large/Small Interleaving** | 策略 | 按“5 片纯换盒 / 单片对准 OCR / 翻转”分档扣机时；High WIP 下执行大小批穿插并兼顾同工单 `Job Merge Seq` 及 Function 均衡（基线升级） | 防止连续 25 片 OCR 慢单锁死机台，消除小批与先导片长尾延迟 |
| **Longest IDLE Time First（禁考端口利用率）** | 策略 | 同资质机群优先选 Idle 最长机台（P4 平局按物理最近端口决胜），**明令禁止把 Load Port 占用率设为考核 KPI**（厂商基线项） | 破除 Goodhart 定律诱导过早派盒占坑制造的端口死锁温床 |

### Stage 4 · 协议级源头免倒片与硬件异常账实恢复（架构与容灾闭环） {#stage4}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **Tool-Side Lean Randomization (`S16F11`)** | 接口 | 借 GEM300 `S16F11` 令沉积/工艺机 EFEM 直接随机取放（模式 1–3），取消独立 Sorter 洗牌工步 | 零周期损耗、零 Sorter 产能占用消除槽位顺序漂移相关性 |
| **`SEMI E94-1107` Underspecified Redirection** | 接口 | Control Job `MtrlOutSpec` 设欠指定，测试片进腔即释放源盒，由目标盒跨量测机动态移动合盒回收 | 免除测试片套组独立 Sorter 拼拆盒，实测削减该流 **12.5%** AMHS 搬运 <span class="ev ev--a">A 文献/SEMI</span> |
| **Fault Port-Lock, MCS Reroute & E90 Reconciliation** | 接口 | 遇斜片、M13 OCR 拒读、E84 TP3 挂车或掉电悬停时，自动锁死故障口/机、重路由在途天车，并按 SEMI E90 快照完成物理—MES 账实对账 | 防止单口故障演变为整条 Bay 环轨瘫痪或跨盒晶圆身份错位灾难 |

---

## 3 分幅导航

- **[00 · Sorter / Stocker 工艺基础](../basics/sorter.md)** — 5.4 kg 空盒 + 3.1 kg 硅片 = 8.5 kg 满载闭环、六大作业机理、四类端拾器、M13/T7 读码、Entegris EBM 充氮防返潮、OEM 谱系与四大硬件异常机理
- **[01 · 载具池全生命周期、污染分区与洗盒闭环](01-载具池与污染分区.md)** — 来料 `FOSB → FOUP` IQC/刻号换盒起始流、PC/PCCP/EBMCNT 脱气净化动力学与 $\text{N}_2$ $T_1\text{–}T_4$ 保鲜、Cu/Non-Cu + 34 min 洗盒机 + BWS 水位方程（含 `1.2` 厂内标定预警线与 **200mm 半自动寻料折叠对照节**）
- **[02 · Stocker 内部调度、满库防死锁与 SEMI 状态机](02-Stocker调度与SEMI状态机.md)** — 双 Crane 同轨避碰、热/冷库位动态整理、跨层 Lifter 瓶颈、**>85%–90% 满库驱逐**、Wafer vs Reticle Stocker 对比、**4-Port 防死锁与 E84/E87/E94-1107 状态流 SVG**（精确厘清 GF 案例 12.5% 减搬运 vs 小批量 23%–76% 减 CT 归因边界）
- **[03 · 四大硬件异常恢复闭环、运营 KPI 与文献索引](03-异常恢复与文献索引.md)** — 斜插/M13 双点 OCR/E84 TP3 挂车/掉电悬停后的 **RTD 锁港 → MCS 重路由 → SEMI E90 账实对账恢复状态机**、5 维运营 KPI 基准表与标准 SEMI（E82/E84/E87/E88/E90/E94-1107/M13/M31）及权威文献分级索引
- 跨区与方法论联动：[辅助资源流转](../topics/support-resource.md) · [Q-time 走廊](../topics/qtime-corridor.md) · [约束模型](../method/constraints.md) · [指标体系](../method/metrics.md)
