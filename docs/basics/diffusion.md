---
title: "Diffusion 扩散与热处理工艺基础"
description: "半导体前道扩散、热氧化、退火与批处理 LPCVD/ALD（Diffusion & Furnace）工艺原理、Deal-Grove（含 Massoud 薄氧修正）与 Fick 热预算模型、立式炉管 vs 单片 RTP 架构、石英舟与滑移位错机理及其向 RTD 调度约束的完整映射。"
doc_type: "zone_process"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E40", "E79", "E87", "E90", "E94"]
---

# 00 · Diffusion 扩散与热处理工艺基础

<div class="keyline" markdown>

**扩散与热处理（Diffusion & Furnace, DIFF）是晶圆厂内单步耗时最长、热预算最高、最具代表性的并行批处理（p-batch）制造区域。** 立式炉管巨大的热容与防硅片滑移位错的慢速升降温物理约束，迫使机台以 100–150 片（4–6 FOUP）为批次同进同出，由此决定了 DIFF 区几乎所有 RTD 调度难题：合批博弈、温区阶梯、槽位与控挡片映射、自然氧化 Q-time 及出炉波峰。 <span class="badge badge--done">3.0</span>

</div>

<div class="spec-grid">
  <div class="spec-card">
    <span class="spec-label">单炉装载容量</span>
    <span class="spec-val">100–150 片</span>
    <span class="spec-sub">4–6 FOUP 批处理（部分新一代达 200 片）</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">单步整炉周期</span>
    <span class="spec-val">4–12 小时</span>
    <span class="spec-sub">为单片工序的 5–10 倍，进舟后不可抢占</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">工艺温度跨度</span>
    <span class="spec-val">400–1,200 °C</span>
    <span class="spec-sub">升温 ~47–92 min，降温受 1–3 °C/min 约束常超 2–3 h</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">Pre-Clean 前窗</span>
    <span class="spec-val">2–4 小时</span>
    <span class="spec-sub">含氧水洗 10 min 即可再生 ~1.3 Å 自然氧化层</span>
  </div>
</div>

> [!TIP] 对应派工分幅
> 本页作为 `00 · 工艺物理与机台机理` 底座，聚焦 **Diffusion 与炉管工艺物理、热动力学方程、立式炉管/Batch ALD/HPA/RTP 设备谱系及劣化机理**；如需查看 SRB/DBH/NACH/DJAH 动态组炉算法、Wet-Diff Q-time 联动、温区阶梯 Campaign、Boat 槽位 Schema 与文献索引，请前往 **[Diffusion 区派工档案](../diffusion/index.md)**。

---

## 1 工艺定位与六大核心热处理/批沉积工艺

在现代 300 mm 晶圆厂中，Diffusion 区早已不仅承担传统的杂质热扩散，而是统筹了前道（FEOL）及部分中后道（MEOL/BEOL）中绝大多数**高热预算、长周期、高保形均匀性**的热生长、热退火与热壁批处理薄膜沉积工序。

### 1.1 核心工艺分类、生长量级与 LPCVD 归属扩散区的物理根源

