---
title: Implant 离子注入工艺基础
description: 半导体前道离子注入（Ion Implantation, IMP）工艺原理、WPH 第一性物理模型、HC/MC/HE 机台谱系、硬件劣化机理及其向 RTD 调度约束的完整映射。
lab: implant
---

# Implant 离子注入工艺基础

<div class="keyline" markdown>

**离子注入（Ion Implantation, IMP）是用高压电场将特定带电离子加速、经磁场按荷质比精准筛选后，以可控深度与剂量植入晶圆晶格的前道核心工艺。** 相比早期高温热扩散，它能在低温下独立精确控制掺杂浓度分布（结深与剂量），是现代 CMOS、存储、CIS 与 SiC 功率器件构建电学结构与材料改性的基石。 <span class="badge badge--done">1.0</span>

</div>

<div class="spec-grid">
  <div class="spec-card">
    <span class="spec-label">高频重入（Re-entrant）</span>
    <span class="spec-val">~60 次 / 片</span>
    <span class="spec-sub">带嵌入式存储现代 CMOS 芯片</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">注入能量跨度</span>
    <span class="spec-val">100 eV – 15 MeV</span>
    <span class="spec-sub">横跨 5 个数量级，物理切分三大机群</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">注入剂量跨度</span>
    <span class="spec-val">10¹⁰ – 10¹⁶ /cm²</span>
    <span class="spec-sub">单批耗时从 3.6 min 到 40+ min</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">跨物种换型 vs 加工</span>
    <span class="spec-val">20–30+ vs 3.6–8 min</span>
    <span class="spec-sub">换气常超单批纯加工时间</span>
  </div>
</div>

> [!TIP] 对应派工分幅
> 本页聚焦 **IMP 工艺物理、设备架构与异常机理**；如需直接查看 CIM/RTD 约束建模、换型算法、污染硬过滤与落地路线，请前往 **[Implant 区派工档案](../implant/index.md)**。

---

## 1 工艺定位与器件作用

在半导体前道制造（FEOL）中，离子注入利用高压电场加速带电离子并将其精准植入硅或碳化硅（SiC）晶格内部，承担两类核心器件任务：

- **电学掺杂（Dopant Implant）**：构建阱区（Well）、沟道阈值调节（Vt Adjust）、轻掺杂漏极（LDD/Extension）、晕环/口袋注入（Halo/Pocket）以及源漏区（Source/Drain, S/D）等电学结构。主流物种包括 **P 型掺杂剂**（$\text{B}^+$、$\text{BF}_2^+$、$\text{In}^+$、硼氢团簇 $\text{B}_n\text{H}_x^+$ 及 SiC 用 $\text{Al}^+$）与 **N 型掺杂剂**（$\text{P}^+$、$\text{As}^+$、$\text{Sb}^+$）。
- **非掺杂材料改性（Materials Modification）**：利用 $\text{Ge}^+$、$\text{Si}^+$、$\text{O}^+$、$\text{Ar}^+$ 等非掺杂离子实施预非晶化注入（PAI，抑制沟道效应与硼瞬态增强扩散）、应力工程或缺陷工程。设备行业综述指出，在许多现代产线运作中，非掺杂改性注入的工序数量甚至已经超过了传统硅电学掺杂。

据 Applied Materials 公开技术资料，一颗带嵌入式存储器的现代 CMOS 芯片可重入 IMP 多达 **60 次**。这意味着同一批次晶圆（Lot）会在制造周期内反复进出注入区，使 IMP 成为与光刻（Litho）并列的高频重入枢纽。

---

## 2 站内工序流与上下游微循环

从产线工艺流（Process Flow）的工程衔接来看，IMP 处于典型的 **「光刻 → 离子注入 → 去胶清洗 → 快速热退火」** 微循环中，前后道工序的物理状态直接向 IMP 传导调度约束：

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>Litho 光刻</strong><span class="zf-meta">0.5–2 µm 掩膜胶</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>IMP 注入</strong><span class="zf-meta">换气/调束/扫描</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>Ash/Strip & Clean</strong><span class="zf-meta">去 ~100 nm 碳化壳</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>RTA / Anneal</strong><span class="zf-meta">900–1,050 °C 激活</span></div>
  </div>
  <div class="flowloop-return">上游胶厚/烘烤决定靶室放气负载 · 下游去胶/退火与超薄栅氧（ISSG）传导紧迫 Q-time</div>
</div>

### 站内典型工序节拍
1. **装载与抽真空（Load & Pump Down）**：FOUP 上机台 Load Port，晶圆经 Load Lock 进入高真空靶室（现代 300 mm 单片机台采用双通道并行传片实现级联隐藏）；
2. **气源切换与清腔（Gas Change & Inert Purge）**：若目标物种与前序不同，切断旧特气、抽气吹扫并通入惰性气体（常为 **Ar**）清腔满规定时长；
3. **束流引出与自动调束（Beam Extraction & Auto-Tune）**：离子源起弧电离，经质量分析磁铁按荷质比选束，调整加减速电压、准直磁铁与扫描波形，通过法拉第杯校验束流均匀性与角度；
4. **机械/静电扫描注入（Scanning Implant）**：按配方设定能量、剂量、倾角（Tilt）与多步扭角（Twist）完成全片扫描；
5. **剂量积分与压力补偿（Dosimetry & Pcomp）**：实时积分法拉第杯束流并结合靶室气压修正剂量，达标后停束；
6. **卸载出片（Unload）**：破真空出片回 FOUP，进入去胶、清洗或退火流程。

