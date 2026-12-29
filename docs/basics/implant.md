---
title: "Implant 离子注入工艺基础"
description: "半导体前道离子注入（Ion Implantation, IMP）工艺原理、Child-Langmuir 与 WPH 第一性物理模型、HC/MC/HE 机台谱系、Cryo/Hot 卡盘温控与固态蒸发炉特性、硬件劣化机理及其向 RTD 调度约束的完整映射。"
doc_type: "zone_process"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E79", "E87", "E90", "E94"]
---

# 00 · Implant 离子注入工艺基础

<div class="keyline" markdown>

**离子注入（Ion Implantation, IMP）是用高压电场将特定带电离子加速、经磁场按荷质比精准筛选后，以可控深度、角度与剂量植入晶圆晶格的前道核心工艺。** 相比传统高温热扩散，它能在受控卡盘温度（-100 °C 低温至 650 °C 高温）下独立精确控制三维掺杂分布与晶格非晶化状态，是现代 CMOS、3D 存储、CIS 与 SiC 功率器件构建电学结构与材料改性的基石。 <span class="badge badge--done">3.0</span>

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
    <span class="spec-label">卡盘温控跨度</span>
    <span class="spec-val">-100 °C – 650 °C</span>
    <span class="spec-sub">Cryo 超浅非晶化 ↔ RT ↔ Hot/SiC 热注入</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">换型 vs 单批加工</span>
    <span class="spec-val">20–180 vs 3.6–8 min</span>
    <span class="spec-sub">换气 20–30m · 蒸发炉/卡盘变温达 1–3h</span>
  </div>
</div>

> [!TIP] 对应派工分幅
> 本页作为 `00 · 工艺物理与机台机理` 底座，聚焦 **IMP 器件整合位置、Child–Langmuir 与 WPH 物理方程、HC/MC/HE 与温控硬件架构及劣化机理**；如需直接查看 CIM/RTD 七重约束 Schema、换型/温控/链式注入算法、污染硬过滤与落地路线，请前往 **[Implant 区派工档案](../implant/index.md)**。

---

## 1 工艺定位与器件作用

在半导体前道制造（FEOL）中，离子注入利用高压静电场或射频加速带电离子并将其精准植入硅或碳化硅（SiC）晶格内部，承担两类核心任务：

- **电学掺杂（Dopant Implant）**：构建深/浅阱区（Well）、沟道阈值电压调节（Vt Adjust）、轻掺杂漏极延伸区（LDD/Extension）、防穿通晕环/口袋注入（Halo/Pocket）、多晶硅栅掺杂及源漏接触区（Source/Drain, S/D）。主流物种包括 **P 型掺杂剂**（$\text{B}^+$、$\text{BF}_2^+$、$\text{In}^+$、硼氢团簇 $\text{B}_{10}\text{H}_{14}^+ / \text{B}_{18}\text{H}_{22}^+$ 及 SiC 用 $\text{Al}^+$）与 **N 型掺杂剂**（$\text{P}^+$、$\text{As}^+$、$\text{Sb}^+$）。
- **非掺杂材料改性（Materials Modification）**：利用 $\text{Ge}^+$、$\text{Si}^+$、$\text{C}^+$、$\text{N}^+$、$\text{O}^+$、$\text{Ar}^+$ 等离子实施预非晶化注入（PAI，抑制沟道拖尾与硼瞬态增强扩散 TED）、碳共注入抑制扩散、接触孔硅化物非晶化、应力工程或刻蚀选择比改性。设备行业综述指出，**在先进 FinFET / GAA 逻辑与 3D 存储节点产线中**，非掺杂材料改性注入的工步数量甚至已超过传统硅电学掺杂 <span class="ev ev--a">A 文献/SEMI</span>。

据 Applied Materials 公开技术报告，一颗带嵌入式存储器的现代 CMOS 芯片可重入 IMP 多达 **~60 次** <span class="ev ev--b">B 原厂规格</span>，且同一层光刻掩膜下常串联执行 2–4 步不同能量/角度的**链式注入（Chain Implant）**，使 IMP 成为与光刻并列的高频重入枢纽。

---

