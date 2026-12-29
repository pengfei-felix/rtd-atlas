---
title: "Litho 光刻区派工档案"
description: "半导体晶圆厂光刻（Photolithography）区域 CIM/RTD 实时派工总纲：P0–P4 仲裁映射、Scanner+Track+Reticle/Pod 三资源决策流水线、21 项专有派工功能谱系与 00–05 六篇闭环导航。"
doc_type: "zone_overview"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E40", "E79", "E84", "E87", "E90", "E94", "E109", "E111", "E112", "E152"]
lab: "litho"
---

# Litho 光刻区派工档案

<div class="keyline" markdown>

**Litho 是整座晶圆厂资本最密集的全厂瓶颈鼓点（Drum），在调度结构上则是典型的「机台 + Track 管路温区 + 光罩 + 光罩盒」多资源强耦合问题。** 光刻机机械可用率通常高居全厂榜首（>95% <span class="ev ev--a">A 文献/SEMI</span>），真正吞噬近半有效 OEE 的是**缺料饥饿、Reticle/Pod 锁死、套刻绑定撕裂队列、Track 排空/热板降温以及 SAW/返工阻塞**。 <span class="badge badge--done">v3.0</span>

</div>

> [!TIP] 00 · 工艺物理前置阅读（零重复约定）
> 瑞利方程、狭缝扫描第一性 WPH 公式、i-line 至 High-NA EUV 六大世代规格、Scanner+Track 联机七步物理节拍与 PED/Haze 劣化机理已完整收敛于首章 👉 **[00 · Litho 光刻工艺物理与机台机理](../basics/litho.md)**。本页及 `01–05` 子页不再重复工艺背景数字，专注数据结构、状态机、派工算法与异常闭环。

---

## 1 调度问题定位与决策流水线架构

在运筹优化与工业 CIM 建模中，光刻区被形式化为**带共享辅助资源及其跨机搬运时延（Reticle + Pod）、非对称序列相关整定时间（Track 排空与热板温差）与层间机台绑定约束的不相关并行机调度问题**：

$$R_m \;\big|\; r_j,\; s_{ijk}^{\text{track}},\; \text{aux}(\text{Reticle}, \text{Pod}, f_{m_1, m_2}),\; \text{dedic},\; \text{timelink} \;\big|\; \sum w_j T_j$$