### 上下游物理衔接
- **上游（Litho / Clean）**：绝大多数选择性注入以图形化光刻胶（常规厚度 **0.5–2 µm**）作为阻挡掩膜。高能或高剂量离子束轰击光刻胶时，会引发剧烈的**光刻胶放气（Photoresist Outgassing）**与胶层收缩，并使表层碳化形成约 **100 nm** 厚的硬化结壳（Crust）——Litho 的胶厚与烘烤（Hard Bake）工艺直接决定了 IMP 靶室的真空负载。
- **下游（Strip / Clean / RTA）**：高剂量形成的碳化硬化壳显著拖慢等离子体去胶速率，迫使批次出站后路由至专用去胶与化学清洗路径；随后，由于刚注入的离子大多处于晶格间隙并伴随晶格非晶化损伤，晶圆必须进入 **900–1,050 °C** 高温退火（如 Spike RTA）修复晶格并电学激活。
- **表面敏感层前窗**：当 IMP 前后紧邻超薄栅氧（如 ISSG，排队窗可短至 **10 分钟以内**）、等离子体氮化或硅化物等表面敏感工序时，工艺部门会施加强制 Q-time 约束，防止自然氧化或表面污染引发返工甚至报废。

---

## 3 核心工艺参数与第一性产能模型

对 CIM/RTD 工程师而言，Recipe 中的五大工艺参数并非孤立的物理指标，而是直接锁定**单片加工时间（WPH）**与**机台准入矩阵（Tool Eligibility）**的底层约束源：

| 核心参数 | 典型物理跨度 | 底层物理规律与边界 | 对产能与设备准入的直接影响 |
| :--- | :--- | :--- | :--- |
| **离子种类（Species）** | P 型（$\text{B}^+/\text{BF}_2^+/\text{In}^+/\text{Al}^+$）、N 型（$\text{P}^+/\text{As}^+/\text{Sb}^+$）、改性（$\text{Ge}^+/\text{Si}^+/\text{O}^+/\text{Ar}^+$） | 依赖特气（$\text{BF}_3/\text{AsH}_3/\text{PH}_3/\text{GeF}_4/\text{SiF}_4/\text{B}_2\text{H}_6$）或固态蒸发炉；气柜挂载端口有限；含氟气体腐蚀钨源 | 锁定机台物种准入边界；驱动跨物种 20–30+ min 大换型与交叉污染禁切 |
| **注入能量（Energy）** | 超浅结（USJ）~100 eV 至 CIS 深阱 15 MeV（跨 5 个数量级） | **低能墙（<10 keV）**：受空间电荷排斥（Child-Langmuir 极限）束流骤降；**高能墙（>200 keV）**：常规空气绝缘失效 | 物理切分出 HC / MC / HE 三大难互替机群；低能需 Accel-Decel 减速或团簇离子，高价态产额骤降 |
| **剂量（Dose）** | $10^{10}\text{–}10^{16}\text{ ions/cm}^2$（SOI 层转移可达 $10^{18}$） | 决定需植入晶圆的总电荷量，与束流共同决定纯束流注入时间 | 低剂量落入**机械受限区**（3.6–8 min/批），高剂量落入**束流受限区**（20–40+ min/批） |
| **束流（Beam Current）** | µA 级（兆伏多价态）至 >40 mA（先进大束流） | 低能受空间电荷限制，高能受多价态产额限制，厚胶受放气真空互锁自动降流 | 束流每腰斩一次，Dose-Limited 配方单批耗时直接翻倍 |
| **倾角 / 扭角（Tilt / Twist）** | Tilt $0^\circ\text{–}60^\circ$（FinFET/3D 要求闭环精度 $0.1^\circ\text{–}1^\circ$）；Twist 常见 Quad（4×90°）或 Octa（8×45°） | Tilt 抑制沟道效应或做斜向口袋注入；多步 Twist 消除三维栅极侧壁阴影 | 每次旋转叠加机械索引开销并触发单步最小扫描时间，可隐性削减约 1/3 WPH |

### 3.1 两道能量物理高墙

1. **低能端空间电荷墙（Child-Langmuir Law，<10 keV）**：离子源可引出的最大束流密度随引出电压 $V$ 呈 $3/2$ 次方急剧跌落：

$$J_{\max} = 1.72 \left(\frac{Q}{A}\right)^{1/2} V^{3/2} d^{-2}$$

式中 $Q$ 为离子电荷态，$A$ 为离子质量（AMU），$V$ 为引出电压（kV），$d$ 为引出间隙（cm）。为在 1–3 keV 维持量产 WPH，大束流机台必须采用**加速-减速模式（Accel-Decel Mode）**（例如先以 33 keV 高能引出传输，临近晶圆前减速至 3 keV，并依靠能量纯度模块 EPM 滤除高能中性粒子），或采用分子/团簇离子（如 $\text{BF}_2^+$、$\text{B}_{10}\text{H}_x^+$，在单次电荷下交付倍增硼原子束流）。