## 2 站内工序流与真实 CMOS FEOL 微循环 {#process-flow}

在标准 CMOS 前道工艺整合序列中，阱区与阈值调节注入均**隔着薄牺牲屏氧（Sacrificial / Screen Oxide，抑制表面金属污染与轴向沟道效应）在栅氧生长之前完成**（绝不会在生长完 1–2 nm 裸露超薄栅氧后再去涂胶注入，超薄栅氧出炉必须立即由 Poly-Si 或 HKMG 封盖保护）。IMP 处于典型的 **「屏氧/光刻显影 →（多步链式）离子注入 → 灰化去胶与湿法清洗 → 快速热退火激活」** 微循环中：

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>Litho / 屏氧</strong><span class="zf-meta">0.5–2 µm 掩膜胶</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>IMP（含 Chain）</strong><span class="zf-meta">换源/温控/调束/扫描</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>Ash/Strip &amp; Clean</strong><span class="zf-meta">剥 ~100 nm 碳化胶壳</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>RTA / MSA 退火</strong><span class="zf-meta">900–1,050 °C 激活</span></div>
  </div>
  <div class="flowloop-return">上游胶厚/烘烤与显影后驻留决定放气与图形精度 · 下游去胶清洗与 Spike RTA 传导后向 Q-time 窗口</div>
</div>

### 2.1 站内六步物理节拍
1. **装载与双通道抽真空（Load & Pump Down）**：FOUP 落位 Load Port，晶圆经双 Load Lock 交替进入高真空靶室（实现同配方批次级联无缝隐藏）；
2. **源/温切换与惰性清腔（Source/Temp Setup & Inert Purge）**：跨气态物种须切断旧特气并通 **Ar** 清腔；切固态蒸发炉（$\text{In}/\text{Sb}/\text{Al}$）或切换卡盘温区（Cryo -100 °C ↔ RT ↔ Hot 500 °C）则需长达 **1–3 小时** 的热稳定与除气；
3. **起弧引出与自动调束（Beam Extraction & Auto-Tune）**：离子源电离后经质量分析磁铁按荷质比 $M/q$ 选束，调节加减速电场、能量纯度滤波（EPM）与扫描波形，经法拉第杯闭环校验束流均匀性与入射平行度；
4. **静电/机械二维扫描注入（2D Scanning Implant）**：静电卡盘（ESC）按设定卡盘温度、倾角（Tilt）与分步扭角（Quad/Octa Twist）往复扫描；
5. **剂量积分与气压补偿（Dosimetry & Pcomp）**：实时积分法拉第杯电荷并耦合靶室真空计修正电荷交换中性化误差，达标即刻关闸停束；
6. **卸载流转（Unload）**：若属单光罩 **Chain Implant** 则继续执行同机下一配方或直转下一注入机群；末步完成后送去胶清洗与退火。

### 2.2 上下游物理衔接与时间窗根源
- **上游前窗（Pre-Implant Window）**：
  1. **光刻显影后防胶形变窗（Post-Develop Litho → IMP）**：图形化光刻胶（0.5–2 µm）长时间暴露洁净室环境会吸湿膨胀或发生微图形弛豫，改变大倾角 Halo/Pocket 注入的三维栅侧壁阴影边界并加剧靶室放气，产线常设数小时至 12–24 h 受控前窗 <span class="ev ev--d">D 厂内标定</span>；
  2. **无胶全片注入前洁净窗（Pre-Clean / Screen Oxide → Blanket IMP）**：隔薄屏氧或湿洗后裸片注入须防范表面颗粒沉降与自然水膜吸附；
- **步间链式窗（Chain Implant Window）**：单掩膜串联多步注入中，首步高能量/中剂量轰击已使胶表交联放气，若中间步骤断链久等极易诱发胶裂（Blistering/Popping）与颗粒脱落；
- **下游后窗（Post-Implant → Strip/Clean → RTA）**：高剂量（$>10^{15}\text{ cm}^{-2}$）轰击令光刻胶表层氢耗尽碳化，结成约 **100 nm** 高密度硬化壳（Crust），久置吸潮或交联加深将极难剥净；且注入态晶圆含高密度点缺陷簇，须受控进入 **900–1,050 °C Spike RTA / MSA** 修复晶格并抑制瞬态增强扩散（TED）。