| 工艺大类 | 典型细分工艺 | 典型温度范围 | 核心气氛与气压 | 典型速率 / 耗时基准 | 核心器件用途 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **热氧化（Thermal Oxidation）** | 干氧（Dry Ox）、湿氧/氢氧合成（Wet / Pyrogenic Ox）、原位水汽生成（ISSG） | Dry: 850–1,200 °C<br>Wet: 750–1,100 °C<br>ISSG: 单片低压 850–1,050 °C | Dry：纯 $\text{O}_2$（1 atm）<br>Wet：$\text{H}_2\text{O}$ 或 $\text{H}_2+\text{O}_2$ 合成水汽<br>ISSG：低压 $\text{H}_2/\text{O}_2$ 自由基 | **1,000 °C, 1 atm, (100) Si 生长 100 nm $\text{SiO}_2$**：<br>• **Dry $\text{O}_2$**：均值约 **35–53 nm/hr**（纯氧化时长 ~1.9–2.9 h）<br>• **Wet $\text{O}_2$/水汽**：仅需 **~6–10 min**（等效均值约 **600–1,000 nm/hr**；工业长超薄栅氧通常降回 **750–850 °C** 换取可控慢速率） <span class="ev ev--a">A 文献/SEMI</span> | 栅氧（Gate Oxide, 1.5–20 nm）、隧穿氧化层、STI 衬垫氧、LOCOS/厚场氧（300–800 nm）、注入牺牲屏氧 |
| **热扩散推阱（Drive-in）** | 预淀积 + 高温推结（Two-step Diffusion） | 预淀积：775–850 °C<br>推阱：850–1,200 °C | 预淀积：$\text{POCl}_3 / \text{BBr}_3$<br>推阱：惰性 $\text{N}_2 / \text{O}_2$（常压） | 恒温段常达数小时，结深 $x_j \propto \sqrt{Dt}$ | 功率器件/高压 CMOS 深结形成、深阱推进（Well Drive-in）、太阳能与分立器件重掺杂 |
| **退火（Anneal）** | 炉管退火、介质致密化、尖峰退火（Spike RTA）、毫秒退火（MSA） | 炉管：600–1,150 °C<br>Spike RTA：900–1,100 °C<br>MSA：表层瞬态近熔融 | 惰性气体（$\text{N}_2$、$\text{Ar}$）或微氧/氮化气氛 | 炉管：30 min–4 h<br>Spike RTA：峰宽 <1.5 s<br>MSA：0.1–2 ms <span class="ev ev--b">B 原厂规格</span> | 注入晶格损伤修复、掺杂电学激活、STI 旋涂介质（SOD/HARP）高温致密化、薄膜应力释放 |
| **低压化学气相沉积（LPCVD）** | a-Si / Poly-Si、$\text{Si}_3\text{N}_4$（SiN）、LTO / TEOS / HTO（$\text{SiO}_2$） | LTO ~425 °C；a-Si 500–550 °C；Poly 580–650 °C；TEOS ~650 °C；SiN 700–850 °C；HTO 800–900 °C | 低压 0.1–10 Torr（典型 0.25–2 Torr）；$\text{SiH}_4$、DCS+$\text{NH}_3$、TEOS、DCS+$\text{N}_2\text{O}$ | a-Si 1–3 nm/min；Poly 6–20 nm/min；SiN 1.5–8 nm/min；HTO 5–10 nm/min <span class="ev ev--a">A 文献/SEMI</span> | 多晶硅栅极、3D NAND / DRAM 深沟槽高保形填充、侧墙（Spacer）、氧化掩蔽硬掩模 |
| **批处理原子层沉积（Batch ALD）** | 高深宽比 $\text{SiO}_2$ / $\text{SiN}$ / $\text{Al}_2\text{O}_3$ / $\text{HfO}_2$ / $\text{TiN}$ | 250–650 °C（热驱动循环自限制表面反应） | 0.1–5 Torr；前驱体脉冲 A → 吹扫 → 反应物 B → 吹扫，数百循环 | 约 0.8–1.5 Å/cycle；单炉整程 **3–8 小时**（循环数决定，温度高度恒定） <span class="ev ev--b">B 原厂规格</span> | 3D NAND 沟道孔/字线介质、FinFET/GAA 超高纵横比（HAR > 60:1）无针孔保形侧墙与高 $k$ 层 |
| **合金与高压退火（FGA / HPA）** | 常压合成气退火（FGA）、高压氢/氘退火（High-Pressure Anneal） | FGA：400–450 °C<br>HPA：300–450 °C | FGA：1 atm $\text{N}_2/\text{H}_2$（4%–10% $\text{H}_2$）<br>HPA：**10–25 atm** 高纯 $\text{H}_2 / \text{D}_2$ | FGA 恒温 30–60 min；HPA 含高压腔充放气检漏整炉 **1.5–3 h** <span class="ev ev--b">B 原厂规格</span> | BEOL 金属化后欧姆接触与 $\text{Si}/\text{SiO}_2$ 悬挂键钝化（降低界面态 $D_{it}$，HPA 解决高密度互连氢扩散阻挡问题） |