2. **高能端绝缘与价态墙（>200 keV）**：超过 200 keV 后，常规空气介质已难以在洁净室合理尺寸内隔离单价高压。中束流机台依赖**多电荷态（Multi-Charge State）**（如 $\text{P}^{++}$、$\text{P}^{+++}$、$\text{Al}^{++}$）倍增能量，但高价态产额骤降（文献报告铝离子束中 $\text{Al}^+$ 最大可达 1 mA，$\text{Al}^{2+}$ 骤降至 400 eµA，更高电荷态更跌至 10 eµA 量级）；超过 1 MeV 的深层注入则必须转向**射频直线加速器（RF LINAC）**或 $\text{SF}_6$ 气体绝缘架构。

### 3.2 300 mm 单片机台第一性 WPH 方程

对于现代 300 mm 单片式离子注入机（晶圆面积 $706.86\text{ cm}^2$，计入边缘及法拉第杯典型 $1.65\times$ 过扫描，有效扫描面积 $A_{\text{scan}} \approx 1,166.32\text{ cm}^2$），单片纯束流时间 $t_{\text{beam}}$、单片总周期 $t_{\text{total}}$ 与小时产能 $\text{WPH}$ 遵循：

$$t_{\text{beam}} = \frac{D \cdot A_{\text{scan}} \cdot q \cdot e}{I_{\text{beam}}}$$

$$t_{\text{total}} = t_{\text{mech}} + n_{\text{twist}} \cdot \max\!\left(\frac{t_{\text{beam}}}{n_{\text{twist}}},\; t_{\text{min\_pass}}\right) + (n_{\text{twist}} - 1) \cdot t_{\text{twist}}$$

$$\text{WPH} = \frac{3600}{t_{\text{total}}}$$

其中 $D$ 为剂量（$\text{ions/cm}^2$），$q$ 为电荷态，$e = 1.602 \times 10^{-19}\text{ C}$ 为元电荷，$I_{\text{beam}}$ 为电束流（A），$t_{\text{mech}}$ 为机械传片与对准基线（对应主流 500 WPH 机械上限约 7.2 s），$n_{\text{twist}}$ 为扭角分步数，$t_{\text{twist}}$ 为单次旋转索引时间，$t_{\text{min\_pass}}$ 为保证面内剂量均匀性的单步最小扫描时间。

### 3.3 Mechanical-Limited vs. Dose-Limited 量化分解

<figure class="atlas-figure">
<svg viewBox="0 0 760 285" role="img" aria-label="300mm 单片离子注入机机械受限与束流受限区间单批耗时分解图">
  <defs>
    <style>
      .f-title { font: 600 13px var(--font-sans); fill: var(--fg); }
      .f-sub { font: 400 11px var(--font-sans); fill: var(--fg-muted); }
      .f-lbl { font: 500 11.5px var(--font-sans); fill: var(--fg-secondary); }
      .f-val { font: 600 11px var(--font-mono); fill: var(--fg); }
      .f-axis { font: 400 10.5px var(--font-mono); fill: var(--fg-muted); }
      .f-badge { font: 600 10px var(--font-sans); }
    </style>
  </defs>
  <text x="16" y="22" class="f-title">300 mm 单片注入机（25 片/批）周期拆解：机械受限 vs. 束流受限 vs. 跨物种换型基准</text>
  <text x="16" y="39" class="f-sub">按 500 WPH 机械基线与第一性方程核算示例（上线需以本厂 Recipe 实测标定）</text>
  <rect x="460" y="13" width="11" height="11" rx="2" fill="var(--primary)" />
  <text x="476" y="22" class="f-sub">纯束流注入耗时</text>
  <rect x="568" y="13" width="11" height="11" rx="2" fill="var(--accent)" />
  <text x="584" y="22" class="f-sub">机械/扭角/最小扫描开销</text>
  <g stroke="var(--border)" stroke-width="1">
    <line x1="195" y1="56" x2="195" y2="254" />
    <line x1="307" y1="56" x2="307" y2="254" stroke-dasharray="3,3" />
    <line x1="419" y1="56" x2="419" y2="254" stroke-dasharray="3,3" />
    <line x1="531" y1="56" x2="531" y2="254" stroke-dasharray="3,3" />
    <line x1="643" y1="56" x2="643" y2="254" stroke-dasharray="3,3" />
  </g>
  <line x1="531" y1="52" x2="531" y2="256" stroke="var(--danger)" stroke-width="1.6" stroke-dasharray="5,3" />
  <rect x="458" y="46" width="146" height="17" rx="4" fill="var(--bg-elevated)" stroke="var(--danger)" stroke-width="1" />
  <text x="531" y="58" text-anchor="middle" class="f-badge" fill="var(--danger)">跨物种换型基准 ~30 min</text>
  <text x="185" y="84" text-anchor="end" class="f-lbl">Vt Adjust (MC 单步)</text>
  <rect x="195" y="70" width="9" height="20" rx="2" fill="var(--primary)" />
  <rect x="204" y="70" width="31" height="20" rx="2" fill="var(--accent)" />
  <text x="242" y="84" class="f-val">3.6 min / 批</text>
  <text x="322" y="84" class="f-sub">（机械受限 · 1 次换气 ≈ 8 批产出）</text>
  <text x="185" y="116" text-anchor="end" class="f-lbl">Well 阱区 (MC 单步)</text>
  <rect x="195" y="102" width="26" height="20" rx="2" fill="var(--primary)" />
  <rect x="221" y="102" width="33" height="20" rx="2" fill="var(--accent)" />
  <text x="261" y="116" class="f-val">5.3 min / 批</text>
  <text x="341" y="116" class="f-sub">（~281 WPH · 机械受限）</text>
  <text x="185" y="148" text-anchor="end" class="f-lbl">Quad BF₂⁺ Halo (4 步扭角)</text>
  <rect x="195" y="134" width="22" height="20" rx="2" fill="var(--primary)" />
  <rect x="217" y="134" width="68" height="20" rx="2" fill="var(--accent)" />
  <text x="292" y="148" class="f-val">8.0 min / 批</text>
  <text x="372" y="148" class="f-sub">（~188 WPH · 4 次旋转削减 ~1/3 产能）</text>
  <text x="185" y="180" text-anchor="end" class="f-lbl">高剂量 As⁺ (HC 25 mA 正常)</text>
  <rect x="195" y="166" width="175" height="20" rx="2" fill="var(--primary)" />
  <rect x="370" y="166" width="33" height="20" rx="2" fill="var(--accent)" />
  <text x="410" y="180" class="f-val">18.6 min / 批</text>
  <text x="496" y="180" class="f-sub">（束流受限）</text>
  <text x="185" y="212" text-anchor="end" class="f-lbl">1 keV B⁺ USJ (HC 超低能)</text>
  <rect x="195" y="198" width="349" height="20" rx="2" fill="var(--primary)" />
  <rect x="544" y="198" width="33" height="20" rx="2" fill="var(--accent)" />
  <text x="584" y="212" class="f-val">34.1 min / 批</text>
  <text x="670" y="212" class="f-sub">（~44 WPH）</text>
  <text x="185" y="244" text-anchor="end" class="f-lbl">高剂量 As⁺ (放气降流 10 mA)</text>
  <rect x="195" y="230" width="436" height="20" rx="2" fill="var(--danger)" fill-opacity="0.82" />
  <rect x="631" y="230" width="33" height="20" rx="2" fill="var(--accent)" />
  <text x="671" y="244" class="f-val" fill="var(--danger)">41.9 min</text>
  <text x="195" y="272" text-anchor="middle" class="f-axis">0 min</text>
  <text x="307" y="272" text-anchor="middle" class="f-axis">10 min</text>
  <text x="419" y="272" text-anchor="middle" class="f-axis">20 min</text>
  <text x="531" y="272" text-anchor="middle" class="f-axis">30 min</text>
  <text x="643" y="272" text-anchor="middle" class="f-axis">40 min</text>
