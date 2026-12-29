---
title: "Diffusion 区派工档案"
description: "半导体晶圆厂扩散与热处理（Diffusion & Furnace）区域 CIM/RTD 实时派工档案：p-batch 运筹形式化定位、Stage 1–4 专有派工功能谱系、P0–P4 仲裁对齐与分幅导航。"
doc_type: "zone_overview"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E40", "E79", "E87", "E90", "E94"]
lab: "diffusion"
---

# Diffusion 区派工档案

<div class="keyline" markdown>

**对 RTD 而言，Diffusion（扩散与炉管，DIFF）的核心不是“派哪台炉”，而是“这一炉该不该现在开、带谁一起开、按什么温度顺序开”。** 立式炉管单步耗时 4–12 小时、满载 100–150 片、进舟后严格不可抢占；开错一炉的代价不会立刻暴露，而是在几小时后演变为产能悬崖、Pre-Clean Q-time 爆窗与下游出炉波峰。 <span class="badge badge--done">3.0</span>

</div>

> [!TIP] 前置工艺阅读（消除跨页重复）
> 本分幅专攻 **CIM/RTD 批处理组炉算法（SRB/DBH/NACH/DJAH）、Wet-Diff 跨区门控、温区阶梯 Campaign、Boat/Tube 数据契约与出炉削峰**。关于热氧化（Deal–Grove 与 Massoud 修正）、Fick 热预算积分、立式炉管/Batch ALD/HPA/RTP 硬件谱系及滑移位错机理，统一收敛于底座篇 👉 **[00 · Diffusion 扩散与热处理工艺基础](../basics/diffusion.md)**。

---

## 1 调度问题形式化定位：$P_m \mid s_{fg}, r_j, \text{p-batch}(b \le C), \text{incompatible}, \text{q-time} \mid \gamma$

在半导体运筹学（Graham 三元组，参见 Fowler & Mönch 2022 *EJOR* 综述 <span class="ev ev--a">A 文献/SEMI</span>）中，立式炉管群被严格建模为**带动态到达预测（$r_j$）、不相容工艺族（Incompatible Families）、非对称序列相关温区换型（$s_{fg} \neq s_{gf}$）、辅助舟具/膜厚预算及跨站硬时间窗（Q-time）的非同构并行批处理机调度问题**（强 NP-hard）。其五大结构性矛盾决定了单批串行通用规则在 DIFF 区必然失效：