---

## 3 核心工艺参数与第一性产能模型 {#wph-physics}

| 核心参数 | 典型物理跨度 | 底层物理规律与硬件耦合 | 对 WPH 与机台准入的决定性影响 |
| :--- | :--- | :--- | :--- |
| **离子源形态（Gas vs. Vaporizer）** | 气态特气（$\text{BF}_3/\text{B}_2\text{H}_6/\text{PH}_3/\text{AsH}_3/\text{GeF}_4$）；固态蒸发炉（$\text{InCl}_3/\text{Sb}/\text{Al}$） | 气柜端口有限且含氟气体诱发钨-卤素循环；固态源须坩埚精确控温升华 | 气态跨物种换型 **20–30+ min**；气态切固态蒸发炉升降温稳定需 **60–120 min** <span class="ev ev--b">B 原厂规格</span> |
| **注入能量（Energy）** | 超浅结 ~100 eV 至 CIS 深光电二极管 15 MeV（5 个数量级） | **<10 keV 低能空间电荷墙**（Child–Langmuir 定律）；**>200 keV 空气高压绝缘墙** | 物理切分 HC / MC / HE 三大难互替机群；超低能靠 Accel-Decel 或团簇离子，超高能靠多价态/RF LINAC |
| **注入剂量（Dose）** | $10^{10}\text{–}10^{16}\text{ ions/cm}^2$ | 总植入电荷量正比于 $D/I_{\text{beam}}$ | 低剂量落入**机械受限区**（3.6–8 min/批），高剂量落入**束流受限区**（18–42+ min/批） |
| **卡盘温度（Chuck Temp）** | **Cryo**（-60 至 -100 °C）、**RT**（室温）、**Hot**（150–650 °C） | 低温冻结自退火获锐利非晶/晶态界面（FinFET/GAA S/D）；高温原位修复晶格（减少接触电阻或 SiC 激活） | 专用冷/热 ESC 硬件昂贵稀缺；**跨温区（Cryo ↔ RT ↔ Hot）热整定与除气长达 1–3 小时** <span class="ev ev--b">B 原厂规格</span> |
| **倾角 / 扭角（Tilt / Twist）** | Tilt $0^\circ\text{–}60^\circ$（精度 $0.1^\circ\text{–}1^\circ$）；Twist Quad（4×90°）/ Octa（8×45°） | Tilt 抑制轴向沟道或斜向打入栅底；分步 Twist 匀化三维 Fin/Gate 侧壁阴影 | 每次 Twist 叠加机械旋转开销与单步最小扫描数，隐性削减约 **1/3** 有效 WPH |

### 3.1 两道能量物理高墙与单位量纲

1. **低能端空间电荷墙（Child–Langmuir Law，<10 keV）** <span class="ev ev--a">A 文献/SEMI</span>：平行板近似下，离子源引出间隙可传输的空间电荷限制最大束流密度 $J_{\max}$（**物理单位：$\text{mA/cm}^2$**）随引出电压 $V$ 的 $3/2$ 次方急剧塌缩：

$$J_{\max}\ [\text{mA/cm}^2] = 1.72 \left(\frac{Q}{A}\right)^{1/2} V^{3/2} d^{-2}$$

式中 $Q$ 为离子电荷态（无量纲，如单价为 $1$），$A$ 为离子相对原子质量（AMU），$V$ 为引出电压（$\text{kV}$），$d$ 为引出极间隙距离（$\text{cm}$）。为在 0.2–3 keV 超浅结维持量产束流，HC 机台必须采用**加速-减速模式（Accel-Decel，如 30 keV 引出传输、靶前减速至 1–3 keV 并借 EPM 偏转滤除高能中性原子）**，或注入重分子量团簇（如 $\text{B}_{18}\text{H}_{22}^+$，使单颗分子携带 18 倍硼原子且单核等效能量降为 $1/18$）。