> [!NOTE] 为什么 LPCVD 与 Batch ALD 归属 Diffusion 区而非 Thin Film（TF）区？
> 1. **激活能源与热预算同源**：热壁 LPCVD/Batch ALD 依赖纯热能驱动表面反应（而非 TF 区 PECVD 的射频等离子体），无等离子体轰击损伤且受 FEOL/MEOL 热预算严格管控；
> 2. **硬件拓扑同源**：0.1–10 Torr 低压大幅拉长气体分子平均自由程，使表面反应速率远慢于气相扩散（Reaction-Rate Limited），从而允许 50–150 片晶圆以 ~5–10 mm 极窄槽距密排在**立式热壁石英/SiC 炉管**中同步获得 >98% 台阶覆盖率；
> 3. **调度范式同源**：与热氧化/退火共享完全一致的并行批处理（p-batch）、端头/补空挡片流场平衡、累积膜厚原位清管及 Pre-Clean Q-time 门控逻辑。

---

## 2 站内工序流与自然氧化前窗机理 {#process-flow}

立式炉管处于典型的 **「Pre-Clean 湿法清洗 → Diffusion 炉管批处理 → 冷却出舟 → Metrology 控片量测 / 下游刻蚀光刻」** 循环中。单炉必须依次穿越五个不可跳过、不可中途抢占的刚性物理阶段：

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>Pre-Clean</strong><span class="zf-meta">RCA+DHF 剥氧化层</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>装舟与吹扫</strong><span class="zf-meta">Slot Map / O₂&lt;10ppm</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>分段升温</strong><span class="zf-meta">防滑移位错爬坡</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>恒温反应</strong><span class="zf-meta">氧化/推阱/LPCVD</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>慢降与冷却</strong><span class="zf-meta">1–3°C/min + N₂ 冷却</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>卸舟放行</strong><span class="zf-meta">控片 SPC + 波峰释放</span></div>
  </div>
  <div class="flowloop-return">Pre-Clean 干燥完成即启动 2–4 h Q-time 倒计时 · 出炉瞬间向 AMHS 与下游集中释放 4–6 FOUP（100–150 片）</div>
</div>

### 2.1 站内五大刚性节拍
1. **装片、进舟与吹扫检漏（Wafer Transfer, Boat-In, Purge & Leak Check）**：机械手按 Boat Map 将 100–150 片晶圆（含产品、Filler 与 Monitor）移载至石英舟，升入反应管后通高纯 $\text{N}_2$ 吹扫（典型将残氧压至 **<10 ppm**）；LPCVD/Batch ALD 还须抽真空并执行压升率检漏（Rate-of-Rise Leak Check），HPA 则须执行高压密封自检。
2. **受控分段升温与热稳定（Controlled Ramp-Up & Stabilization）**：从进舟待机温度（500–650 °C）爬升至目标工艺温区并等待整舟径向热平衡。实测表明，传统串级 PID 从 650 °C 升温稳定至 1,000 °C 需约 **92 分钟**，引入模型温控（MBTC）后可压缩至 **~47 分钟** <span class="ev ev--a">A 文献/SEMI</span>。
3. **恒温工艺段（Process Soak / Cycle Time）**：通入反应气或执行脉冲循环，耗时从 6–30 min（湿氧/薄氧/FGA）跨至 3–8 h（厚场氧、深推阱、高保形 SiN / Batch ALD）。
4. **反应后吹扫与慢速降温（Post-Purge & Controlled Ramp-Down）**：排空残气后以 **1–3 °C/min** 慢速降温至安全出舟温区（约 550–650 °C）。降温段同样贡献热预算积分且最易诱发边缘热应力滑移位错，耗时常长达 **2–3 小时以上**。
5. **出舟、氮气冷却与卸片分拣（Boat-Out, Wafer Cooling & Unload）**：石英舟降入底部低氧 $\text{N}_2$ 冷却腔，冷却至 FOUP 聚合物安全耐受温度（<80 °C）后由机械手按 SEMI E94 分拣归盒。

