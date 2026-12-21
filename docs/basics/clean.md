---
title: Clean / Wet 湿法清洗工艺基础
description: 半导体 300mm 湿法清洗与刻蚀（Clean/Wet）工艺原理、SPM/SC1/SC2/DHF/BOE/热磷酸化学机理、IPA/Marangoni 到超临界 CO2 干燥演进、Batch 与 Single-Wafer 架构对决及向 RTD 约束的完整映射。
lab: clean
---

# Clean / Wet 湿法清洗工艺基础

<div class="keyline" markdown>

**湿法清洗与刻蚀（Clean / Wet, WET）是贯穿前道（FEOL）、中道（MEOL）与后道（BEOL）全流程的产能枢纽与 Q-time 咽喉。** 它本身不构建图形，却以 ppt 级痕量金属与亚 50 nm 颗粒控制护航良率，并在晶圆出槽干燥的那一刻，按下了全厂一半以上 Q-time 走廊的倒计时起点。 <span class="badge badge--done">1.0</span>

</div>

<div class="spec-grid">
  <div class="spec-card">
    <span class="spec-label">先进节点湿法步骤</span>
    <span class="spec-val">200–400 步 / 批</span>
    <span class="spec-sub">常规产线 50–100 次，全厂最高频</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">前道药液金属红线</span>
    <span class="spec-val">≤ 10 ppt</span>
    <span class="spec-sub">SEMI C30 Grade 5（UPW >18.2 MΩ·cm）</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">热磷酸选择比</span>
    <span class="spec-val">Si₃N₄ : SiO₂ > 80:1</span>
    <span class="spec-sub">165–180 °C 沸腾，溶解硅双边窗口</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">超临界 CO₂ 临界点</span>
    <span class="spec-val">31.1 °C / 7.38 MPa</span>
    <span class="spec-sub">表面张力 γ 归零，消除高纵横比倒塌</span>
  </div>
</div>

> [!TIP] 对应派工分幅
> 本页聚焦 **WET 湿法化学动力学、干燥演进、Batch vs Single-Wafer 设备架构、CDS/Bath 退化与 Q-time 物理根源**；如需直接查看 CIM/RTD 组批博弈、无等待机械臂调度（HSP）、换液合并与异步 QMS 走廊协同控制，请前往 **[Clean / Wet 清洗区派工档案](../clean/index.md)**。

---

## 1 工艺定位与全流程角色

在 300mm 晶圆厂中，几乎每一道核心工艺（热氧化、外延、薄膜沉积、光刻、干法刻蚀、离子注入、CMP）的前后都紧贴着湿法清洗或选择性湿法刻蚀。常规芯片流片需经历 **50–100 次**清洗，而先进 300mm 逻辑与 3D 存储产线全流程可累计执行 **200–400 道**湿法步骤。

从 Fab 调度视角看，湿法化学体系背后的**三大物理属性**直接决定了该工序在 RTD 中的行为形态：
1. **时间敏感性**：药液自身热分解或挥发（如 100 °C SPM 未补液寿命仅约 4 小时）与严格的无等待浸泡窗口（过刻即报废）；
2. **热力学惯性**：高温槽（如 165–180 °C 热磷酸、90–110 °C SPM）换液后伴随漫长的排空、注液、脱水升温与润槽停机；
3. **洁净度排他性**：痕量金属（尤其 Cu、Fe、碱金属）对前道栅氧击穿与漏电具有毁灭性杀伤，迫使机台按洁净度等级刚性切分。

---

## 2 站内工序流与上下游微循环

经典前道预清洗源自 **RCA 清洗序列**及其演进体系，各化学工步间以高纯超纯水（UPW）漂洗隔开，避免强酸强碱直接中和放热或产生盐类沉淀：

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>装篮 / 装载</strong><span class="zf-meta">50–100 片批 / 单片</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>去有机 / 去氧化</strong><span class="zf-meta">SPM / DHF / BOE</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>UPW 漂洗</strong><span class="zf-meta">QDR / OFR 隔离</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>SC-1 / SC-2</strong><span class="zf-meta">去颗粒 + 去金属</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>最终漂洗</strong><span class="zf-meta">监控电阻率/TOC</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>无水印干燥</strong><span class="zf-meta">IPA / Marangoni / scCO₂</span></div>
  </div>
  <div class="flowloop-return">干燥完成瞬间，裸硅表面暴露于空气，全厂最严苛的 Pre-Gate / Pre-Diff / Pre-Epi Q-time 倒计时正式启动</div>