| 核心矛盾维度 | 关键量化反差与证据等级 | 忽略它的直接后果 |
| :--- | :--- | :--- |
| **满批率 vs 周期拐点反转** | 负载 ≤80% 时强制满批平均 CT 比贪心高近 **70%**；负载 >80% 后滥开半炉迅速撞上 Kingman 曲棍球杆悬崖 <span class="ev ev--c">C 案例/估算</span> | “唯满批率论”在低负载拖死周期，高负载滥开半炉又永久销毁空槽产能 |
| **Pre-Clean Q-time 倒计时** | DHF 水洗后前窗仅 **2–4 h**（超敏感界面 15–60 min）<span class="ev ev--d">D 厂内标定</span>，而凑批等待叠加炉程长达 **4–12 h** | 清洗端盲目推货，已洗晶圆在炉前等凑批中直接自然氧化超窗重洗或报废 |
| **非对称温区热惯性** | 650→1,000 °C 升温需 **47–92 min**，但 1,000→650 °C 受 1–3 °C/min 防滑移约束需 **2–3+ h** <span class="ev ev--a">A 文献/SEMI</span> | 温区“乒乓震荡”把数小时有效炉时白白消耗在空管升降温上（[机理回链](../basics/diffusion.md#thermal-asymmetry)） |
| **117 槽编排与双舟提前锁批** | 物理舟须补齐端头/补空 Filler 与三点 Monitor；双舟平台须在当前炉出舟前 **60–80 min 提前锁批** <span class="ev ev--b">B 原厂规格</span> | 炉管空闲却缺合格舟/挡控片而假空闲；双舟装片中途强插急单引发高风险退舟 |
| **4–6 FOUP 出炉波峰与清管共振** | 单炉卸舟瞬间倾倒 **100–150 片**；LPCVD 累积膜厚触顶触发 $\text{ClF}_3/\text{NF}_3$ 清管，多炉共振致半天断流 | 多炉同步出炉击穿下游量测/清洗与 OHT 天车；多管同步清管制造同配方产能真空 |

---

## 2 DIFF 专有派工功能谱系（Stage 1–4 共 15 项，严格对齐 P0–P4 仲裁漏斗）

> [!IMPORTANT] 标尺约定
> 下表按派工引擎执行流水线划分为 **Stage 1–4 四个功能阶段**；括号内标注其对应的全站唯一 **[P0–P4 五级派工仲裁层级](../common/index.md#p0p4-仲裁序列全站权威定义)**（P0 硬过滤 / P1 救窗 / P2 受控战略急单 / P3 效率优化打分 / P4 平局决胜），绝不混用编号。

| 功能阶段 | 条数 | 对应仲裁层级 | 核心职责边界 |
| :--- | :---: | :--- | :--- |
| **[Stage 1 · 炉管、舟具与时间窗硬可行性](#stage1)** | 5 | **P0 硬过滤** | 工艺族相容性、Zone Inhibit、Boat/Filler/Monitor 库存寿命、累积膜厚上限及上游进洗门控 |
| **[Stage 2 · 濒危救窗与受控急单拼炉](#stage2)** | 2 | **P1 救窗 / P2 急单** | CQT 红区最高抢救（P1）、Super Hot 受控提权与同族普通批强制搭便车拼炉（P2） |
| **[Stage 3 · 前瞻组炉、温区阶梯与削峰优化](#stage3)** | 6 | **P3 效率打分（P4 决胜）** | DBH/NACH/DJAH 动态开炉等待、多因子批打分、专机优先、锯齿温区阶梯、出炉与清管错峰 |
| **[Stage 4 · 虚拟预组批、双舟锁批与人机协同](#stage4)** | 2 | **跨系统执行接口** | Wet-Diff 虚拟预组批 + GEM300 双舟提前锁批备料、工程试片 Manual Batch 受控接管 |

### Stage 1 · 炉管、舟具与时间窗硬可行性（对应 P0 硬过滤） {#stage1}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **Recipe Family (`Batch_ID`) & Zone Inhibit 校验** | 约束 | 严格按经工艺签核的 `Batch_ID` 热预算曲线与气氛过滤可同炉批次，硬核验温区禁用（Zone Inhibit）与 HPA 高压联锁 | 杜绝异构热曲线误混炉或忽视温区禁用导致整炉 150 片报废 |
| **Boat / Filler / Monitor 库存与寿命校验** | 约束 | 派工前同步校验石英/SiC 舟材质与洁净态、内部缓存架（10–22 FOUP）Filler 与三点 Monitor 可用片数及复用上限 | 消灭“炉管 Idle 但无合格挡控片/舟具”导致的假性派工挂死 |
| **LPCVD / Batch ALD 剩余累积膜厚硬卡控** | 校验 | 实时比对 `max_dep_budget_nm - cum_dep_nm ≥ next_recipe_dep_nm`，余额不足硬性阻断并转入原位干法清管 | 防止高应力膜（如 1,000+ MPa SiN）在批中超限剥落引发灾难性爆粒 |
| **Process vs. Multi-Stage Q-time 可行性核验** | 校验 | 对单段 `Wet → Diff` 及串联 `Wet → Diff 1 → Diff 2/RTP` 联合核算预计排队与炉程，不可行批次严禁盲目放行入环 | 拦截“第一段合规、第二段必爆”的串联隐蔽超时 |
| **DBCTC 上游 WET 进洗闸门（WIP Cap）** | 校验 | 当目标炉群前已形成 ≥2 个预组批（或受控 WIP 达上限 $S_i$）时，反向锁死 Wet Bench 该族进洗资格 | 让在制品停留在未激活自然氧化计时的安全待洗态 |

### Stage 2 · 濒危救窗与受控急单拼炉（对应 P1 救窗 / P2 急单） {#stage2}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **CQT 红区救窗抢占与跨管重路由（P1）** | 策略 | 已洗完批次剩余 Q-time 跌入红区（CQT）时触发 **P1 级抢救**，压制温区 Campaign 与 MBS 下限，抢占最早可用兼容管开炉 | 炉管突发宕机后抢救高货值裸硅批次免于超时重洗或硅损报废 |
| **Super Hot / Hot Lot 分级与强制拼炉（P2）** | 策略 | **P2 级**急单严守双舟已装片不可逆边界；开炉时**强制将同族普通在队批搭便车（Piggybacking）填满剩余空槽**；普通 Hot 分流 Mini-Batch 炉 | 杜绝 1 个 25 片急单独占 150 片大炉长达 8 小时、白白销毁 83.3% 有效产能 |

### Stage 3 · 前瞻组炉、温区阶梯与削峰优化（对应 P3 交换比打分） {#stage3}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **动态组炉阈值与前瞻等待（DBH / NACH / DJAH）** | 策略 | 随炉群实时负载动态调节 MBS 与最大等待上限（MWT），结合上游近未来到达预测评估“立刻不满批开 vs 短等凑批”净收益 | 替代静态满批死等，兼顾 ≤80% 低负载短周期与 >80% 高负载产能保护 |
| **专机优先与最大化 Layout 组批** | 策略 | 多管可用时严格遵循 **Least-Flexible Tube First** 先派窄认证专管；依据 MES Layout Recipe 优选装载率最高的批组合 | 保护多温区通用灵活炉管，减少残盒碎片化损耗 |
| **多目标批次交换比打分（Batch Score / BATC）** | 策略 | 在 P3 层综合 Q-time 黄区余量、BATC 交期紧迫度、满批率、温区切换损耗与下游波峰惩罚；同分由 **P4（最早入站 FIFO）** 决胜 | 消除人工拍脑袋排序，实现吞吐、交期与换型的可解释帕累托权衡 |
| **Temperature Ladder 锯齿温区阶梯排序** | 策略 | 同温 Campaign 连跑优先；跨温区按 `650→800→950→1,050 °C` 单调阶梯攀升后集中一次降温，同步 MBTC 非对称矩阵 | 每少一次跨温区往返即直接挽回 **2–3 小时** 有效炉管机时 |
| **LPCVD 薄膜收尾与多炉清管错峰（Staggering）** | 策略 | 累积膜厚余额偏小时优先指派薄膜配方“吃干榨净”；主动错开并行同类炉管的干法清管与离线拆管湿洗时间窗 | 避免过早清管浪费预算，根除多管同日触顶清管引发的产能断崖 |
| **同配方最小开炉间隔与下游出炉削峰** | 策略 | 设定并行同配方炉管最小错峰开炉间隔，开炉前校验 `projected_out_time` 时刻下游 Metrology/Clean 与 OHT 承接负荷 | 削平 8–12 FOUP（200–300 片）同步倾倒造成的库存气泡与天车拥堵 |

### Stage 4 · 虚拟预组批、双舟锁批与人机协同（执行闭环接口） {#stage4}

| 功能项 | 类型 | 工程描述 | 解决的现场痛点 |
| :--- | :--- | :--- | :--- |
| **Wet-Diff 虚拟预组批（NACH+/NARCH）与双舟预备料** | 接口 | 在清洗上游预先编组 4–6 Lot 虚拟批并倒推 JIT 进洗时刻；在当前炉完工前提前触发双舟锁批与 GEM300（E87/E40/E94）缓存架备料 | 对齐多槽清洗流水节拍与双舟交替节拍，将机械装卸耗时 100% 隐藏 |
| **Manual Batch 工程组批受控接管** | 接口 | 支持 PIE/产线针对特种实验片、新工艺润管验证手工锁定组批方案与指定槽位，经 P0 安全校验后优先下发 | 为研发试片与工程验证保留安全防呆的人机协同通道 |

---

## 3 分幅导航

- **[00 · Diffusion 扩散与热处理工艺基础](../basics/diffusion.md)** — 热氧化（Deal–Grove + Massoud 薄氧修正）、Fick 热预算、LPCVD/Batch ALD/HPA/RTP 机群对比、117 槽石英舟与滑移位错物理底座
- **[01 · 组炉与 SRB / Look-Ahead 算法](01-组炉与SRB.md)** — SRB 现场与学术三重语义厘清、80% 负载反转曲线与 DBH 面积博弈 SVG、NACH 多族 WSPT 选族、多机 DJAH、定时开炉对比与 P1/P2 急单拼炉铁律
- **[02 · Q-time 联动与温区阶梯 Campaign](02-Qtime与温区.md)** — DBCTC 门控与 NACH+/NARCH 虚拟合批数学判据、串联 Q-time 预算分配、非对称温区换型 Schema 与黄区优雅破 Campaign 状态机
- **[03 · Boat 槽位映射、双舟锁批与出炉波峰](03-Boat与出炉波峰.md)** — 117 槽 Boat Map 轴向剖面 SVG、`tube_state` / `batch_recipe_family` / `dual_boat_commit_state` / 膜厚预算 Schema、Batch ALD 与 HPA 调度差异、下游削峰模型
- **[04 · Diffusion 避坑清单、运营 KPI 与权威文献索引](04-避坑清单.md)** — 8 大一线踩坑复盘（含 GF 案例）、APS+RTS+RTD 双层解耦、7 维运营 KPI 制衡表、上线 Checklist 与 14 项分级权威文献/SEMI 标准索引
- 跨区与方法论联动：[Q-time 走廊](../topics/qtime-corridor.md) · [辅助资源流转](../topics/support-resource.md) · [规则库设计](../method/rule-library.md) · [指标体系](../method/metrics.md) · [APS / RTS / RTD 闭环](../method/aps-rts-rtd-loop.md)