### 2.2 自然氧化层（Native Oxide）再生动力学 {#native-oxide}
经稀 HF（DHF）剥离氧化层后的裸硅表面由 $\text{Si-H}$ 键短暂钝化，一旦同时暴露于水分与氧气便迅速发生层状自然氧化。Morita & Ohmi（1990）经典表面科学实测表明 <span class="ev ev--a">A 文献/SEMI</span>：
- 在含溶解氧（DO）的超纯水冲洗中仅 **10 分钟**即可长出 **~1.3 Å**（约半个单原子层），60 分钟浸泡增至 **2.6–3.3 Å**；
- 暴露于常规洁净室湿空气（~40% RH）**2–4 小时**即突破亚单层控制阈值，15 小时达 **~5.1 Å**（而无水分的极干空气中几乎停滞在 0.2 Å）；
- 界面处仅 1–2 Å 的非化学计量自然氧化层就会引入栅氧击穿缺陷或阻断外延/多晶硅接触导通。因此产线对 `Wet Pre-Clean Dry-Complete → Furnace Boat-In` 刚性施加 **2–4 小时**（关键薄栅/高 $k$ 界面收紧至 **15–60 分钟**）的硬 Q-time 窗口 <span class="ev ev--d">D 厂内标定</span>。

---

## 3 核心热动力学方程与热预算模型 {#thermal-models}

### 3.1 Deal–Grove 热氧化方程与 Massoud 薄氧反常加速修正

经典热氧化包含气相传输、穿过既有 $\text{SiO}_2$ 层扩散及 $\text{Si}/\text{SiO}_2$ 界面反应三步，稳态氧化层厚度 $x_o$ 随时间 $t$ 遵循 **Deal–Grove 线性-抛物线方程**（1965） <span class="ev ev--a">A 文献/SEMI</span>：

$$x_o^2 + A x_o = B (t + \tau)$$

其中 $B$ 为抛物线速率常数（扩散受限，干氧激活能 $E_a \approx 1.23\text{ eV}$，湿氧 $\approx 0.78\text{ eV}$；因 $\text{H}_2\text{O}$ 在 $\text{SiO}_2$ 中的固溶度比 $\text{O}_2$ 高近 3 个数量级，湿氧速率比干氧快约 10–20 倍），$B/A$ 为线性速率常数（界面反应受限，$E_a \approx 2.0\text{ eV}$，`(111)` 晶向高密度表面键使其比 `(100)` 快约 **1.68 倍**），$\tau$ 为初始氧化层等效时间偏移：
- **薄氧线性区**（$t + \tau \ll A^2 / 4B$）：$x_o \approx \frac{B}{A}(t + \tau)$，对初始表面态与晶向/重掺杂浓度高度敏感；
- **厚氧抛物线区**（$t \gg A^2 / 4B$，典型 >100 nm）：$x_o \approx \sqrt{B t}$，生长速率随厚度呈平方根衰减，故厚场氧普遍采用湿氧或“干–湿–干（Dry-Wet-Dry）”三段式配方兼顾界面电学质量与炉管吞吐率。

> [!IMPORTANT] Deal–Grove 的物理适用边界：干氧 <20–30 nm 的 Massoud 快速初始氧化区
> 经典 Deal–Grove 模型在湿氧中从极薄层即高度吻合，但在**干氧（Dry $\text{O}_2$）厚度 <20–30 nm 区间失效**（早期文献只能靠引入人为大常数 $\tau$ 对应约 ~20 nm 虚拟初始层强行拟合）。**Massoud, Plummer & Irene（1985）** 证实干氧初始阶段存在近界面氧化增强机制（界面微孔道与单线态氧/空间电荷辅助扩散），生长速率显著高于 $B/A$，必须采用 **Massoud 双指数修正速率方程** <span class="ev ev--a">A 文献/SEMI</span>：
>
> $$\frac{dx_o}{dt} = \frac{B}{2x_o + A} + C_1 \exp\!\left(-\frac{x_o}{L_1}\right) + C_2 \exp\!\left(-\frac{x_o}{L_2}\right)$$
>
> 其中特征衰减长度 $L_1 \approx 1\text{–}2\text{ nm}$、$L_2 \approx 6\text{–}8\text{ nm}$。这也是现代 CMOS 生长 <3–5 nm 超薄栅氧时必须严格锁定进舟初始表面自然氧化层（Q-time）并降回 750–850 °C 或改用单片 RTO/ISSG 的第一性物理依据。

### 3.2 Fick 扩散定律与热预算积分（Thermal Budget）

掺杂原子在升降温与恒温全程的迁移服从 **Fick 第二定律**，扩散系数 $D(T)$ 随绝对温度呈指数级阿伦尼乌斯暴涨：