</div>

### 上下游物理衔接
- **上游（Etch / Ash / IMP / CMP）**：承接刻蚀聚合物、注入碳化胶壳（需 SPM/DIO₃ 剥离）及 CMP 残留磨粒（Post-CMP 清洗窗仅 **30–60 min**）；
- **下游（Diffusion Furnace / Epi / Thin Film / Litho）**：HF-last 洗净后的疏水裸硅表面会迅速再生自然氧化层（Native Oxide），必须在 **1–8 小时**内进入炉管、外延或栅氧沉积；同时存在典型的 **WET 批量（2–4 Lot）与炉管批量（6 Lot）错配**问题。

---

## 3 核心湿法化学机理与干燥技术演进

### 3.1 主流湿法化学体系对比

| 化学体系 | 核心成分与典型温区 | 核心去除对象与化学机理 | 关键工艺约束与调度痛点 |
| :--- | :--- | :--- | :--- |
| **SPM（Piranha）** | $\text{H}_2\text{SO}_4 + \text{H}_2\text{O}_2$，**90–110 °C** | 强氧化消化重度有机物、残胶与注入碳化壳；在硅面形成 1.0–1.2 nm 亲水化学氧化层 | $\text{H}_2\text{O}_2$ 高温剧烈热分解（$2\text{H}_2\text{O}_2 \to \text{O}_2\uparrow + 2\text{H}_2\text{O}$），未补液寿命仅 **~4 h**；硫酸高黏度难漂洗，残留硫化物吸潮致 **Haze 雾化缺陷** |
| **SC-1（APM）** | $\text{NH}_4\text{OH} : \text{H}_2\text{O}_2 : \text{H}_2\text{O}$（低氨稀配 0.05–0.25:1:5），**50–80 °C** | 微刻蚀剥离颗粒与微量有机物；碱性下硅与 $\text{SiO}_2$ 颗粒同带负电，靠 **Zeta 电位静电排斥**防再吸附 | 氨水偏高会恶化硅表面粗糙度损伤栅氧 $Q_{BD}$；氨挥发与双氧水分解使未补液寿命仅数小时 |
| **SC-2（HPM）** | $\text{HCl} : \text{H}_2\text{O}_2 : \text{H}_2\text{O}$（1:1:5–6），**75–80 °C**（W 金属降至 65 °C） | 酸性螯合溶解碱金属与过渡金属离子（含 SC-1 阶段吸附金属） | 酸性下颗粒与硅呈静电吸引，必须经 $0.05\text{ }\mu\text{m}$ PTFE 过滤循环，无法替代 SC-1 去颗粒 |
| **DHF / BOE** | 稀释 HF（5:1 至 1000:1）；BOE 为 $\text{NH}_4\text{F} + \text{HF}$（7:1/10:1），室温 | 精准剥离自然氧化层、化学氧化层与牺牲 $\text{SiO}_2$；BOE 缓冲 pH 维持稳定刻蚀率（片内 $< 1\%$、片间 $< 2\%$） | HF-last 产生 $\text{Si-H}$ 疏水表面，易吸水洗颗粒并迅速再生自然氧化层，是全厂最严苛 **Q-time 起点** |
| **热磷酸（Hot $\text{H}_3\text{PO}_4$）** | 80–85 wt% 浓磷酸，**165–180 °C** 回流沸腾 | STI 硬掩模与 3D NAND 牺牲 $\text{Si}_3\text{N}_4$ 选择性剥离（65–105 Å/min；$\text{Si}_3\text{N}_4:\text{SiO}_2 > 80:1$，$\text{Si}_3\text{N}_4:\text{Si} > 500:1$） | 见下述水分-沸点耦合、石英槽 $180\text{–}200\text{ }^\circ\text{C}$ 上限与 **60–120 ppm 溶解硅双边窗口** |
| **功能水与 BEOL 溶剂/半水基** | $\text{DIO}_3$、$\text{CO}_2\text{W}$；NMP/PGMEA（65–75 °C）或 ST250/ICS8000/EKC（40–60 °C） | $\text{DIO}_3$ 低成本去胶；$\text{CO}_2\text{W}$ 防静电与保护金属；半水基去 $\text{CF}_x/\text{CuF}_x$ 聚合物（Cu/Low-k 刻蚀 $< 5\text{ Å/min}$） | 严控液相溶解氧（DO）防铜腐蚀与电偶腐蚀；严防裸铜**光致铜迁移**；需高效溶剂回收降 CoO |