2. **高能端绝缘与多电荷态产额墙（>200 keV）** <span class="ev ev--a">A 文献/SEMI</span>：>200 keV 后常压空气间隙已难以紧凑绝缘单价直流高压。MC 机台借**多电荷态**（$\text{P}^{++}/\text{P}^{+++}$）倍增动能，但电离室高价态产额呈断崖衰减（如铝束流实测 $\text{Al}^+ \sim 1\text{ mA}$ → $\text{Al}^{2+} \sim 400\text{ e}\mu\text{A}$ → $\ge 3+$ 跌至 $10\text{ e}\mu\text{A}$ 量级）；>1 MeV 深层注入必须依赖**射频直线加速器（RF LINAC）**或 $\text{SF}_6$ 高压绝缘仓。

### 3.2 300 mm 单片机台第一性 WPH 方程与周期拆解

对 300 mm 晶圆（几何面积 $706.86\text{ cm}^2$，计入法拉第杯与边缘均匀性典型 $1.65\times$ 过扫描后有效扫描面积 $A_{\text{scan}} \approx 1,166.32\text{ cm}^2$），单片纯束流耗时 $t_{\text{beam}}$（s）、单片总周期 $t_{\text{total}}$（s）与产能 $\text{WPH}$ 满足：

$$t_{\text{beam}} = \frac{D \cdot A_{\text{scan}} \cdot q \cdot e}{I_{\text{beam}}}, \qquad t_{\text{total}} = t_{\text{mech}} + n_{\text{twist}} \cdot \max\!\left(\frac{t_{\text{beam}}}{n_{\text{twist}}},\; t_{\text{min\_pass}}\right) + (n_{\text{twist}} - 1) \cdot t_{\text{twist}}, \qquad \text{WPH} = \frac{3600}{t_{\text{total}}}$$

其中 $e = 1.602 \times 10^{-19}\text{ C}$，$I_{\text{beam}}$ 为电束流（$\text{A}$），$t_{\text{mech}} \approx 7.2\text{ s}$（对应 500 WPH 机械极限 <span class="ev ev--b">B 原厂规格</span>），$t_{\text{min\_pass}}$ 为单步均匀性最小往复扫描下限。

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
  <text x="16" y="39" class="f-sub">按 500 WPH 机械基线与第一性方程核算（上线须按本厂 EAP Recipe 实测分位数标定）</text>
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
  <text x="531" y="58" text-anchor="middle" class="f-badge" fill="var(--danger)">气态跨物种换型 ~30 min</text>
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
<figcaption>图 1 · 300 mm 单片式注入机典型配方周期分解：中束流（MC）存在极强“换型放大器”效应（若遇 60–180 min 卡盘变温或固态蒸发炉切换更等价损失 15–30 批产出），而超低能与厚胶放气降流则引发剧烈周期膨胀。</figcaption>
</figure>

---

## 4 主流设备谱系（HC / MC / HE）与温控特化子群 {#equipment}