$$\frac{\partial C}{\partial t} = \nabla \cdot \bigl(D(T)\nabla C\bigr), \qquad D(T) = D_0 \exp\!\left(-\frac{E_a}{k_B T}\right)$$

整炉温度轨迹 $T(t)$ 对结深展宽的累积效应由**热预算积分**唯一确定（特征扩散长度 $L_D = \sqrt{\mathcal{B}_{\text{thermal}}}$）：

$$\mathcal{B}_{\text{thermal}} = \int_{t_{\text{in}}}^{t_{\text{out}}} D\bigl(T(t)\bigr)\,dt$$

- **不相容工艺族（Incompatible Job Families）根源**：哪怕恒温温度同为 950 °C，只要升降温斜率或恒温时长相差 10 分钟，$\mathcal{B}_{\text{thermal}}$ 即发生显著漂移，因此异构热曲线绝对禁止混炉同跑；
- **向 RTP / MSA 分流的物理分水岭**：先进节点超浅结激活既要极高峰值温度（跨过杂质电离高激活能），又要把 $\int D(T)\,dt$ 压至亚纳米展宽，迫使高温退火从小时级炉管剥离至秒级 **Spike RTA** 与毫秒级 **Flash/Laser MSA**。

### 3.3 LPCVD 反应受限窗与滑移位错（Slip Dislocation）边界
- **LPCVD 温度窄窗**：以 Poly-Si 为例，量产温度精密锚定在 **~620 °C**（<550 °C 转为非晶硅 a-Si；>650 °C 跨入质量传输受限区导致舟内轴向反应气耗尽与膜厚剧烈不均）。
- **滑移位错临界切应力**：密排上百片 300 mm 硅片时，辐射热由晶圆边缘向中心传导形成径向温差 $\Delta T_r$。当热弹性剪切应力超过高温硅单晶临界分切应力（**>900 °C 屈服强度急剧软化**），`<111>` 滑移面即产生位错滑移线，引发结漏电与光刻局部散焦。立式炉管因此强制分段限速：中低温爬坡 10–20 °C/min，>900 °C 压至 **2–5 °C/min**，降温全程严控在 **1–3 °C/min** <span class="ev ev--b">B 原厂规格</span>。

---

## 4 主流热处理与批沉积设备谱系 {#equipment}

300 mm 产线已全面淘汰卧式炉管，形成**立式大批量炉管**、**小批量快响应炉管**、**高压退火炉**、**单片 RTP/ISSG** 与 **毫秒退火 MSA** 五类互补机群：

| 对比维度 | 立式大批量炉管（Vertical Batch / Batch ALD） | 小批量快温控炉管（Mini-Batch） | 高压退火炉（High-Pressure Anneal, HPA） | 单片快速热处理（Single-Wafer RTP / ISSG） | 闪光灯 / 激光退火（Flash / Laser MSA） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **主流厂商与机型** | **TEL**：TELINDY PLUS™ / EVAROS™<br>**KE（国际电气）**：QUIXACE / Zestone<br>**ASM**：A412™ / SONORA®<br>**NAURA**（北方华创） <span class="ev ev--b">B 原厂规格</span> | **TEL**：TELFORMULA™<br>**KE**：VERTEX® / 快爬坡短舟平台 <span class="ev ev--b">B 原厂规格</span> | **KE / TEL / HPSP（GENI™）** 高压氢/氘退火专机 <span class="ev ev--b">B 原厂规格</span> | **AMAT**：Vantage® Radiance® Plus / Centura ISSG<br>**Mattson**：Helios® | **SCREEN**：LA-3000 (Laser) / Flash<br>**AMAT / Veeco**：LSA |
| **单次装载容量** | 100–150 片（4–6 FOUP；EVAROS 最高 200 片） | 25–50 片（1–2 FOUP） | 25–75 片（受高压腔壁机械强度与容积限制） | 1 片/腔（常配双腔串联/并联） | 1 片/腔 |
| **热响应与壁温架构** | 热壁电阻加热；降温 1–3 °C/min，升温 ≤15–20 °C/min | 低热容加热器（Fast Ramp 达 50–100 °C/min） | 高压双层安全腔壁 + 内加热，充放压/吹扫联锁耗时固定 | 冷壁卤素灯阵，升温 **50–250 °C/s** + 100 Hz 多区高温计 | 毫秒闪光 / 微秒激光扫描，仅表层微米瞬态加热 |
| **典型整程与产能** | 整炉 4–12 h（~8–38 WPH，随配方离散极大） | 整炉 1–3 h，牺牲峰值 WPH 换极低 X-Factor | 整炉 1.5–3 h（10–25 atm 高压安全检漏占显著比例） | 秒级恒温，双腔 300 mm 达 **80–120+ WPH** | 毫秒曝光，高单片节拍 |
| **RTD 调度范式** | **重型 p-batch**：DBH/NACH 合批、温区阶梯、双舟提前锁批、清管错峰 | **敏捷 p-batch**：1–2 Lot 即满，承接 Hot Lot 与高混小批 | **受限 p-batch**：单腔单舟无双舟掩盖，强安全联锁不可抢占 | **单片流**：零凑批等待，强耦合前后短 Q-time 走廊 | **单片高节拍流**：关注能量密度标定与连续供片 |