#### 热磷酸选择性剥离氮化硅的双重反应与溶解硅双边窗口
热磷酸剥离 $\text{Si}_3\text{N}_4$ 与副反应刻蚀 $\text{SiO}_2$ 的核心化学方程如下：

$$3\text{Si}_3\text{N}_4 + 27\text{H}_2\text{O} + 4\text{H}_3\text{PO}_4 \longrightarrow 4(\text{NH}_2)_3\text{PO}_2 + 9\text{H}_2\text{SiO}_3$$

$$\text{SiO}_2 + 2\text{H}_2\text{O} \longrightarrow \text{Si(OH)}_4$$

该工艺是 WET 调度刚性最高的槽体，受三大物理边界锁死：
1. **水分-沸点强耦合**：鲜酸（80–85%）沸点低于工艺温度，整槽换液必须长时间蒸发脱水升温（量产常配独立预热槽先预热至 80–120 °C）；
2. **石英槽热上限**：石英内壁严禁超过 200 °C，超过 180 °C 磷酸会沿石英微裂纹蚀刻诱发漏液；
3. **溶解硅浓度双边窗口**：新酸缺硅会过度攻击底层 $\text{SiO}_2$，必须以硅酸盐或假片**润槽（Seasoning）**提升溶解硅（165 °C 下维持 **110–120 ppm** 获峰值选择比）；但一旦超过溶解度上限（常规 60–110 ppm，165 °C 严防超过 **120 ppm**），便会析出 $\text{SiO}_2$ 沉淀造成致命颗粒爆片。

### 3.2 干燥技术演进：防高纵横比图案倒塌

当先进节点微纳结构进入高深宽比（Aspect Ratio $\ge 10:1$，特征尺寸 $< 30\text{–}40\text{ nm}$）时，传统甩干或蒸发干燥在狭窄沟槽内形成气-液弯月面，依据 **Young-Laplace 方程** 产生巨大毛细管拉应力 $\Delta P$：

$$\Delta P = \frac{2\gamma \cos\theta}{d}$$

其中 $\gamma$ 为液体表面张力，$\theta$ 为接触角，$d$ 为微结构间距。水的高表面张力在极小 $d$ 下轻易压垮纳米鳍片或电容柱，导致不可逆的**图案倒塌（Pattern Collapse）**。干燥技术由此演进为三代路线：

1. **Spin Dry（旋转甩干）→ IPA 蒸汽 / Marangoni（表面张力梯度，STG）与低压干燥（HiLPD）**：利用异丙醇（IPA）蒸汽在水膜表面形成表面张力梯度，将水膜无痕拉离晶圆，大幅消除水印与常规倒塌（如批量槽 SCREEN FC-3100 的 HiLPD）；但在 1x nm 以下高深宽比结构中仍难完全杜绝倒塌；
2. **表面改性法（SMM）**：干燥前涂覆化学表面改性剂增大接触角 $\theta$ 削弱毛细力，但增加额外化学步骤与腔室耗时；
3. **超临界 $\text{CO}_2$ 干燥（$\text{scCO}_2$）**：二氧化碳临界点温和（**$T_c = 31.1\text{ }^\circ\text{C}$，$P_c = 7.38\text{ MPa}$**）。进入超临界态后无气液相界面，**表面张力 $\gamma$ 严格归零**，$\Delta P = 0$，配合极低黏度与高扩散系数深入纳米沟槽实现零倒塌干燥。代价是引入了**清洗腔与专用高压 $\text{scCO}_2$ 干燥腔（如 TEL CELLESTA SCD）的节拍失配与湿态液膜转移零等待红线**。

