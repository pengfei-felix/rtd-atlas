---
title: "Clean / Wet 清洗区派工档案"
description: "半导体晶圆厂湿法清洗与刻蚀（Clean/Wet）区域 CIM/RTD 实时派工档案：内外耦合 p-batch + HSP + 槽液退化运筹定位、Stage 1–4 共 15 项专有派工功能谱系与分幅导航。"
doc_type: "zone_overview"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E79", "E87", "E94", "C30", "C90", "F63"]
lab: "clean"
---

# Clean / Wet 清洗区派工档案

<div class="keyline" markdown>

**清洗区本身不刻图形、不长介质，却扼守全厂一半以上的 Q-time 走廊入口，并叠加了全厂最棘手的“五级污染撕裂微池 + 看不见的槽液化学退化 + 外部组批与机内无等待机械臂（HSP）强耦合”。** 干燥出槽那一秒全厂走廊即刻读秒——盲目抢本区利用率洗太快会把在制品堆死在下游炉管门前，排慢了又让后三道区集体失血。 <span class="badge badge--done">3.0</span>

</div>

> [!TIP] 前置工艺阅读（消除跨页重复）
> 本分幅专攻 **CIM/RTD 槽液四段门控与机会换液、微池 Kingman 排队惩罚、无等待 HSP 内外耦合、异步 QMS 走廊门控及水化 KPI**。关于 SPM/SC-1/SC-2/DHF/热磷酸精确水解方程（生成 $(\text{NH}_4)_3\text{PO}_4$）、Young–Laplace 到超临界 $\text{CO}_2$ 干燥物理、Batch vs Single-Wafer 硬件对决及 ESHS 高温防爆沸红线，统一收敛于底座篇 👉 **[00 · Clean / Wet 湿法清洗工艺基础](../basics/clean.md)**。

---

## 1 调度问题形式化定位：五重结构性矛盾

在工业运筹学中，WET 区域是罕见的**“混合并行架构（Batch Wet Bench $\cup$ Multi-Chamber Spin Cleaner）+ 非线性化学寿命退化资源（Bath Life）+ 机内无等待机器人流水线（No-Wait HSP）+ 跨区递归时间窗门控”**复合系统：

| 核心矛盾维度 | 关键量化反差与证据等级 | 忽略它的直接后果 |
| :--- | :--- | :--- |
| **五级污染隔离撕裂排队池** | 五级污染带 + 4 路 CDS 管线将 20 台大池撕裂为 **2–4 台微型专机池**；85% 负载下微池排队较共享池暴增 **20+ 倍** <span class="ev ev--a">A 文献/SEMI</span> | 微池内 1 台换液或宕机瞬间抽走 25%–50% 产能；违规跨级回流一次即引发整线 10 ppt 金属污染停产 |
| **非线性 Bath 退化与换液空窗** | 100 °C 未补液 SPM 寿命 **~4 h**；165 °C 热磷酸受 **60–100 ppm 量产硅窗（>120 ppm 析硅红线）** 约束，换液升温润槽耗时 **1–4+ h** | 槽液末期跑关键层致 Haze/硅沉淀爆粒；夜间低谷盲换 SPM 空槽保温，早高峰前 $\text{H}_2\text{O}_2$ 已白白分解归零 |
| **外部组批 vs 机内无等待 HSP** | 批量槽单篮 **50–100 片（2–4 Lot）**，各酸槽提篮具严苛**无等待（No-Wait）**过刻红线；异构配方混灌引发龙门机械臂路权冲突 | 死等满批拖爆走廊余量；随机 FIFO 灌入异构配方导致多槽阻塞死锁或槽内晶圆超刻报废 |
| **WET-DIFF 批量错配与滑块陷阱** | 2–4 Lot 湿法槽向 4–6 Lot（100–150 片）长周期炉管供料，叠加 **1–8 h** 防氧化硬窗；商业现场常堆砌数千冲突权重陷入“滑块陷阱” <span class="ev ev--a">A 文献/SEMI</span> | 湿法局部满载实则制造炉前超时重洗洪峰；宕机或换产品时手工权重全面崩盘 |
| **单片多腔内瓶颈与兆声敏感禁入** | 24 腔单片机极短配方目录峰值 **1,200 WPH** <span class="ev ev--b">B 原厂规格</span>，但 30 min 热磷酸上限仅 **48 WPH**；脆弱 Fin/栅线开兆声即碎，跨药液切杯需额外冲杯 | 敏感图形误入兆声腔整批损毁；长刻蚀错派单片机压垮产能，或稀缺 $\text{scCO}_2$ 高压干燥腔堵塞导致液膜干涸倒塌 |

---

## 2 Clean / Wet 专有派工功能谱系（Stage 1–4 共 15 项，严格对齐 P0–P4 仲裁漏斗）

