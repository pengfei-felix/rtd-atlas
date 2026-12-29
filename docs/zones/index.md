---
title: 区域总览
description: 半导体前道九大制造区域流传拓扑、派工角色分工与 140 项区域专有派工功能（叠加通用层 57 项共 197 项）全景导航。
doc_type: "foundation"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: false
wafer_scope: "200mm/300mm"
semi_standards: ["E10", "E40", "E87", "E90", "E94", "E109", "E116", "E157"]
---

# 区域派工档案 · 总览

<div class="keyline" markdown>

**九个区不是九段并列的工序。** 晶圆在一条单层循环上反复重入穿行，同一片要回到光刻与刻蚀数十次；另外三个区不在主价值环上，却分别卡着全厂的**时间走廊起点（Clean）、参数放行闭环（Metrology）与载具物流命脉（Sorter/Stocker）**。全站共提炼 **通用层 57 项 + 九区专有 140 项 = 197 项**工业级 RTD 功能谱系。

</div>

## 区域流传关系

按一层典型 300mm 先进工艺走一遍，六个主线区首尾相接，随后回到起点进入下一层循环：

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>Litho</strong><span class="zf-meta">Lot+Reticle→CPT</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>Etch</strong><span class="zf-meta">Lot→Chamber</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>Implant</strong><span class="zf-meta">s-Batch→Tool</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>Diffusion</strong><span class="zf-meta">p-Batch→Tube</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>TF</strong><span class="zf-meta">Lot→Topo-Chamber</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>CMP</strong><span class="zf-meta">Lot→Platen+R2R</span></div>
  </div>
  <div class="flowloop-return">↩ 下一层光罩循环（先进逻辑/存储重入 40–100 层），再次回到 Litho</div>
</div>

<div class="rtd-strip" markdown>

<span>贯穿全程</span> **Clean / Wet** —— 不是孤立一站，而是几乎每道关键工序前后的必经闸口：进炉前洗、刻蚀后洗、研磨后洗。全厂过半 Q-time 走廊在晶圆干燥出槽那一刻开始倒计时。  
<span>控制挂点</span> **Metrology** —— 卡在关键工序之后，既是消耗机时的**产能消费者**，更是喂给 Litho/Etch/CMP APC/R2R 闭环的**数据生产者**。  
<span>载具底盘</span> **Sorter / Stocker** —— 不改变硅片电学结构，却决定“哪片在哪个 FOUP 里、空盒够不够、污染分区分没分清”。载具断供或端口死锁，工艺机台再空也只能干等。

</div>

这是典型 12 寸逻辑制程的单层骨架；200mm 铝互连、3D NAND / DRAM 存储与特色工艺的局部次序有所差异，但「六个主线加工区 + 三个全域控制/支撑位」的拓扑结构恒定不变。每个区的第一性工艺物理见 [区域工艺基础](../basics/index.md)，底层通信协议见 [SEMI 300mm 标准栈](../foundations/semi-standards.md)。

## 全站 RTD 功能谱系规模核算（57 + 140 = 197 项）

各区并非从零重写排序器，而是统一加载 [通用规则层（57 项）](../common/index.md) 的 **P0–P4 唯一仲裁序列**，再挂载本区特有的物理与资源约束功能：

| 区域分幅 | 决策最小粒度 | 核心运筹问题分类 | 专有功能组 / 项数 | 状态 |
| :--- | :--- | :--- | :---: | :---: |
| **[Litho 光刻](../litho/index.md)** | Scanner+Track 联机单元 + Reticle/Pod | 双/三资源受限并行机（PSPRP）+ 套刻绑定 + PED `< 60 s` | 6 组 **21 项** | <span class="badge badge--done">v3.0</span> |
| **[Etch 刻蚀](../etch/index.md)** | 单工艺腔室（Chamber，4–12 腔集群） | 腔室级准入/软绑定 + $\lceil N_w/m \rceil$ 降级 + RFh/污染硬禁切 | 5 组 **15 项** | <span class="badge badge--done">v3.0</span> |
| **[Implant 离子注入](../implant/index.md)** | 异构机台（HC/MC/HE）+ 串行成批 | 非对称序列换型（20–30+ min）+ 稀疏资格 + 源寿命/放气降流 | 5 组 **16 项** | <span class="badge badge--done">v3.0</span> |
| **[Diffusion 扩散](../diffusion/index.md)** | 立式炉管（Tube）+ 石英舟槽位 | 不相容族并行批（p-batch）+ Wet-Diff 门控 + 非对称温区阶梯 | 5 组 **15 项** | <span class="badge badge--done">v3.0</span> |
| **[TF 薄膜](../tf/index.md)** | 拓扑耦合腔体（串联 / Twin / MSSD） | 非线性拓扑降级 + 靶材 kWh/累计膜厚防批中锁腔 + 跨区 Q-time | 5 组 **15 项** | <span class="badge badge--done">v3.0</span> |
| **[CMP 研磨](../cmp/index.md)** | 多抛光盘/头（Platen/Head）+ 耗材组 | 多耗材异步退化 + R2R 新鲜度联锁 + ~15 min 闲置防 Dummy | 4 组 **14 项** | <span class="badge badge--done">v3.0</span> |
| **[Clean / Wet 清洗](../clean/index.md)** | 批量槽（Tank+HSP）/ 单片多腔 | 组批 vs 无等待机械臂（HSP）+ Bath 双维退化 + 异步 QMS 门控 | 4 组 **14 项** | <span class="badge badge--done">v3.0</span> |
| **[Metrology 量测](../metrology/index.md)** | 量测机台 + 多端口（Express Port） | 10–30× Recipe 方差 + W@R 动态跳检 + SAW/R2R LIFO 抢占 + VM | 5 组 **15 项** | <span class="badge badge--done">v3.0</span> |
| **[Sorter / Stocker](../sorter/index.md)** | 多 Load Port 元组 + 分区载具子池 | E87 原子端口防死锁 + 空盒 LWM/HWM + Cu/$\text{N}_2$ 隔离 + 协议免倒片 | 5 组 **15 项** | <span class="badge badge--done">v3.0</span> |
| **合计（九大区域专有层）** | — | 叠加 [通用规则层 57 项](../common/index.md) 构成 **197 项**完整图谱 | **44 组 140 项** | <span class="badge badge--done">全量定稿</span> |