---

## 4 Batch 批量湿法槽 vs. Single-Wafer 单片旋转清洗机架构对决

300mm 湿法设备长期分化为两大硬件范式。需要破除“批量高产能、单片低产能”的旧观念：凭借 20–24 腔叠层并行与双机械手，新一代单片清洗机的目录标称峰值 WPH 已追平甚至反超批量槽；真正的经济分界线在于**单步工艺时长**——短节拍（60–90 s）归单片、长刻蚀（10–30 min，如热磷酸去 SiN）归批量。

| 对比维度 | Batch 批量浸泡式湿法槽（Wet Bench） | Single-Wafer 单片旋转清洗机（Spin Cleaner） |
| :--- | :--- | :--- |
| **典型标杆机型** | **SCREEN FC-3100**（7 模块，HiLPD，650–1,000 WPH）、FC-821L（半节距节能槽）；**TEL EXPEDIUS / i**（1,000 WPH 级） | **SCREEN SU-3200**（12 腔，800 WPH）、**SU-3300/3400**（24 腔，1,200 WPH）；**TEL CELLESTA-i**（20 腔）、**CELLESTA SCD**（集成 $\text{scCO}_2$）；**Lam DV-Prime**（8 腔）、**EOS**（16 腔，溶剂回收/背面控翘曲） |
| **物理拓扑与装量** | 线性导轨多槽串联 + 多台传送机械臂（Hoist）；整篮 **2–4 Lot（50–100 片）** 同步浸泡 | 叠层塔式高密度多腔并行（8–24 腔）+ 旋转卡盘 + 多层升降分流回收杯（Multi-Cup Drain） |
| **药液使用方式** | 槽体循环复用（循环泵 + 加热器 + 过滤器 + 自动补液）；存在槽液老化与批内交叉污染 | 逐片喷淋新鲜药液（或精馏回收溶剂）+ 动态直喷混合（DDI）+ 兆声/二流体/刷洗；**零片间交叉污染** |
| **产能与时长经济性** | 30 min 长刻蚀（热磷酸）仍可输出 **200–400+ WPH**；CapEx 较低 | 60–90 s 短清洗可兑现 **800–1,200 WPH** 且零组批等待；但 30 min 长刻蚀即便 24 腔上限仅 48 WPH |
| **局部故障降级弹性** | **木桶效应**：唯一干燥器、DHF 槽或主 Hoist 宕机即全停（仅双冗余槽可半速降级） | **优雅腔室降级**：12 腔坏 1 腔保留 91.7%，24 腔坏 1 腔保留 95.8%（但若坏稀缺 $\text{scCO}_2$ 腔则产能腰斩） |
| **核心 RTD 调度难点** | 兼容族组批博弈（BT vs 利用率）、无等待机械臂调度（HSP）、槽液寿命与换液停机 | 腔室化学管路/废液杯权限切分、清洗腔与 $\text{scCO}_2$ 高压腔内瓶颈协同、Batch/SW 动态分流 |

---

## 5 CDS 供液、Bath 寿命衰减与 Bleed-and-Feed 机制

### 5.1 化学供液系统（CDS）与物理能力矩阵锁死
CDS 将大宗槽罐或化学品桶内的酸碱溶剂经双层防漏套管、稳压阀与点用过滤（POU）送达机台；前道 ppt 级产线管路必须采用符合 **SEMI C90** 低析出规范的 PFA 组件。由于单片清洗机每腔物理接入管路有限（通常仅 4 路药液）且多层废液回收杯必须按**酸、碱、有机溶剂、高纯水**严格化学分流，即便两台硬件型号完全一致，只要 CDS 干线、回收回路或热磷酸预热槽配置不同，在 MES 能力矩阵中便不可互替。