</svg>
<figcaption>图 1 · 300 mm 单片式注入机典型配方周期分解：中束流（MC）存在极强“换型放大器”效应，而超低能与厚胶放气降流则引发剧烈的束流受限与动态周期漂移。</figcaption>
</figure>

这一分解直接揭示了三条关键工程规律：
1. **中束流（MC）存在极强的“换型放大器”效应**：在 Vt Adjust（3.6 min/批）或 Well（5.3 min/批）等机械受限配方下，一次 30 min 跨物种换气等价于白白损失 **5–8 批**晶圆的产出；
2. **多步扭角隐性吞噬机械产能**：Quad $\text{BF}_2^+$ Halo 纯束流时间（4.67 s/片）虽短于单步 Well（5.61 s/片），但 4 次旋转索引与最小扫描步数把非束流开销翻倍至 14.53 s/片，产能直接削减约三分之一；
3. **超低能与放气降流导致剧烈周期膨胀**：1 keV $\text{B}^+$ 核算产能跌至 43.9 WPH（对照 Nissin CLARIS 团簇注入在等效 2 keV / $5\times 10^{15}\text{ B/cm}^2$ 实测约 30 WPH）；大剂量 $\text{As}^+$ 遇厚胶放气从 25 mA 降流至 10 mA 时，单批耗时从 18.6 min 飙升至 41.9 min。

---

## 4 主流设备分类与机台谱系

由于能量与剂量横跨五至六个数量级，没有任何单一加速器设计能在全区间兼顾高束流、高压绝缘、能量纯度与经济性。现代晶圆厂因此将 IMP 划分为**大束流（HC）**、**中束流（MC）**与**高能（HE）**三大硬件异构机群：