> [!IMPORTANT] 标尺约定
> 厂商基础 RTD 清单在 WET 区通常包含 5 项（`Wet Recipe 组合派活`、`Wet Form Batch`、`WET Batch Lot 连续派工`、`WET 瓶颈 Tank`、`GOI Lot`）。本档案将其升级为 **Stage 1–4 四个功能阶段（共 15 项）**，括号内严格对应全站 **[P0–P4 派工仲裁序列](../common/index.md#p0p4-仲裁序列全站权威定义)**，绝不将 `P0–P3` 挪作分组序号。

| 功能阶段 | 条数 | 对应仲裁层级 | 核心职责边界 |
| :--- | :---: | :--- | :--- |
| **[Stage 1 · 污染死锁、腔体管路与兆声准入](#stage1)** | 4 | **P0 硬过滤** | 五级洁净度死锁、CDS/Multi-Cup 化学分流、**兆声敏感层硬禁入**、批量槽酸槽组合兼容 |
| **[Stage 2 · 槽液寿命护栏与走廊门控救窗](#stage2)** | 4 | **P0 门控 / P1 救窗** | 三源最保守 RBL 硬校验、热磷酸硅浓度窗口与假片预置、虚拟 Pre-Gate + 异步 QMS 门控、已入环 QTCR 救窗（P1） |
| **[Stage 3 · 前瞻组批、HSP 成簇与跨架构分流](#stage3)** | 5 | **P2 急单 / P3 打分（P4 决胜）** | 急单/紧窗直切单片机快车道（P2）、BATC-II 欠载权衡、HSP 兼容簇与瓶颈槽保护、单腔同药液连跑、机会换液合并（P3） |
| **[Stage 4 · 测机穿插、Hoist 卡死熔断与厂务闭环](#stage4)** | 2 | **跨系统执行接口** | GOI/FML 测机批自动穿插、Hoist 卡死超刻自动 Hold + **即时释放下游炉管 Kanban 令牌** + UPW 降级联动 |

### Stage 1 · 污染死锁、腔体管路与兆声准入（对应 P0 硬过滤） {#stage1}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **5-Level Contamination Hard Block** | 校验 | 按 FEOL Ultra-Clean（$\le 10\text{ ppt}$）至 BEOL Cu / Backside 五级硬锁机台与 FOUP；仅允许高洁净向无金属次洁净受控单向借机（强绑复机湿洗控片） | 彻底阻断痕量金属与 Cu 反向回流前道栅氧 |
| **CDS Line & Multi-Cup Drain Match** | 约束 | 硬核验单片机各腔物理接入的 3–5 路药液干线、酸/碱/溶剂多层废液回收杯及 $\text{scCO}_2$ 干燥腔路由 | 防止同型号机台因管路或废液分流不匹配引发派工拒片或废液混排安全隐患 |
| **Megasonic-Free Sensitive Pattern Guard** | 校验 | 针对精细 EUV 栅线、高深宽比窄鳍片与悬空纳米片图层，P0 硬拦截开启兆声波或存在超声耦合的腔室/槽体，强制限定二流体软喷淋腔 | 根除兆声空化冲击波打断脆弱纳米图形的批量良率惨剧 |
| **Wet Recipe Tank Combination Check** | 约束 | 核验批量槽酸碱槽物理排列顺序与前序在槽批次的化学兼容性（禁止逆向回跳混排）（厂商基线项） | 消除跨槽酸雾交叉污染与龙门机械臂逆向死锁 |

### Stage 2 · 槽液寿命护栏与走廊门控救窗（对应 P0 门控 / P1 救窗） {#stage2}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **Tri-Source Conservative RBL Check** | 校验 | 同步采集时间寿命、片数寿命与在线浓度/颗粒读数取最保守值，P0 硬核验 $\text{RBL}_{\text{eff}} \ge t_{\text{immersion}} + t_{\text{buffer}}$；Fresh 段优先保留给关键栅前层 | 杜绝批次浸泡中途寿命归零拒片，及槽液末期 Haze/微粒污染关键层 |
| **Hot $\text{H}_3\text{PO}_4$ Si-Window & Dummy Pre-Stage** | 校验/接口 | 联锁在线硅分析仪守住 `60–100 ppm` 量产窗（硬锁 `<50 ppm` 未润槽与 `>120 ppm` 过饱和红线）；换液升温尾声提前召唤 OHT 送达润槽假片 | 根治“新酸欠硅咬伤底层 $\text{SiO}_2$”与“老酸超 120 ppm 背镀析硅爆片”双杀 |
| **Virtual Pre-Gate & Async QMS Gating** | 校验/接口 | 在进洗前设虚拟闸门，由异步 QMS（Kanban 令牌 / 滚动 MILP / RL）按炉管/外延可用窗口定量放行，“下游接不住绝不提前开洗” | 彻底跳出数千手工权重的滑块陷阱，将凑批等待留在未激活氧化窗的安全态 |
| **Dry-Complete Event QTCR Rescue（P1）** | 策略 | 直连 EAP `Dry_Complete` 事件起算走廊；已洗完濒危批次（或不可逆 Post-Metal Etch / Post-CMP 临期批）按 **QTCR** 跃升 **P1 救窗**并预锁下站 | 抢救因突发下游小故障濒临超窗的已暴露活性表面晶圆 |

### Stage 3 · 前瞻组批、HSP 成簇与跨架构分流（对应 P2 急单 / P3 打分） {#stage3}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **Batch / Single-Wafer Fast-Lane Split（P2/P3）** | 策略 | **P2 受控急单**、工程小批及 $<1\text{–}2\text{ h}$ 极紧窗批次自动路由至多腔单片清洗机快车道（零凑批等待）；10–30 min 长刻蚀与宽窗大宗批锁批量槽 | 发挥单片机零 BT 敏捷性与批量槽长刻蚀高吞吐/低水耗各自物理长板 |
| **Wet Form Batch & BATC-II Underfill Tradeoff** | 策略 | 批量槽结合上游在途 ETA 运行 **BATC-II** 权衡“立即欠载放行 vs 短等凑满 2–4 Lot”；WET-DIFF 预组批执行连续紧邻派工（基线项升级） | 贯彻“装不满可以走（损药水远轻于爆走廊）”，消除同炉子批分头出槽干等 |
| **HSP Recipe Clustering & Bottleneck Tank Guard** | 策略 | 将槽位序列与浸泡节拍相近的配方成簇连排以压缩 HSP 启动/收尾交叠损耗；锚定热磷酸槽与唯一干燥槽不 Idle（基线项升级） | 压降机内龙门机械臂路权冲突，避免异构混排把有效槽产打折 30%+ |
| **Cross-Chemical Cup-Rinse Minimization** | 策略 | 单片多腔机在同一通用腔室排程时优先同化学族连跑，减少跨酸/碱/溶剂切换时的 **Cross-Chemical Rinse** 冲杯与排风切换空耗 | 挽回高频短清洗配方下被冲杯动作隐性吃掉的 8%–15% 腔室节拍 |
| **Opportunity Dump & Fill Valley Merge** | 策略 | 槽液进入 Warning 段（30%→10%）时主动对齐 WIP 波谷或大波次走廊批到达前合并提前换液升温；严禁低谷过早换完 SPM 空槽热分解 | 消灭早高峰撞上 2 小时换液停机，杜绝双氧水夜间空烧浪费 |

### Stage 4 · 测机穿插、Hoist 卡死熔断与厂务闭环（执行反馈接口） {#stage4}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **GOI / FML Monitor Auto-Dispatch** | 接口 | 支持栅氧完整性（GOI）测机批、炉管单跑控片（FML）与换液复机颗粒/TXRF 控片自动穿插放行（厂商基线项） | 保障良率监控与复机闭环不被大宗量产无限期挤压 |
| **Hoist Jam Meltdown, Token Release & UPW Sync** | 接口 | 批量槽卡死/EMO 时 EAP 精确计秒自动 Hold 超刻批、锁机停派并**毫秒级释放下游炉管被占用的 Kanban 令牌**；厂务 UPW TOC/压差预警联动锁关键层 | 斩断“死批锁死活炉”二次全厂产能雪崩，拦截全厂级纯水微污染扩散 |

---

## 3 分幅导航

- **[00 · Clean / Wet 湿法清洗工艺基础](../basics/clean.md)** — SPM/SC1/SC2/DHF/热磷酸精确配平方程、60–100 ppm 量产硅窗 vs >120 ppm 析硅边界、UPW 18.18–18.2 MΩ·cm 极限、$\text{scCO}_2$ 干燥与 Batch/SW 硬件底座
- **[01 · Bath 寿命、微池排队、组批合流与 HSP 调度](01-bath寿命与合流.md)** — Bath 四段寿命与 Opportunity Dump & Fill 时序 SVG、五级污染撕裂 20→2 台微池的 Kingman 排队暴涨量化、跨药液冲杯与兆声禁入、Yang & Mönch 无等待 HSP 内外耦合与 Schema
- **[02 · Q-time 走廊起点与异步 QMS 双层门控](02-走廊起点.md)** — `Dry_Complete` 硬件级计时与重洗不重置铁律、异步 QMS（Kanban 偏移量 / MILP / RL）+ 秒级 QTCR 双层入口门控架构、90 万–240 万美元在槽货值 ESHS 防爆沸与令牌熔断状态机
- **[03 · 水化经济性、运营 KPI、SEMI 标准与文献索引](03-水化指标与文献索引.md)** — ~3,181 L/片 UPW 水足迹与 70%–92% 回用率经济账、92.5% 高负荷 X-Factor 与 E79 KPI 基准表、SEMI C 系列 / F63 / ASTM D5127 标准映射、避坑 Checklist 与 12 项分级权威文献索引
- 跨区与方法论联动：[Diffusion Q-time 联动](../diffusion/02-Qtime与温区.md) · [Q-time 走廊](../topics/qtime-corridor.md) · [辅助资源流转](../topics/support-resource.md) · [指标体系](../method/metrics.md) · [APS / RTS / RTD 闭环](../method/aps-rts-rtd-loop.md)