## 九大区域派工角色卡片

位置相同不等于调度角色相同。主线六区都在环上，但 Litho 是全厂鼓点与物流中枢、Diffusion 是单次开炉机会成本最高的一站、Implant 是换型损耗与交付博弈的典型代表、CMP 则是退化耗材与 R2R 闭环咬合最紧的区域——看清角色，才能决定工程与求解器资源往哪里投。

<div class="grid cards" markdown>

-   :material-image-filter-center-focus:{ .lg .middle } __Litho 光刻（6 组 21 项）__

    ---

    <span class="zf-tag">图形转印 · 全厂鼓点</span>

    **派工角色：资本核心瓶颈与物流配送中心。** 单片重入 18–50+ 次（叠加 LELE/SADP 与 EUV），机械可用率 95%+ 但有效 OEE 仅 42%–58% <span class="ev ev--a">A 文献/SEMI</span>。必须联解 `Lot → Scanner+Track 管路/温区`、`Reticle/Pod (E109/E152) → IRL 预取` 与 `套刻绑定 vs 队列均衡`。

    **工艺：** 涂胶 → 曝光 → PEB（PED `< 60 s`）→ 显影，将光罩版图转印至光刻胶。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 进入派工分幅](../litho/index.md)<br>
    [:octicons-arrow-right-24: 工艺基础（独立页）](../basics/litho.md)

-   :material-layers-triple:{ .lg .middle } __Etch 刻蚀（5 组 15 项）__

    ---

    <span class="zf-tag">不可逆减材 · 腔室粒度</span>

    **派工角色：粒度最细的腔体级调度区。** 4–12 腔集群机台单腔离线遵循 $\lceil 25/m \rceil$ 非线性降级（4→2 腔耗时 +85.7%），1:1 硬绑定在 85% 负载下带来 4.6–5.4 倍排队税 <span class="ev ev--a">A 文献/SEMI</span>，且须严守 F/Cl/Br 禁混、RF Hours 防批中锁腔与 `< 30 min` 铝刻防腐蚀后窗。

    **工艺：** 等离子体物理化学协同刻除无胶保护薄膜，过刻即不可逆报废。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 进入派工分幅](../etch/index.md)<br>
    [:octicons-arrow-right-24: 工艺基础（独立页）](../basics/etch.md)

-   :material-atom:{ .lg .middle } __Implant 离子注入（5 组 16 项）__

    ---

    <span class="zf-tag">晶格掺杂 · 换型博弈</span>

    **派工角色：高重入、强异构与换型成本主导的复合瓶颈区。** 单片重入可达 60 次，HC/MC/HE 机群难互替；MC 单批仅 3.6–8.0 min 而跨物种换气达 20–30+ min <span class="ev ev--a">A 文献/SEMI</span>，叠加交叉污染硬禁切、IHC 源寿命软锁与厚胶放气降流实时重算。

    **工艺：** 高压加速硼/磷/砷等掺杂或改性离子植入硅片，主流为单片级联（s-batch）。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 进入派工分幅](../implant/index.md)<br>
    [:octicons-arrow-right-24: 工艺基础（独立页）](../basics/implant.md)

-   :material-thermometer:{ .lg .middle } __Diffusion 扩散（5 组 15 项）__

    ---

    <span class="zf-tag">高温热处理 · p-Batch 组炉</span>

    **派工角色：单次批量决策代价最高的区。** 立式炉单程 4–12 小时、满载 100–150 片且不可抢占；须在凑满炉保产能、Wet-Diff 2–4 h 自然氧化前窗门控（DBCTC）、1,000→650 °C 非对称温区阶梯及 4–6 FOUP 集中出炉削峰之间动态寻优。

    **工艺：** 立式炉管氧化、扩散、退火与 LPCVD 成膜，及单片 RTP 快速热处理。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 进入派工分幅](../diffusion/index.md)<br>
    [:octicons-arrow-right-24: 工艺基础（独立页）](../basics/diffusion.md)