### 5.2 Bath 寿命衰减、Bleed-and-Feed 与在线监测
批量槽液是典型的**“不可见非线性退化资源”**，受时间热分解（SPM/SC-1）与加工片数污染累积（颗粒/金属/硅浓度）双重衰减。现代 Fab 通过三层手段打破静态定时盲换：
- **自动补液（Spiking）与 Bleed-and-Feed（排旧补新）**：按片数或在线分析反馈定额排出部分老化槽液并补入新鲜预热酸/双氧水，显著拉长全槽更换（Dump & Fill）周期；
- **在线浓度与水质监测**：热磷酸槽部署在线硅/水分/磷酸分析仪（如 ECI QUALISURF QSF-500）闭环控制溶解硅与润槽；UPW 末端除监控电阻率（$> 18.2\text{ M}\Omega\cdot\text{cm}$）外，必须结合**在线 TOC 分析仪**（检出限低至 $0.02\text{ }\mu\text{g/L}$）与 **185 nm UV 灯管光强**（跌破 70% 即失活，仅看电阻率会漏报树脂末期有机物释放）；
- **换液复机资格认证**：每次 Dump & Fill 后均需执行颗粒扫描、刻蚀速率控片及 **TXRF / VPD-ICP-MS** 痕量金属验证。

### 5.3 批量槽卡死防过刻与 ESHS 安全红线
批量槽满载 50–100 片高价值晶圆时若发生 Hoist 机械臂卡死或急停（EMO），处置必须严守分级化学安全红线：
- **常温稀酸/稀碱（DHF/BOE/低温 SC-1）**：快排药液并切入大流量 UPW 溢流淹没冲洗，终止过刻并保湿防干涸水印；
- **高温浓硫酸 SPM（90–110 °C）与沸腾热磷酸（165–180 °C）**：**严禁直接猛冲常温超纯水！** 浓硫酸遇水剧烈放热、165 °C 磷酸遇冷水瞬间汽化暴沸，极易引发强酸喷溅与石英槽炸裂。必须立刻断电、关盖强排风，优先垂直提离转热水漂洗；彻底卡死则宁可报废单批晶圆，也必须走耐高温安全排酸冷却预案。

---

## 6 五级洁净隔离、Native Oxide 生长与 Q-time 走廊起点

### 6.1 五级交叉污染隔离体系
接触过金属或重度有机物的晶圆严禁回流前道超洁净机台。量产 300mm Fab 通常在物理与 MES 层面将 WET 刚性切分为五类隔离带（具体命名因厂而异）：
1. **Level 1（FEOL Ultra-Clean）**：Pre-Gate / Pre-Oxide / Pre-Epi，SEMI Grade 5（10 ppt），绝禁暴露金属、重度光刻胶、CMP 浆料；
2. **Level 2（FEOL Non-Critical）**：Post-Ash、常规 SPM 去胶、STI 热磷酸去 SiN，不与 Level 1 共享槽液；
3. **Level 3（MEOL Contact / Metal）**：W / TiN / Co 接触孔清洗，严控金属凹陷与电偶腐蚀，绝对隔离 Cu/Au；
4. **Level 4（BEOL Cu / Low-k）**：双大马士革刻蚀后清洗、Cu Post-CMP，与 FEOL 实行物理 + MES 双重死锁隔离；
5. **Level 5（Backside / Bevel / Reclaim）**：3D NAND 背面调应力、斜角与再生片剥膜，隔离正面关键图形。

### 6.2 Native Oxide 生长动力学与 Q-time 走廊起点
经 DHF/BOE 清洗剥离氧化层的 **HF-last Si(100)** 表面由 $\text{Si-H}$ 与约 10% 的 $\text{Si-F}$ 键钝化，但水洗 10 分钟后氟覆盖率骤降至数个百分点。在 25 °C、含水量 1.1% 的洁净室空气中，抗氧化钝化仅能维持**数十分钟量级**，随后表面迅速吸附水氧生长**自然氧化层（Native Oxide）**（温湿度或光照升高均显著加速）。外延前合格表面氧原子剂量需严控在 **$\le 5\times 10^{13}\text{ cm}^{-2}$**；随着先进节点热预算收紧，无法再靠高温 $\text{H}_2$ 烘烤去氧化，因此真实晶圆厂将 WET → Furnace/Epi 窗口严苛划定为 **1 小时、4 小时或 8 小时**。