| 对比维度 | 大束流（High Current, HC） | 中束流（Medium Current, MC） | 高能（High Energy, HE） |
| :--- | :--- | :--- | :--- |
| **典型能量范围** | 超低能（~100 eV–1 keV 减速模式）至 60–80 keV；中能扩展型（如 Purion H200）覆盖 10–230 keV | ~2 keV 至 300 keV（单价 `+`）/ 600 keV（二价 `++`），多电荷态最高可达 1 MeV | >200 keV 至 >1 MeV；Axcelis RF LINAC 覆盖 40 keV–4.5/5.25/8 MeV，双 LINAC 达 15 MeV |
| **典型剂量范围** | $10^{13}\text{–}10^{16}\text{ ions/cm}^2$（高剂量主战场） | $10^{11}\text{–}10^{14}\text{ ions/cm}^2$（精密中低剂量） | $10^{10}\text{–}10^{13}\text{ ions/cm}^2$（深层低中剂量） |
| **典型束流特征** | 常规可达 ~30 mA，先进机型与高效源可超 40 mA | 10 µA 至 ~2 mA（数 mA 量级） | 视电荷态与机型而定，兆伏级束流偏低（µA 至亚 mA 级）；RF LINAC 提升高能传输效率 |
| **核心工艺应用** | Source/Drain（S/D）、LDD/Extension、Poly Gate 掺杂、PAI 非晶化及材料改性 | Well（阱区）、Vt Adjust、Halo/Pocket 大倾角注入、SiC 高温注入（高达 650 °C） | 逆向深阱（Deep Well）、CIS 深光电二极管、3D NAND 及功率器件 |
| **代表厂商与机型** | **AMAT**：VIISta Trident / XP、VIISta HCP<br>**Axcelis**：Purion H / H 80 / Dragon / H200<br>**Nissin**：CLARIS（团簇离子 USJ 专机） | **AMAT**：VIISta 900XP、VIISta 900 3D<br>**Axcelis**：Purion M（含 SiC 热注入版）<br>**Nissin**：EXCEED 系列（EXCEED3000AH / 9600A） | **Axcelis**：Purion XE / EXE / VXE / XEmax<br>**AMAT**：VIISta 3000XP（可兼作 MC 备份）、VIISta HEXP<br>**SEN**：S-UHE（超高压单片 CIS 专机） |
| **产能与物理瓶颈** | 原厂机械上限 500 WPH，量产多为 **Dose-Limited**；瓶颈在于低能束流塌缩、放气降流与大电流源损耗 | 原厂机械上限 450–500 WPH，绝大多数为 **Mechanical-Limited**；**物种与配方换型**是最大 OEE 黑洞 | 原厂靶室极限可达 500 WPH；多级加速调束复杂、厚胶放气风险高，且设备昂贵台数少 |

<figure class="atlas-figure">
<svg viewBox="0 0 760 320" role="img" aria-label="对数坐标能量与剂量下的 HC、MC、HE 三大离子注入机台工作窗口图">
  <defs>
    <style>
      .w-title { font: 600 13px var(--font-sans); fill: var(--fg); }
      .w-sub { font: 400 11px var(--font-sans); fill: var(--fg-muted); }
      .w-axis { font: 400 10.5px var(--font-mono); fill: var(--fg-muted); }
      .w-zone { font: 700 12.5px var(--font-sans); }
      .w-note { font: 400 10.5px var(--font-sans); fill: var(--fg-secondary); }
    </style>
  </defs>
  <text x="16" y="22" class="w-title">离子注入三大机台群（HC / MC / HE）对数坐标「能量 × 剂量」工作窗口</text>
  <text x="16" y="38" class="w-sub">纵轴：剂量 Dose（ions/cm²，对数） · 横轴：能量 Energy（对数，100 eV → 15 MeV）</text>
  <rect x="88" y="58" width="630" height="210" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1" rx="4" />
  <g stroke="var(--border)" stroke-width="1" stroke-dasharray="3,3">
    <line x1="88" y1="93" x2="718" y2="93" />
    <line x1="88" y1="128" x2="718" y2="128" />
    <line x1="88" y1="163" x2="718" y2="163" />
    <line x1="88" y1="198" x2="718" y2="198" />
    <line x1="88" y1="233" x2="718" y2="233" />
  </g>
  <g stroke="var(--border)" stroke-width="1" stroke-dasharray="3,3">
    <line x1="209" y1="58" x2="209" y2="268" />
    <line x1="330" y1="58" x2="330" y2="268" />
    <line x1="451" y1="58" x2="451" y2="268" />
    <line x1="572" y1="58" x2="572" y2="268" />
    <line x1="693" y1="58" x2="693" y2="268" />
  </g>
  <line x1="487" y1="58" x2="487" y2="268" stroke="var(--danger)" stroke-width="1.2" stroke-dasharray="4,3" />
  <text x="491" y="72" class="w-sub" fill="var(--danger)">200 keV 空气绝缘边界</text>
  <rect x="96" y="64" width="344" height="99" rx="6" fill="var(--primary)" fill-opacity="0.16" stroke="var(--primary)" stroke-width="1.8" />
  <text x="110" y="88" class="w-zone" fill="var(--primary)">HC · 大束流（High Current）</text>
  <text x="110" y="106" class="w-note">S/D、LDD、Poly Gate、USJ、PAI 改性</text>
  <text x="110" y="123" class="w-sub">Accel-Decel + EPM / 团簇离子 · 常规 ~30–40+ mA</text>
  <rect x="245" y="128" width="300" height="105" rx="6" fill="var(--accent)" fill-opacity="0.16" stroke="var(--accent)" stroke-width="1.8" />
  <text x="259" y="152" class="w-zone" fill="var(--accent)">MC · 中束流（Medium Current）</text>
  <text x="259" y="170" class="w-note">Well、Vt Adjust、Quad/Octa Halo、SiC 热注入</text>
  <text x="259" y="187" class="w-sub">多电荷态（+/++/+++） · 10 µA–2 mA · 换型最敏感</text>
  <rect x="487" y="163" width="225" height="100" rx="6" fill="var(--ok)" fill-opacity="0.16" stroke="var(--ok)" stroke-width="1.8" />
  <text x="500" y="187" class="w-zone" fill="var(--ok)">HE · 高能（High Energy）</text>
  <text x="500" y="205" class="w-note">深阱、CIS 光电二极管、3D NAND</text>
  <text x="500" y="222" class="w-sub">RF LINAC / SF₆ 绝缘 · 稀缺高价机群</text>
  <text x="342" y="143" text-anchor="middle" class="w-sub" fill="var(--fg)">HC/MC 局部重叠</text>
  <text x="516" y="248" text-anchor="middle" class="w-sub" fill="var(--fg)">MC/HE 备份区</text>
  <text x="80" y="62" text-anchor="end" class="w-axis">10¹⁶</text>
  <text x="80" y="97" text-anchor="end" class="w-axis">10¹⁵</text>
  <text x="80" y="132" text-anchor="end" class="w-axis">10¹⁴</text>
  <text x="80" y="167" text-anchor="end" class="w-axis">10¹³</text>
  <text x="80" y="202" text-anchor="end" class="w-axis">10¹²</text>
  <text x="80" y="237" text-anchor="end" class="w-axis">10¹¹</text>
  <text x="80" y="270" text-anchor="end" class="w-axis">10¹⁰</text>
  <text x="88" y="286" text-anchor="middle" class="w-axis">100 eV</text>
  <text x="209" y="286" text-anchor="middle" class="w-axis">1 keV</text>
  <text x="330" y="286" text-anchor="middle" class="w-axis">10 keV</text>
  <text x="451" y="286" text-anchor="middle" class="w-axis">100 keV</text>
  <text x="572" y="286" text-anchor="middle" class="w-axis">1 MeV</text>
  <text x="693" y="286" text-anchor="middle" class="w-axis">10 MeV</text>
  <text x="403" y="306" text-anchor="middle" class="w-sub">注入能量 Energy（eV / keV / MeV，对数坐标）</text>