| 对比维度 | 大束流（High Current, HC） | 中束流（Medium Current, MC） | 高能（High Energy, HE） |
| :--- | :--- | :--- | :--- |
| **典型能量范围** | ~100 eV–80 keV；扩展型（如 Purion H200）达 230 keV <span class="ev ev--b">B 原厂规格</span> | ~2 keV–300 keV（`+`）/ 600 keV（`++`），三价最高 ~900 keV–1 MeV | >200 keV 至 8–15 MeV（RF LINAC 多腔串联谐振加速） |
| **典型剂量与束流** | $10^{13}\text{–}10^{16}\text{ cm}^{-2}$；常规 ~30 mA，高效源 >40 mA | $10^{11}\text{–}10^{14}\text{ cm}^{-2}$；10 µA–2 mA | $10^{10}\text{–}10^{13}\text{ cm}^{-2}$；µA 至亚 mA 级 |
| **温控与特化变体** | 广泛选配 **Cryo ESC（-60 至 -100 °C）** 与 **Hot ESC（150–500 °C）** 服务 FinFET/GAA S/D 及 PAI | 高精度多角度（±0.1°）+ 固态蒸发炉（In/Sb）；**SiC 版支持 500–650 °C 高温卡盘** | 强低温泵抗厚胶高能放气；CIS 深光电二极管超低金属污染专机 |
| **代表厂商与机型** | **AMAT**：VIISta Trident / HCP<br>**Axcelis**：Purion H / Dragon / H200<br>**Nissin**：CLARIS（团簇 USJ） <span class="ev ev--b">B 原厂规格</span> | **AMAT**：VIISta 900XP / 900 3D<br>**Axcelis**：Purion M（含 SiC 版）<br>**Nissin**：EXCEED3000AH / 9600A | **Axcelis**：Purion XE / EXE / VXE / XEmax<br>**AMAT**：VIISta 3000XP / HEXP<br>**SEN**：S-UHE |
| **调度核心矛盾** | **Dose-Limited** 为主；离子源高功率腐蚀快、Cryo/Hot 卡盘跨温热整定耗时极长（1–3 h） | **Mechanical-Limited**（450–500 WPH 上限）；气源/蒸发炉切换是头号 OEE 黑洞 | 全厂台数极少的高资本稀缺资源，须严防被普通低能配方降级占满 |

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
  <text x="110" y="88" class="w-zone" fill="var(--primary)">HC · 大束流（含 Cryo / Hot 卡盘）</text>
  <text x="110" y="106" class="w-note">S/D、LDD、Poly Gate、USJ、PAI 改性</text>
  <text x="110" y="123" class="w-sub">Accel-Decel + EPM / 团簇离子 · 常规 ~30–40+ mA</text>
  <rect x="245" y="128" width="300" height="105" rx="6" fill="var(--accent)" fill-opacity="0.16" stroke="var(--accent)" stroke-width="1.8" />
  <text x="259" y="152" class="w-zone" fill="var(--accent)">MC · 中束流（含 Vaporizer / SiC 热版）</text>
  <text x="259" y="170" class="w-note">Well、Vt Adjust、Quad/Octa Halo、Chain 多步</text>
  <text x="259" y="187" class="w-sub">多电荷态（+/++/+++） · 10 µA–2 mA · 换型最敏感</text>
  <rect x="487" y="163" width="225" height="100" rx="6" fill="var(--ok)" fill-opacity="0.16" stroke="var(--ok)" stroke-width="1.8" />
  <text x="500" y="187" class="w-zone" fill="var(--ok)">HE · 高能（High Energy）</text>
  <text x="500" y="205" class="w-note">逆向深阱、CIS 光电二极管、3D NAND</text>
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
<figcaption>图 2 · HC / MC / HE 三大机群物理领地：现代 300 mm 全面采用单片静电卡盘级联（Single-Wafer Cascading）取代存在锥角效应（Cone-Angle）且需补挡片配重的 200 mm 圆盘批处理机（Batch Wheel）。</figcaption>
</figure>

---

