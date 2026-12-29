---
title: "Metrology 量测与检测工艺基础"
description: "半导体 300mm 量测与检测（Metrology & Inspection）四类物理探针机理、ADI/AEI/API/ACI 分工、TMU 与 MAM 产能模型（跨机群节拍跨度 vs 同机采样密度跨度）、六大主流平台架构、Stand-Alone vs IM 权衡及向 RTD 调度约束的完整映射。"
doc_type: "zone_process"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E30", "E79", "E87", "E90", "E94", "E120", "E133", "E142"]
---

# 00 · Metrology 量测与检测工艺基础

<div class="keyline" markdown>

**量测与检测（Metrology & Inspection）虽不直接增减晶圆上的任何原子，却是 300 mm 先进晶圆厂的“免疫系统”与“控制神经中枢”。** 它以亚纳米不确定度提取关键尺寸（CD）、三维纳米片轮廓、套刻误差（Overlay）、超薄膜厚与缺陷坐标图谱，门控批次放行、驱动光刻/刻蚀/CMP 的 Run-to-Run（R2R）参数闭环，并在工艺偏移演变为百万美元级报废雪崩前触发上游机台联锁阻断。 <span class="badge badge--done">3.0</span>

</div>

<div class="spec-grid">
  <div class="spec-card">
    <span class="spec-label">工艺控制 WFE 投资占比</span>
    <span class="spec-val">12%–15%+</span>
    <span class="spec-sub">3nm/2nm 节点（28nm 成熟节点约 8%–10%）</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">跨机群 vs 同机耗时跨度</span>
    <span class="spec-val">10–30× 同机</span>
    <span class="spec-sub">SE 膜厚 200+ WPH vs EBI 4–6+ min/片；同机随点数/抽片数差 10–30 倍</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">2nm 关键层套刻预算</span>
    <span class="spec-val">~1.0–1.5 nm</span>
    <span class="spec-sub">3σ On-Product Overlay · TMU ≤ 10% 容差</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">前道总周期占比</span>
    <span class="spec-val">&gt; 10% CT</span>
    <span class="spec-sub">SPIE 基准：排队与跨区整盒搬运主导量测延迟</span>
  </div>
</div>

> [!TIP] 对应派工分幅
> 本页作为 `00 · 工艺物理与机台机理` 底座，聚焦 **四大物理探针机理、TMU/MAM 第一性产能方程、六大 300mm 平台架构与硬件匹配边界**；如需查看 Kingman 过度抽检悖论 SVG、W@R + IS+IMM 动态跳检、LIFO 分层防饥饿、VM（$R^2>0.95$）+ E133 闭环及 Tool Matching 软绑定溢出机制，请前往 **[Metrology 量测区派工档案](../metrology/index.md)**。

---

## 1 工艺定位与“双重身份”

在 3nm / 2nm 环绕栅极（GAA）纳米片与 200+ 层高深宽比 3D NAND 制造中，单片 300 mm 晶圆历经逾 **1,000 道**工序，在制估值达 **18,000–24,000 美元** <span class="ev ev--c">C 案例/估算</span>；单颗 **5–10 nm** 桥接微粒或 **1.5 nm** 级套刻失准即可摧毁整片良率。工艺控制体系按物理使命严格二分为：

- **量测（Metrology — Measuring the Known）**：在切割道专用靶标（Scribe-line Target）或芯片有源区特征（In-Die）上，定量测量关键尺寸（CD）、侧壁倾角（SWA）、套刻误差（Overlay）、薄膜厚度与复折射率 $(n, k)$，核心使命是计算工艺偏离中心线的幅度并经 **SEMI E133** 向光刻/刻蚀/CMP 注入 R2R 补偿量。
- **检测（Inspection — Scanning for the Unknown）**：对全片或版图高风险热点区（Care Area）执行高速宽谱光学或多电子束扫描，搜寻微粒、划伤、图形断线/桥接及埋层电学开短路，输出标准 **KLARF（KLA Results File）** 缺陷坐标图谱，送复检电镜（Review SEM）与自动缺陷分类（ADC）裁决批次 Hold 与上游锁机。

这赋予了 Metrology 在 CIM/RTD 中独一无二的**双重身份**：在物理物流上是消耗机时与 OHT 天车运力的**服务消费者**，在控制信息流上则是决定主瓶颈机台敢不敢继续开机的**控制数据生产者**。

---