---

## 5 关键硬件子系统与物理劣化机理 {#hardware}

### 5.1 石英舟 / 碳化硅舟（Quartz / SiC Boat）与四类晶圆物理槽位 {#boat-hardware}
- **物理槽位冗余与材质防蠕变**：额定 100 片产品炉管实际石英舟常设 **115–120 槽**（如某型 TELINDY PLUS 实配 **117 槽**） <span class="ev ev--b">B 原厂规格</span>；>1,050 °C 高温工艺易致石英软化蠕变造成机械手擦片，须改用高刚度**碳化硅（SiC）舟**并配合舟旋转（1–5 rpm）匀化周向流场。
- **四类晶圆刚性编排**：
  1. **端头隔热挡片（End / Side / Baffle Dummy）**：常驻舟顶与舟底各 5–10 槽，阻挡炉口轴向辐射散失。早期扩散炉实验警示表明：900 °C 下若装片端仅放 1 片挡片，虽单片内方阻均匀性 <7%，**整舟片间均匀性却恶化至 13%** <span class="ev ev--c">C 案例/估算</span>；
  2. **补空挡片（Filler / Product Dummy）**：不满批开炉时自动补齐中段空槽，避免局部表面积塌陷引发反应气耗尽畸变（Loading Effect）；
  3. **随炉控片（Monitor / Control Wafer）**：以 **1-by-1** 单片抓手精准插入**上、中、下（Top / Center / Bottom）**三温区代表槽，出炉先测膜厚/方阻/颗粒达标（典型片间 ±1%–2%）方可整炉放行；
  4. **产品晶圆（Production Wafer）**：连续槽段由 1+4 机械手按 **5-by-5（五片并行）** 高速移载。

### 5.2 多温区串级控温与非对称热惯性 {#thermal-asymmetry}
炉体轴向设 **3–5+ 独立加热温区**（内外热电偶串级闭环），LPCVD/Batch ALD 炉管（如 ASM A412）辅以**多高度侧向进气喷嘴（Side Injectors）**补偿轴向气相耗尽。受厚重保温层与防滑移降温上限双重制约，跨温区切换呈现强烈非对称性：650→1,000 °C 升温耗时 **47–92 min**，而 1,000→650 °C 即使开启快速冷却风门（RCU Damper）仍需 **2–3 小时以上** <span class="ev ev--a">A 文献/SEMI</span>。

### 5.3 内部缓存架（Internal Stocker）与双舟交替（Dual-Boat） {#dual-boat}
- 300 mm 炉管正面集成 **10–22 FOUP** 旋转缓存架（TELFORMULA 10、KE DJ-1206 16、TELINDY PLUS 18、EVAROS 22） <span class="ev ev--b">B 原厂规格</span>，依托 **SEMI E87 / E40 / E94 / E90** 解耦 OHT 搬运延迟；
- **单管双舟**（TELINDY PLUS 双舟、KE Zestone）与**双管双舟**（ASM A412 / SONORA）在 A 舟入炉反应的同时，于底部低氧 $\text{N}_2$ 腔（$\text{O}_2 < 10\text{–}100\text{ ppm}$）并行完成 B 舟冷却、卸片与下一炉预装片——配方时长 >80 min 即可近乎 100% 掩盖约 60–80 min 的机械装卸与冷却开销，但代价是引入**提前锁批（Advance Batch Commit）**物理不可逆边界。