UC Berkeley CSM 跨厂基准揭示了光刻调度的核心张力：DUV 机械可用率均值 **~95%**（现代 ASML NXT 系列运行可用率达 **97%+** <span class="ev ev--b">B 原厂规格</span>），但历史行业平均有效 OEE 仅 **42%**、标杆 **58%** <span class="ev ev--a">A 文献/SEMI</span>。要把流失的“白空间（White Space）”夺回来，RTD 引擎必须在每次 `Tool_Free_Prediction`（预测空闲前 10–15 分钟）与 `LoadPort_Ready` 事件触发时，依次跑完四阶段决策流水线，并与全站唯一 **[P0–P4 仲裁序列](../common/index.md#p0p4-仲裁序列全站权威定义)** 严格对齐：

| 区域功能阶段 | 映射全局仲裁层级 | 核心输入状态与状态机 | 输出动作与失败兜底 |
| :--- | :--- | :--- | :--- |
| **Stage 1 · 联机准入与硬红线剪枝** | **P0 硬过滤** | Scanner×Track 配管温区表、套刻绑定表、SEMI E109 光罩寿命 `Inhibit`、R2R APC `Block`、嵌套 Q-time / PED 可行性 | 剔除一切物理或质量违规的 `(Lot, Tool, Reticle, Pod)` 组合，写入 `why_not_reason_code` |
| **Stage 2 · 濒危窗口与跨机争罩仲裁** | **P1 救窗 / P2 护瓶颈与急单** | PCD/Q-time 红区紧迫度、单罩多机争抢集合、各机除该罩外的**可替代工作量**、SAW 先导片与 `Rw-DR` 返工母子批状态 | 先裁定稀缺唯一光罩归属哪台饥饿瓶颈机，再放行 P1 救窗批与受配额管控的 P2 急件/SAW |
| **Stage 3 · 交换比多目标排序与穿插** | **P3 多目标交换比打分 / P4 决胜** | 分钟化交换比权重（跨机搬罩、Track 排空/热板降温、CR/Slack、层间配平、APC 线程活跃度）与大小批形态 | 输出最优批次与“大-小-大”穿插序列；得分落入防抖容差带时按 **P4（FIFO / 就近载具）** 决胜 |
| **Stage 4 · 双指令配对下发与预取闭环** | **执行与接口层（10 阶段模型 §6–8）** | SEMI E87 完工预测、ARHS 天车并发运力上限 $N_{\max}$、机台内置库（IRL）空槽水位、E40/E94 任务状态 | 提前 10–15 min 配对下发 `Reticle_Move` + `Lot_Move`；ARHS 饱和时自动回退至“罩已在位”次优候选 |

### 四大核心运筹治理抓手速览

1. **TOC/DBR 三层防饥饿闭环**：投料端以 **SA（Starvation Avoidance）** 核算瓶颈前物理 + 在途虚拟 WIP 控投料；上游非瓶颈站在光刻缓冲跌破警戒水位时切 **SA+ 导向派工**定向输血；站内以交换比复合规则稳住吞吐与交期 <span class="ev ev--a">A 文献/SEMI</span>。
2. **光罩 + Pod 双/三资源冲突仲裁与 IRL 预取**：共享光罩/Pod 须满足跨机搬运非重叠硬约束 $et_j + f_{m_1, m_2} \le st_{j'}$。通过将分钟级 Stocker 冷区耦合与 OHT 搬运掩蔽在当前批次曝光周期内，兑现机台内置光罩库（IRL）**$\le 13\text{ s}$** 极速换罩 <span class="ev ev--b">B 原厂规格</span>；瓶颈机群可进一步演进至两阶段 **MIP + RTD**（Ham & Cho 2015，低混杂实例降搬罩 **40.5%** <span class="ev ev--a">A 文献/SEMI</span>）或三资源 **CP-SAT / CP**（Deenen et al. 2023 <span class="ev ev--a">A 文献/SEMI</span>）。
3. **分层套刻绑定与非线程化 Kalman APC 协同**：按套刻预算分层配置「自由池化 → 2–4 机匹配子池（配合状态空间 Kalman APC 防止上下文线程稀释）→ 严格单机绑定（严把首层入口在途负载均衡）→ 长期宕机受控解绑 + 自动挂载 SAW」。
4. **SAW 执行解耦、返工 `Rw-DR` 与 E109 错峰送检**：1 片 SAW 曝完即切跑 IRL 就绪大批（绝不空机干等离线 ADI），并结合 Park (2005) R2R 套刻预测安全减免冗余 SAW <span class="ev ev--a">A 文献/SEMI</span>；对返工拆批采用 Sha (2006) **`Rw-DR`** 协同母子批合批 <span class="ev ev--a">A 文献/SEMI</span>；接入 SEMI E109 曝光计数提前错峰送检，实现 `Inhibit Limit` 零硬卡停机。

---

## 2 专有派工功能谱系（6 组 21 项）

21 项光刻专有功能按区域四阶段流水线（`Stage 1–4`）与全局仲裁层级（`P0–P4`）严格对齐。类型口径与通用层一致：**校验**改可派性、**约束**改候选集、**策略**只改顺序、**接口**传状态与动作。

| 分组 | 条数 | 区域流水线阶段 | 全局仲裁映射 | 管什么 |
| :--- | :---: | :--- | :--- | :--- |
| [2.1 Equipment Matching](#equip) | 5 | Stage 1 准入剪枝 | **P0 硬过滤**（含 Stage 3 协调） | 哪个 Lot 能上哪台 Scanner、配哪条 Track（管路/杯体/热板/绑定） |
| [2.2 Reticle & Pod Management](#reticle) | 6 | Stage 1–3 资源协同 | **P0 校验 + P2 预约 + P3 换罩** | 光罩与 E111/E112/E152 Pod 在位、E109 寿命、跨机预约、IRL 预取与连跑 |
| [2.3 Process Constraint](#process) | 3 | Stage 1 工艺剪枝 | **P0 硬过滤 / P1 阻断** | Recipe/胶瓶保质期校验、R2R APC Block 拦截与 Term-Interlock 校验 |
| [2.4 Time Constraint](#time) | 2 | Stage 1–2 时间护栏 | **P0 可行性 + P1 救窗** | 联机 PED（<60 s）STK/PEB 联锁与清洗→光刻→刻蚀/注入 Q-time 走廊 |
| [2.5 Dispatch Optimization](#dispatch-opt) | 4 | Stage 3 交换比排序 | **P2 急单 + P3 打分 + P4 决胜** | 急件/`Rw-DR` 返工、换罩与 Track 热板/排空计价、群组均衡与“大-小-大”穿插 |
| [2.6 Dispatch Execution](#dispatch-exec) | 1 | Stage 4 指令闭环 | **执行与回写接口** | 将 `Lot–Scanner–Track–Reticle–Pod` 配对指令下发 EAP/MCS 并落盘原因码 |

### 2.1 Equipment Matching {#equip}

同型号 Scanner 绝非等效并行机：实际节拍必须按 `Machine × Reticle × Dose × Shot Count` 动态查表（[见 00 · 节拍方程](../basics/litho.md#32-第一性-wph-节拍方程量纲严格闭合与-euv-剂量-产能倒挂)），且可用资格被前端 Track 物理配管与锁定热板温区大幅收窄。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Tool Qualification** | 约束（P0） | 按光源世代、图形精度等级、实测剂量/Shot 工时表与 MES 认证矩阵过滤候选 Scanner | 防止高阶层错派低精度机台，消除静态名义 WPH 造成的负荷失真 |
| **Layer Matching** | 约束（P0） | 同一 Lot 的强关联关键层及多重图形化层（LELE / SADP）锁定同一机台或认证匹配子池 | 防止层间跨机套刻（MMO）误差叠加击穿 2 nm 级套刻预算 |
| **Track Matching** | 约束（P0） | 按 Track 药液管路（Resist/BARC/PTD/NTD 显影杯，单杯限 ~5 路）与固定温区热板过滤联机单元 | 防止派往缺对应化学管路或温区的联机 Track 导致现场拒片 |
| **Track–Scanner Coordination** | 校验/策略 | 监控联机单元（CPT）16 片预曝光 STK 水位与 PEB 热板就绪态，动态节流 Track 进片节拍 | 杜绝 Scanner 微停时已涂/已曝晶圆滞留 STK 触发 PED 超时锁死 |
| **Machine Dedication** | 约束/策略 | 支持严格单机绑定、2–4 机匹配子池与自由池化三级配置；严把首层入口在途负载均衡 | 兼顾套刻良率、APC 线程样本密度与单路径宕机排队风险 |

### 2.2 Reticle & Pod Management {#reticle}

光刻调度的最大结构差异在于 **Scanner + Reticle + Pod（E111 单罩盒 / E112 多罩盒 / E152 EUV 双层真空盒）** 双/三资源强耦合（详见 [辅助资源与污染隔离](../topics/support-resource.md)）。

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Reticle & Pod Availability** | 校验（P0） | 校验目标光罩及配套 Pod 在位、未被他机 E112 同盒连带锁定，核算精确搬运/冷区耦合 ETA | 杜绝“料到罩未到”假性 Idle 及多罩盒连带锁死冲突 |
| **Reticle Qualification (E109)** | 校验（P0） | 硬校验 `剩余可用曝光次数 ≥ 本批所需曝光数` 及 Haze 周期检视状态；逼近 `Warning` 触发错峰送检 | 彻底清零 `Inhibit Limit` 批中硬卡停机与雾化缺陷批量印毁 |
| **Cross-Tool Reticle Arbitration** | 策略（P2/P3） | 多机争抢同一唯一光罩时，按各机**除该罩外的可替代工作量**与瓶颈紧迫度裁定归属并锁定预约 | 防止高柔性机台抢走唯一光罩导致低柔性瓶颈机活活饿死 |
| **Reticle List Prefetch (IRL)** | 接口（Stage 4） | 联动 SEMI E87 完工预测，受 ARHS 运力阈值 $N_{\max}$ 节流提前 10–15 min 预取下一批光罩至 IRL | 将分钟级 Stocker 冷区耦合与 OHT 搬运隐藏在曝光期内，兑现 $\le 13\text{ s}$ 换罩 |
| **Reticle Change Optimization** | 策略（P3） | 以分钟交换比量化跨机搬罩时延、Stocker 热/冷区耦合成本与 ESD/碰撞隐性风险惩罚 | 在多品种混线厂压降无效搬罩与光罩库端口拥堵 |
| **Reticle Train (`SDA-F`)** | 策略（P3） | 同光罩批次在有界窗口内聚合连跑，并配置最大连跑上限与 P1/P2 急单打断护栏 | 摊薄换罩对准开销，同时防止其他急迫图层长期饥饿 |

### 2.3 Process Constraint {#process}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Recipe & Resist Shelf-Life Check** | 校验（P0） | 校验 Recipe/PPID 激活态、Track 光刻胶瓶在机剩余保质期/液位与批次属性一致性 | 防止未认证配方或超期变质光刻胶上机造成整批返工 |
| **APC / R2R & Thread Check** | 校验/策略 | 硬拦截 R2R APC `Block` 批次；在 P3 打分中引入 APC 线程样本新鲜度权重协同 Kalman 状态维护 | 防止套刻参数未收敛硬派，避免盲目打散批次稀释 APC 控制线程 |
| **Term-Interlock & SAW Trigger** | 校验（P0/P1） | 校验机台超期未跑该层互锁（Term-Interlock），触发时自动拆出 1 片 SAW 或结合 R2R 置信度豁免 | 守住长期未跑复机良率，同时减少不必要的实体 SAW 产能吞噬 |

### 2.4 Time Constraint {#time}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **PED Interlock Management** | 校验（P0） | 卡控曝光结束至 PEB 开始时限（联机 **<60 s**）；PEB 热板或后段机械手异常时立即阻断进曝光 | 防止化学放大胶光酸扩散与胺中和引发 T-topping 线宽畸变 |
| **Q-time Corridor Gating** | 校验/策略（P0/P1） | 贯通上游清洗→光刻→下游刻蚀/注入嵌套时间走廊（见 [Q-time 走廊](../topics/qtime-corridor.md)），实施入口限流与非线性救窗 | 杜绝明知下游 Etch/IMP 堵死仍盲目涂胶曝光酿成超窗返工/报废 |

### 2.5 Dispatch Optimization {#dispatch-opt}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Priority & Rework `Rw-DR`** | 策略（P2/P3） | 融合受配额管控的 Hot Lot、CR/Slack 交期松弛度、阶段目标及 Sha (2006) **`Rw-DR`** 返工母子批合批权重 | 统筹 18–50+ 层重入流，防止返工子批滞留拖垮母批合批交期 |
| **Track Thermal & Purge Setup Cost** | 策略（P3） | 将跨光刻胶/BARC 前段排空（**4–7 min**）与 Track 热板高低温非对称降温重稳折算为分钟交换比 | 避免 Track 热板高低温高频乒乓震荡与无谓排空损耗 |
| **Dedication Load Balancing** | 策略（P3） | 统筹绑定子池内当前队列 + 上游在途绑定 WIP + 机台可靠性健康度，在首层入口动态配平 | 根治“金机台排长队、同型邻机空转饿死”的绑定失衡 |
| **Large-Small-Large Interleaving** | 策略（P3） | 严禁连续派发 1–3 片小批（SAW / 工程批 / 返工拆批），强制夹在 25 片满盒大批之间穿插 | 借助 16 片 STK 缓冲吸收小批换罩/对准开销，消除 Scanner 流水线留白 |

### 2.6 Dispatch Execution {#dispatch-exec}

| 功能 | 类型 | 功能描述 | 解决什么问题 |
| :--- | :--- | :--- | :--- |
| **Paired Dispatch & Why-Not Log** | 接口（Stage 4） | 基于 SEMI E40/E94/E109 下发配对搬运与加工指令，全量落盘候选集过滤原因码与 RTS 偏离日志 | 支撑现场秒级诊断“为何未派”，并为 [APS/RTS/RTD 闭环](../method/aps-rts-rtd-loop.md) 提供反馈 |

---

## 3 六篇闭环分幅导航（`00` + `01~05`）

- **[00 · 工艺物理与机台机理](../basics/litho.md)** — 瑞利判据、狭缝扫描量纲闭合 WPH 方程、六大光源世代、Scanner+Track 硬件架构、EUV E152 双层盒与物理劣化机理
- **[01 · 八重约束与三资源模型](01-八重约束.md)** — 重入流、Scanner+Reticle+Pod（E111/E112/E152）三资源耦合、套刻绑定、剂量动态工时、Track 热板/排空非对称换型（纠偏伪“光罩升降温”）、嵌套 Timelink、返工与 E109 寿命模型
- **[02 · 核心难题：SAW、返工与线程](02-九类问题.md)** — 光罩锁死争抢、绑定配平、SAW 先导片解耦与 Park (2005) R2R 减免闭环、Sha (2006) `Rw-DR` 返工母子批合并、Kalman APC 防线程稀释、Hot Lot/规则库治理与非对称 RTS-RTD 耦合损失函数
- **[03 · L0–L5 谱系、Track 与光罩库](03-技术谱系.md)** — 全站统一 L0–L5 演进谱系、Scanner+Track 联机 4 批并发与 16 片 STK 防 PED 锁死（含时序拓扑 SVG）、ST Rousset 光罩库热/冷区双瓶颈与高混杂分水岭
- **[04 · 指标、落地路线与避坑](04-指标与避坑.md)** — SEMI E10/E79 OEE 六大损耗与 White Space 归因、五维验收 KPI、Shadow Mode 四阶段上线路线与 10 条一线量产避坑清单
- **[05 · 形式化打分与文献索引](05-形式化模型与文献.md)** — 修复三处致命 Bug 的分钟交换比派工伪代码与跨机争罩仲裁函数、三资源 CP-SAT 形式化模型及分级核验权威文献/SEMI 标准索引