## 2 站内工序流与 ADI / AEI / API / ACI 微循环 {#process-flow}

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>上游工艺出片</strong><span class="zf-meta">Litho / Etch / CMP / TF</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>动态抽检门控</strong><span class="zf-meta">W@R / IS+IMM / VM</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>装卸对准扫描</strong><span class="zf-meta">E87 · PR对准 · MAM</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>E133 / KLARF</strong><span class="zf-meta">R2R 补偿 / ADC 复检</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>放行 / 联锁</strong><span class="zf-meta">Pass / Rework / Inhibit</span></div>
  </div>
  <div class="flowloop-return">即便盒内仅抽测 1–2 片（Partial FOUP），300mm OHT 仍须整盒搬运 8.5 kg FOUP 并经历完整开门扫槽与真空/对准开销</div>
</div>

### 2.1 站内五步物理节拍
1. **FOUP 到港与槽位映射（Load & E87 Slot Map）**：OHT 降落整盒 FOUP 至 EFEM Load Port；3-FOUP 随机存取平台通过提前预装盒（Pre-Staging）隐藏 OHT 交接延迟。
2. **抽真空与双级图形对准（Vacuum Pump & Global/Local PR）**：电子束（CD-SEM / EBI / Review SEM）与在线 XPS 须经 Load-Lock 抽高真空；随后先在 2–3 个宏观标记完成全局对准（Global Alignment），高倍电子束还须在紧邻测点外围的唯一辅助特征完成局部图形识别（Local Pattern Recognition, PR），严防电子束预扫直接轰击待测 EUV 光刻胶引发胶收缩（Resist Shrinkage）失真。
3. **步进采集与物理反演（MAM / Defect Scan）**：工件台按 Recipe 点位高速步进（Move-Acquire-Measure）或连续条带（Swath）扫描解算。
4. **自动化数据判异与 R2R 注入**：实测参数经 SEMI E30/E133 更新上游 R2R 线程与 SPC 控制图；超控制/规格限（OOC/OOS）先比对黄金标准片健康态，确认属实即刻触发批次 **Engineering Hold** 与上游工艺腔 **Inhibit**。
5. **归槽卸载（Unload）**：合格放行下站，ADI 超差转剥胶重做（Rework），主检高疑缺陷盒直推 Review SEM 复核。

---

## 3 四类物理探针机理与六类工站分工 {#probes}

### 3.1 光子、电子、X 射线与皮秒声波的物理边界

- **CD 与三维纳米形貌（CD-SEM vs. OCD 混合量测）**：
  - **CD-SEM**：聚焦电子束激发二次电子（SE，表征边缘形貌）与背散射电子（BSE，表征深沟底与原子序数衬度）。IEEE IRDS 指出 SEM 物理分辨极限约 **0.5 nm**，Hitachi CG7300 在 800 V 标称分辨率 **1.65 nm**（动态重复精度 **0.12 nm**） <span class="ev ev--b">B 原厂规格</span>。High-NA EUV 薄胶采用 **100 V** 超低着陆电压防胶缩，而 200+ 层 3D NAND 深沟道孔则需 **30–60 kV 高压 SEM（HV-SEM）** 穿透探底。
  - **OCD（光学散射测量，Scatterometry）**：宽谱偏振光照射周期光栅，依托严格耦合波分析（RCWA）逆向物理模型与机器学习实时反演顶/底 CD、侧壁角与 GAA 多层纳米片内缩深度（Indent）。无损高速（60–120+ WPH），但特征 $<10\text{ nm}$ 时光学参数强耦合，须以 TEM / CD-AFM / X 射线做**混合量测（Hybrid Metrology）**锚定真值 <span class="ev ev--a">A 文献/SEMI</span>。
- **套刻误差（Overlay：IBO 成像 vs. DBO 衍射）**：
  - **IBO（Image-Based）** 对 AIM / rAIM 盒中盒靶标明场直接成像求对称中心；**DBO / SCOL（Diffraction-Based）** 测量带预设正负偏置周期光栅的 $\pm 1$ 级衍射光强不对称度，突破光学成像瑞利极限成为 5nm–2nm 主力，但对非对称 CMP 靶标形变敏感，先进线常以 DBO 高频在线监控配合 HV-SEM 器件内套刻（In-Die Overlay）校准。