## 5 关键硬件子系统与物理劣化机理 {#5-关键硬件子系统与物理劣化机理}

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
    <text x="26" y="57" class="s-box-t">1. 离子源与蒸发炉</text>
    <text x="26" y="74" class="s-box-d">含氟气体钨-卤素腐蚀阴极</text>
    <text x="26" y="90" class="s-box-d">In/Sb 固态炉 1–2h 升降温</text>
    <path d="M182 74 L198 74" stroke="var(--fg-muted)" stroke-width="1.5" />
    <polygon points="198,70 205,74 198,78" fill="var(--fg-muted)" />
    <rect x="206" y="38" width="166" height="72" rx="7" fill="var(--bg-subtle)" stroke="var(--danger)" stroke-width="1.5" />
    <text x="216" y="57" class="s-box-t">2. 质量分析磁铁</text>
    <text x="216" y="74" class="s-box-d">按 M/q 选束；BF₂⁺/Mo⁺⁺</text>
    <text x="216" y="90" class="s-box-d">质量重叠与腔壁应力膜剥落</text>
    <path d="M372 74 L388 74" stroke="var(--fg-muted)" stroke-width="1.5" />
    <polygon points="388,70 395,74 388,78" fill="var(--fg-muted)" />
    <rect x="396" y="38" width="166" height="72" rx="7" fill="var(--bg-subtle)" stroke="var(--accent)" stroke-width="1.5" />
    <text x="406" y="57" class="s-box-t">3. 加减速与 EPM 滤波</text>
    <text x="406" y="74" class="s-box-d">滤高能中性粒子 / 多价态</text>
    <text x="406" y="90" class="s-box-d">RF LINAC 与 Auto-Tune</text>
    <path d="M562 74 L578 74" stroke="var(--fg-muted)" stroke-width="1.5" />
    <polygon points="578,70 585,74 578,78" fill="var(--fg-muted)" />
    <rect x="586" y="38" width="158" height="72" rx="7" fill="var(--bg-subtle)" stroke="var(--ok)" stroke-width="1.5" />
    <text x="596" y="57" class="s-box-t">4. 温控级联靶室</text>
    <text x="596" y="74" class="s-box-d">Cryo(-100°C)/Hot(650°C)</text>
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
    <text x="26" y="157" class="s-rtd-t">源寿命软锁 &amp; 固态成簇</text>
    <text x="26" y="174" class="s-rtd-d">Max Species Runtime</text>
    <text x="26" y="191" class="s-rtd-d">末期禁长批 / JAMP-wS</text>
    <rect x="206" y="138" width="166" height="72" rx="7" fill="var(--primary-soft)" stroke="var(--primary-border)" stroke-width="1" />
    <text x="216" y="157" class="s-rtd-t">P0 污染硬过滤矩阵</text>
    <text x="216" y="174" class="s-rtd-d">Not Allowed 硬禁切</text>
    <text x="216" y="191" class="s-rtd-d">强制 Ar 清腔 + 润腔片</text>
    <rect x="396" y="138" width="166" height="72" rx="7" fill="var(--primary-soft)" stroke="var(--primary-border)" stroke-width="1" />
    <text x="406" y="157" class="s-rtd-t">非对称换型 &amp; 稀缺保护</text>
    <text x="406" y="174" class="s-rtd-d">Minor(&lt;3m) vs Major(30m+)</text>
    <text x="406" y="191" class="s-rtd-d">Chain 多步不断链保护</text>
    <rect x="586" y="138" width="158" height="72" rx="7" fill="var(--primary-soft)" stroke="var(--primary-border)" stroke-width="1" />
    <text x="596" y="157" class="s-rtd-t">温区 Campaign + 动态WPH</text>
    <text x="596" y="174" class="s-rtd-d">Cryo/Hot 1–3h 热整定</text>
    <text x="596" y="191" class="s-rtd-d">厚胶降流实时完工修正</text>
  </g>
</svg>
<figcaption>图 3 · 注入机四大硬件子系统与 RTD 核心约束的一一对应关系。</figcaption>
</figure>

1. **IHC 离子源钨-卤素循环与固态蒸发炉热惯性**：现代间接加热阴极（IHC）离子源寿命虽推升至 **>300 小时**（单机目标可用率 **>95%** <span class="ev ev--b">B 原厂规格</span>，但全厂综合可用率受换源与故障制约在 SMT2020 基准中约为 **~80%** <span class="ev ev--a">A 文献/SEMI</span>）。通入含氟特气（$\text{BF}_3/\text{GeF}_4/\text{SiF}_4$）会引发**钨-卤素循环（Tungsten-Halogen Cycle）**刻蚀沉积电弧室，导致阴极击穿（6–8 h UDT + 半片剂量报废）；而 $\text{In}/\text{Sb}/\text{Al}$ 等固态源需坩埚加热升华，升降温与蒸汽压稳定耗时 **1–2 小时**。
2. **两类交叉污染物理根源**：① **直接荷质比重合**——如 $\text{BF}_2^+$（AMU = 48, 49）与电弧室钼件二价离子 $\text{Mo}^{++}$（$M/q = 47.5\text{–}50$）直接重叠 <span class="ev ev--b">B 原厂规格</span>；② **腔壁记忆与异号应力膜剥落**——如低能磷沉积强拉应力膜与硼压应力膜交替时龟裂脱落，击穿前道金属污染 **`< 10⁹–10¹⁰ atoms/cm²`** 红线。
3. **厚胶放气与电荷交换中性化**：高能/大束流轰击 0.5–2 µm 光刻胶释放大量 $\text{H}_2/\text{CH}_x$，若靶室气压突破 **$3.0\times 10^{-5}\text{ Torr}$** 无漂移上限（Lee et al., 1996 *IIT* <span class="ev ev--a">A 文献/SEMI</span>）升至 $10^{-4}\text{ Torr}$，高速离子将与残气发生电荷交换变成法拉第杯无法计量的中性原子导致过量注入；机台 Pcomp 逼近互锁极限时自动**降流（Beam Derating）**，使单批耗时翻倍。
4. **Cryo / Hot 静电卡盘热整定与冷阱再生**：Cryo ESC（-100 °C）切回室温或高温前必须升温烘烤除水防凝露，运行一定时长还须执行冷阱除霜再生（Cryo Regeneration）；Hot ESC（300–650 °C）切回室温或低温则受高真空辐射散热极慢制约，单次跨温区切换耗时 **1–3 小时** <span class="ev ev--b">B 原厂规格</span>。