</svg>
<figcaption>图 2 · HC / MC / HE 三大机台群的物理领地：虽然存在局部跨界备份重叠区（如 AMAT 3000XP/900XP、Axcelis Purion H/M），但在量产厂仍受角度精度、滤波结构与认证成本约束，不可随意互替。</figcaption>
</figure>

### 靶室代际演进：从 Batch 圆盘式到 Single-Wafer 单片级联

| 对比维度 | 早期批处理圆盘式（Batch Wheel，如旧款 Paradigm XE / PI9500xR） | 现代 300 mm 单片式（Single-Wafer / Serial） |
| :--- | :--- | :--- |
| **物理扫描架构** | 旋转冷却转盘同时装载多片晶圆；单点瞬时束流占空比极低（如 Paradigm XE 中心约 7.3%，利于散热减伤） | ~1 kHz 静电/电磁扫描点束（或带状束）+ 准直磁铁 + 静电卡盘（ESC）机械扫描 |
| **核心工艺差异** | 旋转产生**锥角效应（Cone-Angle Effect）**破坏入射角一致性；小批量工程片或急单需填装大量**挡片（Dummy）**维持动平衡 | 支持高精度闭环多角度（$0.1^\circ\text{–}1^\circ$）与真 $0^\circ$ 注入；无需为小批填满挡片 |
| **级联能力** | 无单片级联，按整盘进出（类似 p-batch） | **支持级联处理（Cascading）**：双传片通道 + 多 Load Port 让同配方前后批并行装卸，传片耗时藏于连续流水中 |

---

## 5 关键硬件子系统与物理劣化机理

解剖离子注入机内部的四大核心子系统，就能看清几乎每一条现场红线、PM 周期与交叉污染禁令的物理源头：