### 5.4 LPCVD / Batch ALD 累积膜厚剥落与两级清管 {#tube-clean}
热壁沉积在石英内管与舟齿表面同步累积薄膜。以化学计量比 $\text{Si}_3\text{N}_4$ 为例，本征拉应力高达 **1,000–1,250 MPa** <span class="ev ev--a">A 文献/SEMI</span>；一旦**累积沉积膜厚（Cumulative Deposition Thickness，典型红线 3–15 µm 依膜质标定）**超限，升降温热失配将诱发膜层微裂剥落导致整炉颗粒报废。产线执行两级闭环：**① 原位干法气相清管（In-Situ Dry Clean，通 $\text{ClF}_3 / \text{NF}_3 / \text{F}_2$ 蚀刻除膜）** 与 **② 离线湿法拆管酸洗（Ex-Situ Tube/Boat Swap）**，且清管后强制经过“空管检漏 → 预涂润管（Pre-coat / Seasoning）→ 控片颗粒/膜厚 SPC 签核”方可恢复量产。

---

## 6 工艺特征 → RTD 调度约束总映射（对齐 P0–P4 仲裁序列）

| 工艺 / 物理特征 | 转化出的 RTD 调度约束 | P0–P4 仲裁层级 | 对应派工分幅 |
| :--- | :--- | :--- | :--- |
| Deal–Grove / Fick 积分决定不相容工艺族；温区禁用（Zone Inhibit） | 严格 `Batch_ID` 工艺族兼容过滤、舟材质（Quartz/SiC）与污染族准入校验 | **P0 硬约束过滤** | [Diffusion 区派工档案](../diffusion/index.md) · [组炉与 SRB](../diffusion/01-组炉与SRB.md) |
| 端头/补空挡片防流场畸变、三点控片、LPCVD 高应力累积膜厚红线 | 内部缓存架 Filler/Monitor 库存与寿命校验、剩余累积膜厚预算硬卡控（防批中爆粒） | **P0 硬约束过滤** | [Boat 槽位映射与出炉波峰](../diffusion/03-Boat与出炉波峰.md) |
| DHF 后 10 min 长 ~1.3 Å 自然氧化层（2–4 h 严苛前窗与多道串联窗） | Wet-Diff 上游门控（DBCTC WIP Cap）防超窗投料；濒危 CQT 红区救窗抢占开炉 | **P0 门控 / P1 救窗** | [Q-time 联动与温区 Campaign](../diffusion/02-Qtime与温区.md) |
| Super Hot / Hot Lot 进入 150 片大炉管面临 83.3% 产能销毁风险 | 受控急单提权 + **强制同族普通批搭便车拼炉（Piggybacking）** + Mini-Batch 分流 + 严守双舟已装片边界 | **P2 受控战略急单** | [组炉与 SRB / Look-Ahead 算法](../diffusion/01-组炉与SRB.md) |
| 100–150 片 p-batch、80% 负载曲棍球杆拐点、非对称温度换型（升 1 h vs 降 2–3 h） | 动态 MBS + MWT + DBH/NACH/DJAH 前瞻合批、专机优先、锯齿状温区阶梯排序与出炉/清管错峰 | **P3 区域效率优化** | [组炉与 SRB](../diffusion/01-组炉与SRB.md) · [温区 Campaign](../diffusion/02-Qtime与温区.md) |
| 4–12 h 超长炉程 vs 突发宕机实时纠偏冲突 | 后台 APS/RTS 滚动排程（温区阶梯/清管错峰/虚拟合批）+ 前端秒级 RTD 实时兜底闭环 | **跨层闭环架构** | [Diffusion 避坑清单与文献索引](../diffusion/04-避坑清单.md) |

---

相关：[区域工艺基础总览](index.md) · [Diffusion 区派工档案](../diffusion/index.md) · [Thin Film 薄膜沉积工艺基础](tf.md) · [约束模型](../method/constraints.md)