---

## 6 工艺特征 → RTD 调度约束总映射（对齐 P0–P4 仲裁序列）

| 工艺 / 物理特征 | 转化出的 RTD 调度约束 | P0–P4 仲裁层级 | 对应派工分幅 |
| :--- | :--- | :--- | :--- |
| HC/MC/HE 物理边界、气柜/蒸发炉挂载、Cryo/Hot 卡盘配置与 Pcomp 认证 | 稀疏机台准入矩阵（非等同并行机）硬校验 | **P0 硬约束过滤** | [01 · 约束体系与数据模型](../implant/01-约束体系与数据模型.md) · [03 · 异构机群与污染隔离](../implant/03-异构机群与污染隔离.md) |
| $\text{BF}_2^+/\text{Mo}^{++}$ 重叠、腔壁记忆剥落与同物种最长连跑劣化 | `Not Allowed` 硬禁切、卸载后强制 Ar 清腔时长、`Max Species Runtime` 硬顶 | **P0 硬约束过滤** | [01 · 约束体系与数据模型](../implant/01-约束体系与数据模型.md) · [03 · 异构机群与污染隔离](../implant/03-异构机群与污染隔离.md) |
| IHC 源末期击穿半片报废、前后道 Q-time（显影后胶窗/去胶退火窗）与 Chain 串联窗 | 源残余寿命末期禁长批软/硬锁；走廊入口限流与濒危 CQT 红区救窗、Chain 不断链预约 | **P0/P1 风险护栏** | [04 · 异常工况与耗材闭环](../implant/04-异常工况与耗材闭环.md) · [05 · 前后窗口与落地路线](../implant/05-前后窗口与落地路线.md) |
| Super Hot / Hot Lot 打断 Campaign 引发双向换源 + 确认片巨额恢复代价 | 2%–3% 配额严控、优先匹配已加载同物种同温区机台、最小双向扰动选机 | **P2 受控战略急单** | [02 · 换型优化与派工算法](../implant/02-换型优化与派工算法.md) |
| MC 单批 3.6–8m vs 换气 20–30m / 蒸发炉 1–2h / Cryo↔Hot 卡盘变温 1–3h | 多维非对称 Setup 矩阵 + 温区/物种两级 Campaign $(l_f, u_f)$ + 级联排空计价 + 稀缺机保护 + ATCSR / CP 滚动排程 | **P3 区域效率优化** | [02 · 换型优化与派工算法](../implant/02-换型优化与派工算法.md) · [03 · 异构机群与污染隔离](../implant/03-异构机群与污染隔离.md) |
| 厚胶放气降流（耗时翻倍）、控片软到期锁配方与 FDC 电弧/闪断预警 | EAP 实时束流动态修正 ETA、控片自然换型空隙穿插、JAMP-wS 换源合并与 CBM/VM 闭环 | **跨系统实时闭环** | [04 · 异常工况与耗材闭环](../implant/04-异常工况与耗材闭环.md) |

---

相关：[区域工艺基础总览](index.md) · [Implant 区派工档案](../implant/index.md) · [06 · Implant 权威参考与文献索引](../implant/06-权威参考与文献索引.md) · [约束模型](../method/constraints.md)