此外，**Post-CMP 至清洗（30–60 min）**防磨粒干涸、**Post-Metal Etch** 防 $\text{Cl}^-$ 电化学腐蚀断线，同样构成不可逆 Q-time 红线。**晶圆干燥完成出槽那一刻，表面从受控变为暴露，全厂 Q-time 走廊正式开始倒计时。**

---

## 7 工艺特征 → RTD 调度约束总映射

| 工艺 / 物理特征 | 转化出的 RTD 调度约束 | 约束性质 | 对应派工分幅 |
| :--- | :--- | :--- | :--- |
| 批量槽 50–100 片兼容族浸泡 + 无等待过刻红线 | 兼容族组批（BATC-II 前瞻权衡）+ 机台内 HSP 无等待机械臂调度 + 配方成簇避免死锁 | 组批 + 内外耦合 | [Bath 寿命、组批合流与 HSP 调度](../clean/01-bath寿命与合流.md) |
| SPM 4 h 热分解 + 热磷酸脱水升温与 60–120 ppm 硅浓度双边窗口 | 时间/片数双维度 RBL 硬校验、Opportunity Dump & Fill 对齐 WIP 波谷、润槽假片 OHT 预置 | 硬校验 + 换液协同 | [Bath 寿命、组批合流与 HSP 调度](../clean/01-bath寿命与合流.md) |
| 五级污染隔离 + CDS 管路与 Multi-Cup 回收杯绑定 | P0 洁净度/化学体系绝对硬过滤；严控微型专机池单机宕机冲击；高洁净向无金属低洁净受控单向借机 | P0 硬过滤 | [Clean / Wet 清洗区派工档案](../clean/index.md) · [Bath 寿命与合流](../clean/01-bath寿命与合流.md) |
| HF-last 自然氧化层再生 + WET(2–4 Lot) vs Furnace(6 Lot) 批量错配 | 虚拟 Pre-Gate 入口限流、异步 QMS（Kanban/MILP/RL）准入、QTCR 提权、干燥完成事件精确计时 | 跨站硬窗口 | [Q-time 走廊起点与入口限流协同](../clean/02-走廊起点.md) |
| Batch 长刻蚀经济 vs Single-Wafer 短节拍零等待 + $\text{scCO}_2$ 腔瓶颈 | Batch/Single-Wafer 动态分流（急批/极紧 Q-time 走单片快车道）；$\text{scCO}_2$ 湿态转腔零等待 | 动态路由 | [Clean / Wet 清洗区派工档案](../clean/index.md) · [走廊起点](../clean/02-走廊起点.md) |
| 批量槽 Hoist 卡死 ESHS 红线与死批占炉风险 | EAP 锁定滞留超刻秒数自动 Hold、`Tool_Hold` 停派并**即时释放下游炉管 Kanban 令牌** | 异常熔断 | [Q-time 走廊起点与入口限流协同](../clean/02-走廊起点.md) |

### 核心标准与权威参考速查
- **SEMI / ASTM 标准**：SEMI E10/E79（四因子 OEE）、SEMI F63/F75 & ASTM D5127（UPW 质量）、SEMI C28/C30/C44/C90（超高纯化学品与低析出 PFA 管路）、SEMI S17/S21（EMO 与安全互锁）。
- **经典文献**：Reinhardt & Kern (*Handbook of Silicon Wafer Cleaning Technology*)；Scholl & Domaschke (2000, *IEEE TSM*) 湿法-炉管 Kanban Q-time 实证；Leung et al. (2004, *OR*) 多机械臂无等待 HSP；Kopp et al. (2020, *WSC*) SMT2020 QTCR 建模；Yang & Mönch (2025) 并行湿法站内外耦合调度。

---

相关：[区域工艺基础总览](index.md) · [Clean / Wet 清洗区派工档案](../clean/index.md) · [Bath 寿命、组批合流与 HSP 调度](../clean/01-bath寿命与合流.md) · [Q-time 走廊起点与入口限流协同](../clean/02-走廊起点.md)