<figure class="atlas-figure">
<svg viewBox="0 0 760 225" role="img" aria-label="离子注入机四大核心硬件子系统及其向 RTD 调度约束的物理映射架构图">
  <defs>
    <style>
      .s-title { font: 600 13px var(--font-sans); fill: var(--fg); }
      .s-box-t { font: 700 12px var(--font-sans); fill: var(--fg); }
      .s-box-d { font: 400 10.5px var(--font-sans); fill: var(--fg-secondary); }
      .s-rtd-t { font: 600 10.5px var(--font-mono); fill: var(--primary); }
      .s-rtd-d { font: 400 10.5px var(--font-sans); fill: var(--fg-muted); }
    </style>
  </defs>
  <text x="16" y="22" class="s-title">离子注入机四大硬件子系统 → 物理劣化机理 → RTD 调度约束映射</text>
  <g>
    <rect x="16" y="38" width="166" height="72" rx="7" fill="var(--bg-subtle)" stroke="var(--primary)" stroke-width="1.5" />
    <text x="26" y="57" class="s-box-t">1. 离子源（IHC）</text>
    <text x="26" y="74" class="s-box-d">特气柜端口有限；含氟气体</text>
    <text x="26" y="90" class="s-box-d">引发钨-卤素循环腐蚀阴极</text>
    <path d="M182 74 L198 74" stroke="var(--fg-muted)" stroke-width="1.5" />
    <polygon points="198,70 205,74 198,78" fill="var(--fg-muted)" />
    <rect x="206" y="38" width="166" height="72" rx="7" fill="var(--bg-subtle)" stroke="var(--danger)" stroke-width="1.5" />
    <text x="216" y="57" class="s-box-t">2. 质量分析磁铁</text>
    <text x="216" y="74" class="s-box-d">按 M/q 选束；BF₂⁺/Mo⁺⁺</text>
    <text x="216" y="90" class="s-box-d">质量重叠与腔壁记忆剥落</text>
    <path d="M372 74 L388 74" stroke="var(--fg-muted)" stroke-width="1.5" />
    <polygon points="388,70 395,74 388,78" fill="var(--fg-muted)" />
    <rect x="396" y="38" width="166" height="72" rx="7" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-width="1.5" />
    <text x="406" y="57" class="s-box-t">3. 加速/减速与滤波</text>
    <text x="406" y="74" class="s-box-d">EPM 滤中性粒子 / 多价态</text>
    <text x="406" y="90" class="s-box-d">RF LINAC 与 Auto-Tune 调束</text>
    <path d="M562 74 L578 74" stroke="var(--fg-muted)" stroke-width="1.5" />
    <polygon points="578,70 585,74 578,78" fill="var(--fg-muted)" />
    <rect x="586" y="38" width="158" height="72" rx="7" fill="var(--bg-subtle)" stroke="var(--ok)" stroke-width="1.5" />
    <text x="596" y="57" class="s-box-t">4. 单片级联靶室</text>
    <text x="596" y="74" class="s-box-d">ESC 扫描 + 法拉第杯剂量</text>
    <text x="596" y="90" class="s-box-d">厚胶放气至 10⁻⁴ Torr 降流</text>
  </g>
  <g stroke="var(--border-strong)" stroke-width="1.3" stroke-dasharray="3,2">
    <line x1="99" y1="110" x2="99" y2="136" />
    <line x1="289" y1="110" x2="289" y2="136" />
    <line x1="479" y1="110" x2="479" y2="136" />
    <line x1="665" y1="110" x2="665" y2="136" />
  </g>
  <g>
    <rect x="16" y="138" width="166" height="72" rx="7" fill="var(--primary-soft)" stroke="var(--primary-border)" stroke-width="1" />
    <text x="26" y="157" class="s-rtd-t">物种准入 + 源寿命软锁</text>
    <text x="26" y="174" class="s-rtd-d">Max Species Runtime</text>
    <text x="26" y="191" class="s-rtd-d">末期禁长批 / JAMP-wS</text>
    <rect x="206" y="138" width="166" height="72" rx="7" fill="var(--primary-soft)" stroke="var(--primary-border)" stroke-width="1" />
    <text x="216" y="157" class="s-rtd-t">P0 污染硬过滤矩阵</text>
    <text x="216" y="174" class="s-rtd-d">Not Allowed 硬禁切</text>
    <text x="216" y="191" class="s-rtd-d">强制 Ar 清腔 + 润腔片</text>
    <rect x="396" y="138" width="166" height="72" rx="7" fill="var(--primary-soft)" stroke="var(--primary-border)" stroke-width="1" />
    <text x="406" y="157" class="s-rtd-t">非对称换型 &amp; 稀缺保护</text>
    <text x="406" y="174" class="s-rtd-d">Minor(&lt;3m) vs Major(30m)</text>
    <text x="406" y="191" class="s-rtd-d">HC/MC/HE 稀疏准入</text>
    <rect x="586" y="138" width="158" height="72" rx="7" fill="var(--primary-soft)" stroke="var(--primary-border)" stroke-width="1" />
    <text x="596" y="157" class="s-rtd-t">级联保护 + 动态 WPH</text>
    <text x="596" y="174" class="s-rtd-d">打断级联排空计价</text>
    <text x="596" y="191" class="s-rtd-d">厚胶降流实时完工修正</text>
  </g>
</svg>
<figcaption>图 3 · 注入机四大硬件子系统与 RTD 核心约束的一一对应关系：脱离硬件物理谈排程，必然产生不可执行或伤良率的派工决策。</figcaption>
</figure>

### 5.1 离子源寿命与钨-卤素循环
工业离子源经历了 `Freeman → Bernas → 间接加热阴极（IHC）` 的演进。据 Applied Materials 2025 年 ICIS 报告，现代 IHC 架构可将离子源寿命推升至 **>300 小时**，单机可用率设计目标达 **>95%**。然而通入含氟气源（$\text{BF}_3$、$\text{GeF}_4$、$\text{SiF}_4$）时，游离氟会刻蚀高温钨（W）电弧室壁并在更热表面重新沉积，引发**钨-卤素循环（Tungsten-Halogen Cycle）**，造成阴极击穿（Cathode Punch-through）、反射极生长及引出狭缝堵塞。即便混入 $\text{H}_2$ 辅助气缓解腐蚀，高束流与含氟配方仍会显著加快源劣化；中途击穿不仅造成 6–8 小时级 UDT，更会产生高价值的**半片剂量异常晶圆**。