-   :material-layers-plus:{ .lg .middle } __TF 薄膜（5 组 15 项）__

    ---

    <span class="zf-tag">增材成膜 · 拓扑耦合</span>

    **派工角色：工序道次最多（>100 道）、硬件拓扑最异构的腔体区。** 须显式建模串联（Endura）、双腔共用（Producer）与四站顺序沉积（MSSD）的非线性降级，执行 CVD 累计膜厚与 PVD 靶材（Target，退化型辅助资源）kWh 批前硬卡控及三条跨区铜/ALD Q-time 门控。

    **工艺：** PVD、CVD、ALD、ECP 生长导电层、阻挡层、介质层与硬掩膜。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 进入派工分幅](../tf/index.md)<br>
    [:octicons-arrow-right-24: 工艺基础（独立页）](../basics/tf.md)

-   :material-circle-half-full:{ .lg .middle } __CMP 研磨（4 组 14 项）__

    ---

    <span class="zf-tag">全局平坦化 · 退化+R2R</span>

    **派工角色：多耗材寿命与 APC/R2R 闭环咬合最紧的高变异区。** Pad/修整盘/保持环/膜片异步退化（换垫复机 4–12 h），Cu/Non-Cu 隔离将机群撕裂为 2–4 台微池；须防 Split-Pad 批中触顶、拦截 R2R 反馈过期盲跑，并以 ~15 min 闲置拉动消除 Dummy 浪费。

    **工艺：** 旋转研磨垫配合 Slurry 化学机械协同磨平表面高低差，过抛即报废。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 进入派工分幅](../cmp/index.md)<br>
    [:octicons-arrow-right-24: 工艺基础（独立页）](../basics/cmp.md)

-   :material-water:{ .lg .middle } __Clean / Wet 清洗（4 组 14 项）__

    ---

    <span class="zf-tag">贯穿全程 · 走廊起点</span>

    **派工角色：全厂 Q-time 走廊总阀门与内外耦合组批高难区。** 同时受兼容族组批、机台内无等待机械臂调度（HSP）、槽液时间/片数双维非线性退化（含热磷酸 60–120 ppm 硅窗口）及五级洁净度死锁制约；需依托虚拟 Pre-Gate 与异步 QMS 按下游炉管节拍放行。

    **工艺：** SPM/SC-1/SC-2/DHF/热磷酸及超临界 $\text{CO}_2$ 干燥去除颗粒、金属与自然氧化层。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 进入派工分幅](../clean/index.md)<br>
    [:octicons-arrow-right-24: 工艺基础（独立页）](../basics/clean.md)

-   :material-ruler-square:{ .lg .middle } __Metrology 量测（5 组 15 项）__

    ---

    <span class="zf-tag">信息瓶颈 · 双重身份</span>

    **派工角色：产能消费者 + APC/R2R 数据生产者。** 同机 Recipe 耗时跨 10–30 倍（3 min 膜厚 vs 90 min 缺陷扫描），利用率超 80%–85% 盲目加测会触发 Kingman 排队爆炸反噬良率 <span class="ev ev--a">A 文献/SEMI</span>；须实施 W@R 动态跳检、SAW 特快口、R2R 硬闭环 LIFO 与 VM 置信度门控。

    **工艺：** CD-SEM/OCD/套刻/膜厚/无图形与图形缺陷检测，不改晶圆只产控制数据。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 进入派工分幅](../metrology/index.md)<br>
    [:octicons-arrow-right-24: 工艺基础（独立页）](../basics/metrology.md)

-   :material-swap-horizontal-bold:{ .lg .middle } __Sorter / Stocker（5 组 15 项）__

    ---

    <span class="zf-tag">载具底盘 · 防死锁枢纽</span>

    **派工角色：唯一按多载具元组、空间库位与污染分区联合决策的隐形枢纽。** 须通过 SEMI E87 原子端口绑定根除多盒拆合批死锁，维护 `(Cu/Non-Cu × N₂/普通)` 空盒 LWM/HWM 水位，并优先利用机台端 `S16F11` 随机化与 E94-1107 重定向从源头削减 12.5% AMHS 搬运 <span class="ev ev--a">A 文献/SEMI</span>。

    **工艺：** 拆合批、换盒、随机换槽、Notch 对准/翻转、OCR/T7 读码、挡控片配片与充氮暂存。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 进入派工分幅](../sorter/index.md)<br>
    [:octicons-arrow-right-24: 工艺基础（独立页）](../basics/sorter.md)

</div>

---

相关：[瓶颈判定](bottleneck.md) · [通用规则层](../common/index.md) · [区域工艺基础](../basics/index.md) · [跨幅专题](../topics/index.md) · [方法论与引擎](../method/index.md)
