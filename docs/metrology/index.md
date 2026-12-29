---
title: "Metrology 量测区派工档案"
description: "半导体 300mm 晶圆厂量测与检测（Metrology & Inspection）区域 CIM/RTD 实时派工档案：双重身份信息瓶颈定位、Stage 1–4 共 15 项专有派工功能谱系及三篇深度分幅导航。"
doc_type: "zone_overview"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E30", "E40", "E79", "E87", "E90", "E94", "E116", "E120", "E125", "E132", "E133", "E134", "E142", "E157"]
lab: "metrology"
---

# Metrology 量测区派工档案

<div class="keyline" markdown>

**对 RTD 而言，Metrology（量测与检测）是全厂最具欺骗性的“信息瓶颈（Information Bottleneck）”与“周期时间隐形放大器”。** 它兼具双重身份：在物料流上是消耗机时与整盒 OHT 运力的**产能消费者**，在控制流上则是驱动光刻/刻蚀/CMP R2R 补偿与异常锁机的**控制数据生产者**。忽略第二重身份按普通 FIFO 排，一次几小时的量测排队就能放任千万美元级主工艺机持续“盲飞”产废。 <span class="badge badge--done">3.0</span>

</div>

> [!TIP] 前置工艺阅读（消除跨页重复）
> 本分幅专攻 **CIM/RTD 产能非线性核算、Kingman 过度抽检悖论、W@R + IS+IMM 动态跳检、分层 LIFO 防饥饿、VM + SEMI E133 闭环及 Tool Matching 软绑定溢出**。关于四类物理探针（CD-SEM/OCD/IBO/DBO/SE/XRR/皮秒超声/25 束 EBI）、2nm 套刻 `~1.0–1.5 nm` 预算与 TMU 方程、六大 300mm 原厂平台对比，统一收敛于底座篇 👉 **[00 · Metrology 量测与检测工艺基础](../basics/metrology.md)**。

---

## 1 调度问题形式化定位：五重耦合矛盾

在工业运筹建模中，量测区被定义为：**具有强服务时长异质性（跨机群差百倍、同机盒级差 10–30 倍）、内生可控到达率（Dynamic Skip-Lot / VM）、严格机台指纹匹配（Tool Matching）以及异质控制信息价值衰减（R2R Staleness / SAW / Q-time）的受控排队网络问题**：

| 核心矛盾维度 | 关键量化反差与证据等级 | 忽略它的直接后果 |
| :--- | :--- | :--- |
| **跨机群与同机 `10–30×` 耗时非线性** | 跨机群：SE 膜厚 **100–250+ WPH** vs BBP **1–3 min/片** vs 多束 EBI **4–6 min/片** <span class="ev ev--b">B 原厂规格</span>；**同台机**抽 2 片×9 点 vs 25 片×160 点全检整盒耗时相差 **10–30 倍** | 按“每日可测片数”排程必然系统性失真；插入两盒高密工程全检即可打爆全班队列 |
| **过度抽检反噬良率悖论** | 利用率越过 **80%–85%** 拐点后 Kingman 排队指数爆炸；回调至多 **5%** 利用率即可大幅砍掉停留延迟而几乎不增报废风险 <span class="ev ev--a">A 文献/SEMI</span> | 异常期一刀切拉高静态抽检冲破 90% 负载，抽检批苦等数小时导致上游持续“盲飞”，总报废不降反升 |
| **LIFO 最新反馈 vs 必检批饥饿** | 可跳监控批需测**最新出腔批（LIFO）**刷新 R2R；但不可跳过的 Inline 必检放行批若用纯 LIFO 将把旧批永久压死栈底 | 混用单一排队规则：用 FIFO 让 R2R 吃过期数据振荡，对必检批误用纯 LIFO 则引发旧批饥饿爆 Q-time |
| **Tool Matching vs 排队池撕裂** | **2nm 关键层套刻预算 `~1.0–1.5 nm`** <span class="ev ev--a">A 文献/SEMI</span>；硬绑定（Hard Dedication）将 $m$ 台池撕成孤立单机队列 | 硬绑定造成“1 台排死、邻台空转”；无 R2R `metrology_tool_id` 偏置补偿直接混跑则把机差当漂移反向误调 |
| **急批通胀与 Partial FOUP 搬运** | 特快批超 **16.7%** 时普通批 CT 恶化至百天量级 <span class="ev ev--c">C 案例/估算</span>；盒内仅抽 1–2 片仍须 OHT 往返搬运 **~8.5 kg** 整盒 FOUP | 特快道失控拖垮全厂交付方差；短作业过密未配 3-FOUP Pre-Staging 时瓶颈转移至端口换盒与天车阻塞 |

---

## 2 Metrology 专有派工功能谱系（Stage 1–4 共 15 项，严格对齐 P0–P4 仲裁漏斗）