- **薄膜与元素表征（SE / SR / 在线 XPS & LE-XRF / XRR / 皮秒激光超声）**：
  - **光谱椭偏（SE）与光谱反射（SR）**：190–1700 nm 测偏振态 $(\Psi, \Delta)$ 解析亚纳米介质膜厚，吞吐高达 **100–250+ WPH**；
  - **在线 XPS / LE-XRF** 无损解析 ~10 nm 超薄膜化学键态与 SiGe 锗组分；**XRR（X 射线反射率）** 以掠入射条纹提供绝对厚度溯源基准，但单点耗时分钟级；
  - **皮秒激光超声（Picosecond Ultrasonics）**：飞秒/皮秒激光在金属表层激发高频声波脉冲测回波飞行时间，突破不透明金属光学盲区，无损测 **50 Å – 35 µm** 铜/阻挡层厚度（单点 **3–5 s**） <span class="ev ev--b">B 原厂规格</span>。
- **图形缺陷漏斗（激光暗场 → BBP 明场 → 25 束 EBI → CFE Review SEM）**：
  - 300 mm 晶圆表面积达 $7.07 \times 10^{16}\text{ nm}^2$——单电子束若以 100 MHz 像素率按 $10\text{ nm}$ 步长全片普查，单片竟需 **~82 天**！因此工业界严格构建分级检测漏斗：**无图形激光暗场（100–200+ WPH）** 监控裸片颗粒 → **宽谱等离子体明场 BBP（DUV/VUV，1–3 min/片，20–60 WPH）** 全片高速图形比对 → **5×5（25 束）多电子束 EBI（热点 Care Area 电压衬度 VC 扫描，4–6 min/片，10–15 WPH）** 捕杀光学不可见的埋层电学开短路 → **冷场发射（CFE）Review SEM + ADC** 依据 KLARF 坐标高倍拍图分类。

### 3.2 六类量测与检测工站物理节拍与调度属性全景表

| 工站类别 | 核心物理探针与代表设备 | 跨机群典型节拍 / WPH 量级 | 工艺可逆性与定位 | RTD 调度复杂度与核心矛盾 |
| :--- | :--- | :--- | :--- | :--- |
| **ADI（显影后量测）** | DBO/IBO 套刻、低能 CD-SEM、OCD（YieldStar、Archer、CG7300） | 套刻单点 MAM 低至 **0.35 s**；CD-SEM 典型 **55–72 WPH** <span class="ev ev--b">B 原厂规格</span> | **唯一可剥胶返工（Rework）窗口** | **极高**：直连 EUV/ArFi 光刻 R2R 闭环与 SAW 先导片放行；受胶后 Q-time 漂移约束 |
| **AEI（刻蚀后量测）** | 3D OCD、HV-SEM（60 kV）、In-Die 套刻（PRISM、Atlas G6、CV7300） | OCD **60–120 WPH**；深孔多点 HV-SEM 可低至 **15–40 WPH** | 图形已永久刻入硅/介质，**不可返工** | **高**：同时喂给刻蚀 APC 与下层光刻场内高阶补偿；强受 Tool Matching 约束 |
| **API（CMP 抛光后）** | 联机光学 IM、独立 SE/SR、皮秒激光超声（IMPULSE、MetaPULSE） | 联机 IM 滞后仅 **~3 片（5–10 min）**；独立超声 **3–5 s/点** | 欠抛可补抛，过抛直接报废 | **中高**：抛光垫非线性衰减强依赖片级/批级紧闭环；IM 宕机须秒切独立站兜底 |
| **ACI（清洗/沉积后）** | 光谱椭偏 SE/SR、无图形激光微粒、在线 XPS/XRF、XRR | **SE/SR 与无图形激光高达 100–250+ WPH**；特种 XPS/XRR 较慢 | 清洗后紧贴硬防氧化走廊 | **中高**：常规膜厚产能充裕，但嵌在 Wet→Furnace/Epi 走廊中排队即拖爆 Q-time |
| **光学图形主检（BBP/DF）** | SR-DUV 明场 BBP、高敏激光暗场（KLA 29xx/39xx、Enlight 3） | 暗场 **30–100+ WPH**；高敏明场 BBP **1–3 min/片（20–60 WPH）** | 良率漂移早期吹哨人 | **高**：单机资产极昂贵，过抽检即触发 Kingman 排队爆炸反噬全厂 W@R |
| **电子束检测与复检（EBI/Review）** | 25 束 EBI、CFE Review SEM（HMI eScan 1100、eSL10、SEMVision H20） | 多束热点 EBI **~4–6 min/片（10–15 WPH）**（若高分辨全片大区扫描达**数十分钟至小时级/片**） | 埋层电学缺陷与真假缺陷终审官 | **极高（绝对窄口）**：严赖版图 Care Area 与 AI 预过滤剥离 1,000:1 虚警洪峰 |

