---
title: "Implant 区派工档案"
description: "半导体晶圆厂离子注入（IMP）区域 CIM/RTD 实时派工档案：非等同并行机 s-batch 问题定位、Stage 1–4 共 18 项专有派工功能谱系（含 Cryo/Hot 卡盘温控与 Chain Implant）及分幅导航。"
doc_type: "zone_overview"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E79", "E87", "E90", "E94"]
lab: "implant"
---

# Implant 区派工档案

<div class="keyline" markdown>

**对 RTD 而言，Implant（离子注入，IMP）是晶圆厂中最典型的“~60 次高频重入、强异构并行机、多层级非对称换型（调束 / 换气 / 蒸发炉 / 卡盘变温）且受物理耗材寿命约束”的复合瓶颈区。** 它的核心矛盾不是机台空不空，而是**该不该切**——在“保有效产能（省 Setup / 护级联 / 稳温区）”与“保全局交付（Q-time / Chain 不断链 / Hot Lot / OTD）”之间做实时动态权衡。 <span class="badge badge--done">3.0</span>

</div>

> [!TIP] 前置工艺阅读（消除跨页重复）
> 本分幅聚焦 **CIM/RTD 约束建模、物种/温控换型算法、Chain Implant 协同、污染硬过滤、耗材闭环与落地治理**。关于 CMOS 屏氧/光刻整合位置、Child–Langmuir（$\text{mA/cm}^2$）与 WPH 第一性物理方程、HC/MC/HE 机台谱系、钨-卤素循环与厚胶放气机理，统一收敛于底座篇 👉 **[00 · Implant 离子注入工艺基础](../basics/implant.md)**。

---

## 1 调度问题形式化定位：$R_m \mid s_{ij}, r_j, \text{s-batch}(l_f, u_f), \text{aux-life}, \text{chains} \mid \sum w_j T_j$

在半导体调度理论中，IMP 区域被严格形式化为：**带非对称序列相关换型（含物种、固态蒸发炉与卡盘温区）、稀疏机台准入（$R_m$ 无关并行机）、串行家族成批上下界（Serial-Batch $l_f \le |B_f| \le u_f$）、单掩膜链式工序（Chain Precedence）及离子源退化寿命约束的多目标调度问题**。

| 核心矛盾维度 | 关键量化反差与证据等级 | 忽略它的直接后果 |
| :--- | :--- | :--- |
| **加工 vs 多维换型严重倒挂** | MC 单批仅 **3.6–8.0 min**；气态跨物种换型 **20–30+ min** <span class="ev ev--a">A 文献/SEMI</span>，切固态蒸发炉 **1–2 h**，**Cryo(-100 °C) ↔ RT ↔ Hot(300–650 °C) 卡盘热整定达 1–3 h** <span class="ev ev--b">B 原厂规格</span> | 无序切换直接吞噬机群 30%–50%+ 的有效产出，跨温区乒乓震荡更可令先进 HC/MC 机台半班零产出 |
| **强异构与稀缺能力挤占** | HC / MC / HE 三大机群难互替；同群内亦受气柜/蒸发炉端口、Cryo/Hot ESC、EPM 滤波与角度精度切割 | 稀缺高能机、低温/高温卡盘专机与多气源全能机被普通室温层占满，关键层与冷门物种排长队 |
| **交叉污染硬物理红线** | $\text{BF}_2^+/\text{Mo}^{++}$ 质量重叠与腔壁异号应力膜剥落；前道金属红线 `< 10⁹–10¹⁰ atoms/cm²` <span class="ev ev--b">B 原厂规格</span> | 若把污染禁切做成软打分权重，一旦急单权重拉高冲破防线即酿成整批报废事故 |
| **源末期击穿与厚胶放气漂移** | IHC 源末期阴极击穿致 **6–8 h UDT** + 半片报废；厚胶放气降流（25→10 mA）令单批从 **18.6 min 飙至 41.9 min** <span class="ev ev--a">A 文献/SEMI</span> | 静态裸片理论 WPH 排程全面失真，下游去胶/RTA 预约崩塌且高价值批次批中受损 |
| **单光罩 Chain 断链与冷门饥饿** | 单掩膜 2–4 步串联注入中途断链久置易致碳化胶壳吸潮开裂；过度省换型又放大 In/Sb/Ge 等待方差 | 局部 `Setup Ratio` 报表漂亮，全厂 OTD 交期标准差与去胶返工缺陷率双双恶化 |