> [!IMPORTANT] 标尺约定
> 厂商标准 RTD 在量测区通常仅含 5 项基线（前后量同机台、High WIP、复机 Monitor 优先、ProdLot 优先、Key Tool 优先）。本档案按执行流水线升级为 **Stage 1–4 四个功能阶段（共 15 项）**，括号内严格对应全站 **[P0–P4 派工仲裁序列](../common/index.md#p0p4-仲裁序列全站权威定义)**，绝不将 `P0–P3` 挪作阶段分组号。

| 功能阶段 | 条数 | 对应仲裁层级 | 核心职责边界 |
| :--- | :---: | :--- | :--- |
| **[Stage 1 · 物理准入、前后同机与校准健康过滤](#stage1)** | 3 | **P0 硬过滤** | Pre/Post 前后量强制同机、探针/光源/PR 资质准入、黄金标准片当班校准效期硬拦截 |
| **[Stage 2 · 濒危走廊救窗、瓶颈保供与受控特快道](#stage2)** | 4 | **P1 救窗 / P2 护瓶颈** | Q-time 濒危救窗与护航跳检（P1）、主检 OOS 异常阻断复检（P1）、SAW 先导片与 PM 控片 3-FOUP 特快口（P2）、`<3.7%–5%` 配额硬封顶 |
| **[Stage 3 · 盒级产能、W@R 跳检、分层 LIFO 与软绑定](#stage3)** | 5 | **P3 效率与信息打分（P4 决胜）** | 盒级 Recipe 精确工时与分层机动缓冲、IS+IMM 定向跳检、**可跳监控 LIFO vs 必检放行带老化加权排序**、软绑定阈值溢出、3-FOUP 预装盒 |
| **[Stage 4 · VM + E133 闭环、IM 降级与双轨 ADC](#stage4)** | 3 | **跨系统智能闭环接口** | VM（$R^2>0.95$）置信度门控 + 1%–5% 审计底线 + E133 同步、联机 IM 宕机 Ex-situ 自动降级、双通道 ADC 滤虚警锁上游 |

### Stage 1 · 物理准入、前后同机与校准健康过滤（对应 P0 硬过滤） {#stage1}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **Pre/Post Mandatory Same-Tool Lock** | 校验 | P0 硬性锁定同一批次的前测（Pre-Measurement）与后测（Post-Measurement）落入同一物理量测机台（厂商基线项） | 防止跨机硬件偏置淹没刻蚀/CMP 真实去除量差值 |
| **Probe & PR Recipe Portability Check** | 约束 | 按加速电压（100 V vs 60 kV）、波长波段及局部对准（PR）模板同步状态过滤合格机台 | 杜绝跨代错派及跨机照明未同步导致的 `PR_FAIL` 隐性停机 |
| **Golden Wafer Calibration Guard** | 校验 | 核验机台当班黄金标准片日检通过态与 TMU 残差；超差即自动 P0 隔离机台并按机群**错峰排程（Staggered Daily Check）** | 阻断带病量测机向 R2R 灌入毒化数据，消除交接班全机群同步脱机 |

### Stage 2 · 濒危走廊救窗、瓶颈保供与受控特快道（对应 P1 / P2） {#stage2}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **Q-Time Corridor Rescue & Skip-to-Protect（P1）** | 策略/校验 | 嵌在 Wet/Litho 硬走廊内的批次逼近红区时升至 **P1 救窗**；若属常规抽检批且 VM 高置信，自动触发**护航式跳检**保走廊不断裂 | 彻底封堵因量测站排队把刚洗完晶圆拖成超时重洗的“量测黑洞” |
| **Excursion OOS Review SEM Preempt（P1）** | 策略/接口 | 主检捕获疑似偏移超标（OOS）批次时，以 **P1 最高抢占级**直推 Review SEM 终审，确认属实毫秒级 Hold 批次并 Inhibit 上游腔 | 在分钟级斩断 3nm 单次漏过 5–20 批高达数百万美元的报废雪崩 |
| **SAW & Bottleneck PM Monitor Express（P2）** | 策略 | 先导片（SAW）与主瓶颈 PM 复机控片走 **P2 护瓶颈通道**，在 3-FOUP 机台保留 1 个特快口（Express Port）片间/批间零中断队首切入 | 压缩亿元级 EUV/刻蚀主瓶颈等先导或等复机控片的空转损失 |
| **Express Lane WIP Cap (`<3.7%–5%`)** | 约束 | 硬性封顶特快通道在制占比（`<3.7%–5%`）并推行先导片合并分组（Send-Ahead Grouping, SG） | 根治“急批通胀”令特快道瘫痪并把普通量产批周期方差拉爆 |

### Stage 3 · 盒级产能、W@R 跳检、分层 LIFO 与软绑定（对应 P3 打分） {#stage3}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **FOUP-Level Recipe Time & Tiered Flex Reserve** | 约束 | 按 $T_{\text{port}} + N_{\text{wafers}}(T_{\text{OH}} + N_{\text{sites}}T_{\text{MAM}})$ 精算盒级负荷，守 80%–85% 水位并**按稀缺 BBP/EBI 与常规膜厚站分层设定机动预留** | 根除“按片数估算产能”在 10–30× 盒级跨度下的排程崩塌 |
| **W@R Nonlinear Pool & IS+IMM Directed Skip** | 策略 | 实时维护上游机台未检风险片池 $W@R_r$；过载时运行 **IS+IMM** 锁定真绝对瓶颈机群，仅定向跳过低风险权重 $w_{r,l}$ 监控批 | 破解过度抽检反噬良率悖论，较传统均摊跳检减少 4.5%–13.5% 风险折损 <span class="ev ev--a">A 文献/SEMI</span> |
| **Split Queue Discipline: Monitor LIFO vs. Inline Aging** | 策略 | **严分两类队列**：① 可跳检纯监控采样批用 **LIFO** 取最新工艺反馈；② **不可跳过的 Inline 必检放行批严禁纯 LIFO**，改用带最大等待老化兜底与 Q-time 松弛度的加权紧急度排序（含 ProdLot/High WIP 保护） | 既让 R2R 拿到最新鲜反馈，又彻底封死 Inline 必检旧批被压在 LIFO 栈底无限饥饿爆窗的致命漏洞！ |
| **Soft Dedication with Context-Compensated Overflow** | 策略 | 关键套刻/CD 层默认派往黄金主选机；主选排队超阈值时自动溢出至匹配备机，并强制随 E133 携带 `metrology_tool_id` 偏置补偿 | 兼顾亚纳米机差一致性与多机池化低排队延迟 |
| **3-FOUP Multi-Port Pre-Staging** | 策略 | 利用 SEMI E87/E94 在腔内扫描当前盒时提前召唤下一盒至空闲端口完成扫槽待命 | 将 Partial FOUP 抽 1–2 片的 8.5 kg 整盒 OHT 交接开销 100% 隐藏 |

### Stage 4 · VM + E133 闭环、IM 降级与双轨 ADC（执行反馈接口） {#stage4}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **VM ($R^2>0.95$) Confidence-Gated SPO + E133** | 接口 | 经 SEMI EDA 采数输出 VM 预测与 RI/GSI（或 OGP/GRI）置信度；达准入门槛时跳检并按置信度折减增益灌入 E133 R2R，**死守 1%–5% 物理抽检审计底线** | 大幅卸载物理量测负荷并把反馈滞后压至秒级，同时严防耗材老化致模型静默失真 |
| **Integrated Metrology (IM) Ex-Situ Failover** | 接口 | 实时监听 CMP/刻蚀机嵌入式 IM 健康心跳；IM 故障瞬间自动 Bypass 切外部独立量测站兜底并重算产能扣减 | 杜绝紧凑联机传感器小故障锁死千万美元级主工艺机台 |
| **AI Pre-Filter + Dual-Track ADC Auto-Hold** | 接口 | 主检 KLARF 经机台端 AI 剥离 1,000:1 虚警，送 Review SEM 执行“监督分类 + 无监督新缺陷异常检测”双轨判异并联动 MES Hold | 保护极稀缺复检 SEM 产能，杜绝未知新型致命缺陷被误吞入虚报桶 |

---

## 3 分幅导航

- **[00 · Metrology 量测与检测工艺基础](../basics/metrology.md)** — 四类物理探针、ADI/AEI/API/ACI 与 BBP/25 束 EBI 分工、2nm `~1.0–1.5 nm` 套刻预算与 TMU 方程、跨机群 vs 同机 10–30× 盒级周期物理底座
- **[01 · 采样产能非线性、Kingman 过抽悖论与虚警治理](01-采样与产能陷阱.md)** — 盒级 MAM 产能核算与分层机动缓冲、**过抽排队爆炸 vs 欠抽 W@R 漏检双曲线博弈 SVG**、Partial FOUP 传输损耗与 `<5%` 特快配额、1,000:1 虚警过滤
- **[02 · W@R 动态抽检、分层 LIFO 防饥饿与 VM 闭环](02-W-at-R动态抽检与VM闭环.md)** — **可跳监控 LIFO vs 必检放行防饥饿严格二分法**、`W@R` 风险池 Schema、STMicroelectronics `IS+IMM` 分解步骤、Stand-Alone/IM/VM（RI/GSI/OGP，$R^2>0.95,\ \text{MAPE}<2\%$）+ E133 架构及 **70% Fab AI 缺陷检测停滞于 Pilot 的四大根因**
- **[03 · Tool Matching 软绑定、R2R 机差补偿与文献索引](03-ToolMatching与文献索引.md)** — 软绑定与阈值溢出（Overflow）状态机、R2R `metrology_tool_id` 机差上下文补偿方程、Golden Wafer 错峰轮检与双向隔离、8 维运营 KPI 基准表与 11 组权威顶刊/SEMI/KLARF 分级索引
- 跨区与方法论联动：[Q-time 走廊](../topics/qtime-corridor.md) · [规则库设计](../method/rule-library.md) · [指标体系](../method/metrics.md) · [APS / RTS / RTD 闭环](../method/aps-rts-rtd-loop.md)