---

## 4 精密指标（TMU）与两层产能非线性方程 {#capacity-physics}

### 4.1 TMU（总测量不确定度）与 2nm 套刻预算传导
单机静态重复精度无法衡量跨机台一致性。工业界采用 IBM 学者 Archie & Banke 建立的 Mandel 误差变量回归定义 **TMU（Total Measurement Uncertainty）** <span class="ev ev--a">A 文献/SEMI</span>：

$$\text{TMU} = \sqrt{D_M^2 - U_{\text{RMS}}^2} \;\le\; 10\% \times \text{Process Tolerance}$$

其中 $D_M$ 为待评机台对基准系统（RMS，如 CD-AFM/TEM）的净回归残差，$U_{\text{RMS}}$ 为基准自身不确定度。当 **2nm 节点关键层套刻预算收紧至 `~1.0–1.5 nm`（$3\sigma$）** 时 <span class="ev ev--a">A 文献/SEMI</span>，量测系统自身允许的 TMU 与机台间匹配差（TTTM）仅剩 **0.1–0.2 nm 量级**！这迫使工艺端采取两项直接冲击 RTD 的手段：① 加密片内采样点与多波长平均（拉长单盒机时）；② 限制关键层仅能在 1–2 台指纹高度匹配的机台上运行（撕裂并行排队池）。

### 4.2 厘清两层耗时跨度：跨机群节拍差异 vs. 同机台 `10–30×` 盒级配方差异

> [!IMPORTANT] 产能建模物理纠偏：严禁混淆“跨机群硬件差异”与“同机 Recipe 密度差异”
> 光学膜厚机（SE/SR，秒级/片）与电子束/明场全片缺陷扫描机（BBP/EBI，分钟至数十分钟/片）属于**物理探针截然不同的独立机群**，绝不会混跑在同一台设备上。真正令**同一台量测或检测机台**按“平均片数/盒数”排程彻底失效的，是**盒内抽测片数 $N_{\text{wafers}}$ 与片内测点数/扫描面积 $N_{\text{sites}}$ 的双乘积放大**：

对任意一台给定机台，完成 1 个抽检 FOUP 的总占用周期 $T_{\text{FOUP}}$ 服从第一性两级线性叠加方程：

$$T_{\text{FOUP}}(r) = T_{\text{port\_E87}} + N_{\text{wafers}}(r) \cdot \Bigl(T_{\text{wafer\_OH}} + N_{\text{sites}}(r) \cdot T_{\text{MAM}}(r)\Bigr)$$

其中 $T_{\text{port\_E87}}$ 为整盒开门扫槽开销，$T_{\text{wafer\_OH}}$ 为单片传片、抽真空与 Global/Local PR 对准固定开销，$T_{\text{MAM}}$ 为单点步进测量耗时（或单位面积 Swath 扫描耗时）：
- **同台套刻 / CD-SEM / OCD 跨度示例**：设 $T_{\text{port\_E87}}=25\text{ s},\ T_{\text{wafer\_OH}}=25\text{ s},\ T_{\text{MAM}}=0.5\text{ s}$。常规稳态监控批（**抽 2 片 × 9 点**）整盒仅需 **$84\text{ s}$（~1.4 min）**；而新光罩导入/异常排查批（**全盒 25 片 × 160 点高阶场内网格**）整盒耗时飙升至 **$2,650\text{ s}$（~44.2 min）**——**同一台机台、相邻两个 FOUP，真实机时消耗相差 31.5 倍！**
- **同台 BBP / EBI 检测机跨度示例**：常规热点窄带抽检（**抽 2 片 × 15% Care Area**）整盒约 **3–5 min**；切入工程全片超低像素全检（**10–25 片 × 100% Die Area**）同一台检测机即被锁死 **45–120+ min**（跨度 **10–30 倍**），高变异系数 $c_s \gg 1$ 直接在 Kingman 排队方程 $\frac{c_a^2+c_s^2}{2}\frac{\rho}{1-\rho}$ 中引发排队爆炸。

---

## 5 全球六大 300mm 工艺控制平台与 Stand-Alone vs. IM 权衡 {#platforms}