---

## 2 IMP 专有派工功能谱系（Stage 1–4 共 18 项，严格对齐 P0–P4 仲裁漏斗）

> [!IMPORTANT] 标尺约定
> 商业 RTD 标准模板在 IMP 区通常仅含 3 项基线（`Train Limit`、`Recipe Group`、`Setup Cost`）。面向 300 mm 先进节点的工业级引擎按执行流水线划分为 **Stage 1–4 四个功能阶段（共 18 项）**，括号内严格映射全站唯一 **[P0–P4 派工仲裁序列](../common/index.md#p0p4-仲裁序列全站权威定义)**，绝不将 `P0–P3` 挪作阶段分组号。

| 功能阶段 | 条数 | 对应仲裁层级 | 核心职责边界 |
| :--- | :---: | :--- | :--- |
| **[Stage 1 · 稀疏准入、温控资质与污染硬边界](#stage1)** | 6 | **P0 硬过滤** | 机群/角度/气源/蒸发炉准入、Cryo/Hot 卡盘资质、Pcomp 放气准入、硬禁切、Ar 清腔与最长连跑硬顶 |
| **[Stage 2 · 源寿命、前后窗与链式注入护栏](#stage2)** | 5 | **P0/P1 护栏与救窗** | 源末期防击穿软/硬锁、JAMP-wS 换源合并、前后 Q-time 门控与救窗、Chain 串联不断链、控片穿插 |
| **[Stage 3 · 多维换型、温区 Campaign 与多目标排序](#stage3)** | 5 | **P2 急单 / P3 打分（P4 决胜）** | 受控急单最小扰动选机（P2）、物种+温区多维换型矩阵与级联计价、s-Batch $(l_f, u_f)$、稀缺机保护、ATCSR/CP 排程（P3） |
| **[Stage 4 · EAP 实时束流与 FDC/APC 闭环](#stage4)** | 2 | **跨系统执行接口** | EAP 厚胶放气降流 ETA 动态重算、FDC/APC 毫秒级锁机与 CBM/VM 联动 |

### Stage 1 · 稀疏准入、温控资质与污染硬边界（对应 P0 硬过滤） {#stage1}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **Recipe Group & Beamline Qualification** | 约束 | 按机台挂载特气/固态蒸发炉端口、能量/价态、EPM 滤波、角度闭环精度与 MES 签核矩阵硬过滤（厂商基线项） | 杜绝错派至未挂载气源或角度/能量纯度不达标的机台 |
| **Chuck Thermal Capability (`Cryo / RT / Hot`)** | 约束 | 硬校验机台静电卡盘硬件配置（-100 °C Cryo ESC、室温 ESC、或 300–650 °C Hot/SiC ESC）及冷阱再生可用态 | 防止低温非晶化或高温晶格保形配方派往无对应温控硬件的机台 |
| **Outgassing & Pcomp Capability Match** | 约束 | 将厚光刻胶高放气层（`is_high_outgassing`）强制限定于具备高抽速低温泵与 Pcomp 压力补偿认证的机台 | 防止靶室气压突破 $3.0\times 10^{-5}\text{ Torr}$ 无漂移红线引发剂量失控 |
| **Hard Species Block (`Not Allowed`)** | 校验 | 查非对称 From-To 污染矩阵，高危跨物种组合在 P0 阶段布尔剔除（严禁降级为打分惩罚项） | 根绝 $\text{BF}_2^+/\text{Mo}^{++}$ 重叠及异型重金属残留交叉污染事故 |
| **Inert Ar Clean & Re-reservation Cooldown** | 校验 | 硬核验旧物种卸载后惰性 **Ar** 清腔规定时长及同物种重预约防抖冷却时间 | 防止清腔未满即上片致记忆污染，抑制双物种高频乒乓抖动 |
| **Train Limit / Max Species Runtime** | 约束 | 累计同物种净束流运行片数/时长（扣除 Ar 闲置暂停期），触顶强制切出清腔或维护（厂商基线项） | 阻断含氟物种超长连跑诱发钨-卤素源击穿与腔壁沉积剥落爆粒 |

### Stage 2 · 源寿命、前后窗与链式注入护栏（对应 P0/P1 护栏与救窗） {#stage2}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **Source & Vaporizer Life Soft/Hard-Lock** | 校验 | 联动 Usage-Based PM：离子源或蒸发炉坩埚残余寿命不足以覆盖整批束流时硬拒；末期缓冲区禁派 30–40 min 长批与急单 | 杜绝高货值 300 mm 晶圆批中阴极击穿停机（UDT）产生半片剂量报废 |
| **JAMP-wS PM & Thermal Regen Merge** | 策略 | 源寿命临期（或 Cryo 卡盘临近除霜再生）且当前物种/温区 WIP 恰好跑空时，主动提前合并换源 PM 与跨物种/跨温切换 | 将“换源/除霜复机”与“跨物种清腔/变温”二合一，消除重复停机窗 |
| **Pre/Post Q-time Corridor Gating & Rescue** | 校验/策略 | 协同显影后防胶形变前窗、无胶屏氧洁净前窗与下游碳化壳去胶/Spike RTA 后窗；入口限流防堵，濒危红区触发 **P1 救窗** | 避免盲目开跑后在下游去胶/退火站超窗结壳难剥或 TED 扩散失控 |
| **Chain Implant Anti-Breakage Guard** | 策略/约束 | 同机多步链式注入打包为原子复合任务连续执行；跨机群链式注入（如 `HE → MC`）提前预约下站同物种就绪机，防中途断链 | 防止单掩膜多步注入中途滞留导致交联碳化胶层开裂脱落 |
| **Monitor Wafer Buffer Window Insertion** | 策略 | 将定期控片软到期窗 `[due - W_buf, due]` 纳入排程，优先穿插进自然换型/润腔空隙，临近硬锁线自动升至 **P1** | 防止控片超期引发 MES 自动锁死量产配方，同时避免无谓腰斩连跑 |

### Stage 3 · 多维换型、温区 Campaign 与多目标排序（对应 P2 急单 / P3 打分） {#stage3}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **Controlled Hot Lot Min-Disruption Routing（P2）** | 策略 | **P2 受控急单**（严控 2%–3% 配额）优先路由至已加载同物种同温区机台；必须换源时精算双向恢复代价，选最小扰动非稀缺机 | 避免 1 批急单贸然打断 Cryo/MC 高效连跑造成数小时双向恢复黑洞 |
| **Multi-Tier Asymmetric Setup & Thermal Matrix** | 策略 | 在 `(ChuckTemp, SourceType, Species, Charge, Energy)` 五维状态空间计价（调束 <3m / 换气 30m / 蒸发炉 1–2h / 卡盘变温 1–3h）并叠加级联排空耗时 | 保护单片级联不断流，严防算法把 2 小时卡盘变温与 3 分钟同源调束等量齐观 |
| **Two-Level Campaign / s-Batch ($l_f, u_f$)** | 策略 | 外层按**卡盘温区与固态炉**做班次/日级大 Campaign（Dynamic Dedication），内层按气态物种设最小连跑批数 $l_f$ 与上限 $u_f$ | 从根源驯服 MC 换型放大器效应与 Cryo/Hot 卡盘 1–3 h 热整定巨损 |
| **Least-Flexible & Scarce Tool Protection** | 策略 | 依据 `scarcity_index` 先派窄能力专机，保护 HE 高能机、Cryo/Hot 温控机与大倾角全能机；受控降级严设单批时长上限且禁换物种/温区 | 防止昂贵稀缺机台被普通室温低要求批次锁死 |
| **Weighted Cost / ATCSR / Rolling-Horizon CP** | 策略 | P3 层融合交期松弛度、多维 Setup 惩罚、软禁切与等待老化防饥饿（`max. WaitTime`）；瓶颈群演进至高频滚动 CP 全局优化，P4 以 FIFO 决胜 | 平衡局部 OEE 与全厂 OTD 标准差，保障 In/Sb/Ge 等冷门物种不饿死 |

### Stage 4 · EAP 实时束流与 FDC/APC 闭环（执行反馈接口） {#stage4}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **EAP Real-Time Beam Derating ETA Sync** | 接口 | 实时订阅 EAP 靶室气压与束流比（`I_actual / I_nominal < 0.85`），动态重算放气降流批次完工时刻与级联排空秒数 | 消除裸片理论 WPH 与厚胶降流实测的 2.2 倍偏差，实时刷新下游预约 |
| **FDC / APC Auto-Hold & CBM / VM Closed-Loop** | 接口 | 接收 FDC 微电弧/闪断/剂量异常毫秒级锁机重路由；接入 CBM 源劣化寿命动态修正与 VM 虚拟量测控片减负 | 阻断良率逃逸雪崩，将非计划阴极击穿 UDT 转化为计划内合并维护 |

---

## 3 分幅导航

- **[00 · Implant 离子注入工艺基础](../basics/implant.md)** — CMOS 屏氧/光刻整合微循环、Child–Langmuir（$\text{mA/cm}^2$）与第一性 WPH 方程、HC/MC/HE 与 Cryo/Hot 硬件谱系、劣化机理底座
- **[01 · 七重约束结构与 RTD 数据模型](01-约束体系与数据模型.md)** — 运筹形式化定义、七重约束映射、WSC 2017 五类物种字典及含 `chuck_temp_mode` / `vaporizer` / `chain_implant` 的核心 Schema
- **[02 · Setup Family、温控/蒸发炉换型与派工算法](02-换型优化与派工算法.md)** — 五级换型拆解（含 Cryo/Hot 卡盘 1–3 h 热整定矩阵与固态蒸发炉）、Chain Implant 不断链协同、四大工程机制与 WSC/ATCSR/CP 算法
- **[03 · 稀疏准入、污染硬过滤与稀缺机保护](03-异构机群与污染隔离.md)** — P0 污染与温控硬过滤、电子化 Override `valid_until` 治理、`scarcity_index` 稀缺机保护状态机与双层动态专机化
- **[04 · 异常工况、耗材寿命与 FDC/APC 闭环](04-异常工况与耗材闭环.md)** — 离子源/蒸发炉末期软锁与 JAMP-wS、Cryo 冷阱再生与链式断链逃生、厚胶放气降流实时重算、NPW 穿插与 FDC/CBM/VM 闭环
- **[05 · 前后窗口、指标体系、L0–L4 演进与避坑](05-前后窗口与落地路线.md)** — 真实 Pre/Post-Implant 与 Chain 走廊限流、SEMI E10/E79 与功能利用率看板、L0–L4 成熟度路线图、避坑与验收清单
- **[06 · Implant 权威参考与分级文献索引](06-权威参考与文献索引.md)** — 全量标注 `ev--a` 至 `ev--c` 证据徽章的 IEEE TSM / WSC 论文、SMT2020 基准、arXiv 预印本声明、SEMI 标准与原厂白皮书索引
- 跨区与方法论联动：[Q-time 走廊](../topics/qtime-corridor.md) · [辅助资源流转](../topics/support-resource.md) · [规则库设计](../method/rule-library.md) · [指标体系](../method/metrics.md) · [APS / RTS / RTD 闭环](../method/aps-rts-rtd-loop.md)