### 5.2 交叉污染的两类物理机制
1. **直接质量重叠（Direct Mass Coincidence）**：典型如 $\text{BF}_2^+$（AMU = 48, 49）与二价钼 $\text{Mo}^{++}$（$M/q = 47.5, 48, 48.5, 49, 50$）直接重合，要求质量分辨率达 $M/\Delta M = 70$，且运行 $\text{BF}_2^+$ 时离子源必须避用钼部件；
2. **腔壁记忆效应与沉积膜剥落**：前序残留元素被重新电离进入束流，或拉/压内应力迥异的沉积膜交替剥落致颗粒超标（例如 3 keV 磷注入形成强拉应力膜易剥落，而硼注入膜呈压应力），进而击穿金属污染 **`< 10⁹–10¹⁰ atoms/cm²`** 红线（TXRF/ICP-MS 检出限约 $10^8\text{ atoms/cm}^2$）。

### 5.3 光刻胶放气与电荷交换中性化
当高能（MeV）或大束流（数十 mA）轰击厚光刻胶时，胶层分解剧烈释放 $\text{H}_2$ 与碳氢挥发物，将靶室气压推高至 **$10^{-4}\text{ Torr}$ 量级**。高速带电离子与残余气体碰撞发生**电荷交换中性化（Charge Exchange & Beam Neutralization）**，变成中性原子继续植入晶圆，却无法被法拉第杯感应，导致系统误判剂量不足而过量注入（Dose Shift）。Lee, Tokoro & Cho（1996 IIT）经典实验证实：**只有将靶室气压压制在 $3.0\times 10^{-5}\text{ Torr}$ 以下，才不会检测到明显剂量漂移**。现代机台依赖强抽速低温泵与**压力补偿系统（Pcomp）**对抗放气，逼近互锁红线时则自动降流（Beam Current Derating）或引发束流闪断（Beam Glitch）。

### 5.4 非生产晶圆（NPW）与品质验收
- **控片（Monitor / Test Wafers）**：用于 PM 复机、重大物种切换与定期抽检，覆盖方块电阻（Rs）、免退火 ThermaWave 损伤重复性、19 nm 颗粒基线及金属污染监控（如 As 40 keV / $10^{16}/\text{cm}^2$ 标准监控配方）；
- **暖机片 / 润腔片（Seasoning Wafers）**：消除 PM 或换源后的腔壁表面**润腔效应（Seasoning Effect）**，待束流与腔体沉积进入稳态后再切入正式产品；
- **挡片（Dummy Wafers）**：主要用于存量批处理圆盘机填补空位维持动平衡。

---

## 6 工艺特征 → RTD 调度约束总映射

下表将本页所有物理与设备特征精准翻译为 CIM/RTD 调度约束，可直接跳转对应派工分幅深入学习建模与算法：

| 工艺 / 物理特征 | 转化出的 RTD 调度约束 | 约束性质 | 对应派工分幅 |
| :--- | :--- | :--- | :--- |
| 60 次重入 + MC 机械受限（3.6–8 min/批）vs 跨物种换气（20–30+ min） | 非对称序列相关换型矩阵 + s-batch 最小连跑批数 $l_f$ + 级联排空计价 | 策略优化 / 软约束 | [换型优化与派工算法](../implant/02-换型优化与派工算法.md) |
| HC / MC / HE 硬件边界、气柜端口与角度/滤波差异 | 稀疏机台准入矩阵（非等同并行机）+ 稀缺高能力机保护（Least-Flexible First） | P0 硬过滤 + 保护策略 | [异构机群与污染隔离](../implant/03-异构机群与污染隔离.md) |
| $\text{BF}_2^+/\text{Mo}^{++}$ 重叠、腔壁记忆与膜应力剥落 | 硬禁切（`Not Allowed`）、软规避（`Not Desired`）、强制 Ar 清腔时长 | P0 硬过滤 / 硬约束 | [约束体系与数据模型](../implant/01-约束体系与数据模型.md) · [异构机群与污染隔离](../implant/03-异构机群与污染隔离.md) |
| IHC 钨-卤素循环腐蚀与末期半片报废风险 | `Max Species Runtime`（Train Limit）、源残余寿命软锁、JAMP-wS 合并 PM | 硬上限 + 状态联动 | [异常工况与耗材闭环](../implant/04-异常工况与耗材闭环.md) |
| 厚胶放气（$3.0\times 10^{-5}\text{ Torr}$ 红线）与自动降流 | 认证限定强抽速/Pcomp 机台、厚胶降流实际 WPH 建模、EAP 实时束流修正完工预测 | 准入 + 动态产能 | [异常工况与耗材闭环](../implant/04-异常工况与耗材闭环.md) |
| 单片级联流水线（Cascading） | 零换型优先续跑；打断级联时将剩余排空时间叠加进切换成本 | 策略计价 | [换型优化与派工算法](../implant/02-换型优化与派工算法.md) |
| 超薄栅氧前窗（<10 min）与去胶/RTA 激活后窗 | 前后 Q-time 走廊入口限流、同物种就绪机预锁与下游产能预约 | 硬时间窗 / 跨站协同 | [前后窗口、指标与落地路线](../implant/05-前后窗口与落地路线.md) |
| 控片软到期（超期 MES 锁配方）与润腔片工时 | 控片到期缓冲窗自然空隙穿插、NPW 工时回灌 APS 有效产能 | 辅助资源联动 | [异常工况与耗材闭环](../implant/04-异常工况与耗材闭环.md) |

---

相关：[区域工艺基础总览](index.md) · [Implant 区派工档案](../implant/index.md) · [权威参考与文献索引](../implant/06-权威参考与文献索引.md)