全球 300 mm 量测与检测设备高度集中于 **KLA、ASML（含 HMI）、Applied Materials、Hitachi High-Tech、Onto Innovation 与 Nova** 六大原厂（合计占据全球前道工艺控制 WFE 市场逾八成份额，其中 KLA 在光学图形缺陷与套刻/膜厚领域居绝对主导地位 <span class="ev ev--c">C 案例/估算</span>）：

| 原厂 | 代表 300mm 主力平台 | 核心物理探针与硬件特化亮点 | MES 能力矩阵锁定场景 |
| :--- | :--- | :--- | :--- |
| **KLA** | **Archer™ 750/800**、**SpectraShape™ 11k**、**29xx/39xx（3935）**、**eSL10™** <span class="ev ev--b">B 原厂规格</span> | Archer 800 多色聚焦与 mTIS 校正；39xx 可调谐 SR-DUV 宽谱等离子体明场 BBP；eSL10 高通量电子束配 Simul-6 同步信号与 AI 滤虚警 | ≤5nm/2nm 图形缺陷主检、亚纳米套刻与三维 OCD |
| **ASML (HMI)** | **YieldStar 380G/500/1385/1390**；**HMI eScan® 1100** <span class="ev ev--b">B 原厂规格</span> | YieldStar 主导 DBO 衍射套刻（与 TWINSCAN Scanner 原生闭环）；eScan 1100 量产 **5×5（25 束）多电子束**（较单束提速达 15×） | EUV/ArFi 套刻/焦距紧闭环、≤3nm 热点电压衬度（VC）检测 |
| **Hitachi High-Tech** | **CG6300 / CG7300**、**CV7300（60 kV）**、**GT2000（100 V）** <span class="ev ev--b">B 原厂规格</span> | **3-FOUP 随机存取 EFEM**（0.12 nm 重复精度、~72 WPH 标称）；CV7300 60 kV 穿透 200+ 层深孔；GT2000 超低能护 High-NA EUV 胶 | 全世代在线 CD/EPE 量测与 3D NAND 超深孔底量测 |
| **Applied Materials** | **SEMVision® G10/H20**、**Enlight® 3**、**PROVision® 3E / PrimeVision™ 10** <span class="ev ev--b">B 原厂规格</span> | 室温**冷场发射（CFE）**纳米束电子枪（分辨率提 50%、成像提速达 10×）；Enlight 光学主检借 **ExtractAI** 直连 SEMVision 闭环 | 光学发现 → CFE 电镜复检 ADC 分钟级异常阻断闭环 |
| **Nova** | **PRISM / PRISM 2**、**VeraFlex® IV / XF** <span class="ev ev--b">B 原厂规格</span> | PRISM 融合光谱椭偏 + 光谱干涉（SI）；VeraFlex 实现腔外无损量产级在线 **XPS 与低能 XRF** | GAA 纳米片复杂三维轮廓与超薄高 $k$/SiGe 化学态在线监控 |
| **Onto Innovation** | **Atlas® V/G6**、**IMPULSE® V/+（IM）**、**MetaPULSE® / Echo™**、**Dragonfly® G3** <span class="ev ev--b">B 原厂规格</span> | Atlas OCD；IMPULSE 嵌入式 CMP 联机量测；MetaPULSE/Echo **皮秒激光超声**测不透明金属膜栈 | GAA OCD、CMP 联机片级 R2R 控制与多层金属互连测厚 |

### 独立站（Stand-Alone）vs. 联机集成量测（Integrated Metrology, IM）工程权衡

| 评估维度 | 独立量测站（Stand-Alone） | 嵌入式联机量测（Integrated Metrology, IM） | CIM / RTD 架构启示 |
| :--- | :--- | :--- | :--- |
| **R2R 反馈滞后** | 批次级（Lot-to-Lot），含 OHT 与排队达 **1–12 小时** | **片级（Wafer-to-Wafer），仅 5–10 min（滞后 ~3 片）** | 高漂移 CMP 与关键薄膜/刻蚀优先配 IM 斩断盲跑窗口 |
| **主机可用率耦合** | 物理完全解耦：量测宕机不停工艺主机 | **强耦合**：IM 故障或节拍慢于工艺腔将直接卡停千万美元工艺主机！ | **必须硬化 IM 宕机自动 Bypass + Ex-Situ 独立站兜底路由** |
| **OHT 物流消耗** | 抽 1 片亦须跨 Bay 往返搬运 8.5 kg 整盒 FOUP | 主机 EFEM 机械手内部顺带测完，**零额外 OHT 搬运** | 大幅压缩 Post-CMP / Pre-Diff 紧走廊的物流耗时 |

---

## 6 硬件匹配红线与黄金标准片（Golden Wafer）机理 {#matching-golden}

1. **卡盘地形（Stage Map）与电子束指纹差异**：高翘曲 3D NAND/DRAM 晶圆在不同套刻机卡盘上的吸附局部倾角微差会直接混入套刻读数。未经机台间偏置扣除或未向 R2R 传递 `metrology_tool_id` 上下文时，随意扩池混跑会把**机差误判为工艺漂移**；且 **Pre/Post 差值量测（如刻蚀/CMP 去除量）必须 100% 锁死同一台物理量测机**。
2. **PR 局部对准可移植性（隐性宕机源）**：同一 Recipe 跨机下发若光学照明对比度未校准，会频繁触发 `PR_FAIL` 暂停等待人工远程框选，造成 MES 显示 `PRODUCTIVE` 实则吞吐腰斩的隐性损耗。
3. **Golden Wafer 每日巡检与双向故障隔离**：每班/每日以溯源至 RMS 的黄金标准片监控机台自身漂移——产线报 OOS 时先查当班 Golden 片，以毫秒级区分“量测机自漂（锁量测机禁发 R2R）”与“上游工艺真偏移（锁上游工艺腔）”。

---

## 7 工艺特征 → RTD 调度约束总映射（对齐 P0–P4 仲裁序列）

| 工艺 / 物理特征 | 转化出的 RTD 调度约束 | P0–P4 仲裁层级 | 对应派工分幅 |
| :--- | :--- | :--- | :--- |
| Pre/Post 差值不可跨机、光源/电子枪（60kV vs 100V）边界、Golden 日检超差 | 前后量强制同机、物理探针硬准入、Golden 失准自动隔离机台 | **P0 硬约束过滤** | [03 · Tool Matching 与文献索引](../metrology/03-ToolMatching与文献索引.md) |
| 已入紧走廊（ACI/ADI）濒危批、W@R 触及硬停机线 $I_r$ 必检批、主检 OOS 复检阻断批 | Q-time 红区提权（或护航跳检转 VM）、超高风险批禁跳检、Review SEM 异常阻断最高抢占 | **P1 不可逆风险抢救** | [01 · 采样与产能陷阱](../metrology/01-采样与产能陷阱.md) · [02 · W@R 与 VM 闭环](../metrology/02-W-at-R动态抽检与VM闭环.md) |
| SAW 先导片（卡光刻机换罩放行）、主瓶颈 PM 复机控片、受控急单 | 3-FOUP 预留 1 个特快口（Express Port）片间队首插队 + **<3.7%–5% 配额硬封顶防急批通胀** | **P2 护瓶颈与受控急单** | [01 · 采样与产能陷阱](../metrology/01-采样与产能陷阱.md) |
| 同机盒级耗时差 **10–30×**、80%–85% 过度抽检反噬良率、LIFO 反馈 vs Inline 饥饿 | 盒级精确工时扣减、IS+IMM 绝对瓶颈定向跳检、**可跳监控批 LIFO vs 必检放行批带老化加权队列**、软绑定阈值溢出 | **P3 区域效率与信息价值优化** | [01 · 采样与产能陷阱](../metrology/01-采样与产能陷阱.md) · [02 · W@R 与 VM](../metrology/02-W-at-R动态抽检与VM闭环.md) · [03 · Tool Matching](../metrology/03-ToolMatching与文献索引.md) |
| VM 静默漂移风险、联机 IM 故障锁死主机、1,000:1 光学虚警冲垮复检 SEM | VM（$R^2>0.95,\ \text{MAPE}<2\%$）+ RI/GSI 门控 + 1%–5% 物理审计 + E133 联动；IM Ex-situ 自动降级；双通道 ADC | **跨系统智能闭环** | [02 · W@R 动态抽检与 VM 闭环](../metrology/02-W-at-R动态抽检与VM闭环.md) |

---

相关：[区域工艺基础总览](index.md) · [Metrology 量测区派工档案](../metrology/index.md) · [03 · Tool Matching 与文献索引](../metrology/03-ToolMatching与文献索引.md) · [约束模型](../method/constraints.md)
