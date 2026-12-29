---
title: "00 · Etch 刻蚀工艺物理与机台机理"
description: "半导体前道刻蚀（Etch）工艺原理、CCP/ICP/ALE/低温 HARC 物理机理、ARDE 与终点检测、Lam/AMAT/TEL 高密度集群机台谱系、硬件劣化机理及其向 RTD 调度约束的完整映射。"
doc_type: "zone_process"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E40", "E79", "E84", "E87", "E90", "E94", "E116", "E157"]
lab: "etch"
---

# 00 · Etch 刻蚀工艺物理与机台机理

<div class="keyline" markdown>

**刻蚀（Etch）是用高活性等离子体或化学药液选择性去除未被光刻胶/硬掩膜保护的薄膜，将光刻临时图形永久刻入硅、介质或金属层的不可逆减材核心工艺。** 过刻即击穿底层报废，无法像光刻那样洗胶重来；同时，300 mm 干法刻蚀集群机台（Cluster Tool）内部多腔室各自的射频寿命、边缘环磨损、腔壁聚合物与化学污染记忆，使其成为晶圆厂物理约束最复杂的多腔并发瓶颈区。 <span class="badge badge--done">v3.0</span>

</div>

<div class="spec-grid">
  <div class="spec-card">
    <span class="spec-label">工艺可逆性</span>
    <span class="spec-val">不可逆减材</span>
    <span class="spec-sub">One wafer, one attempt；过刻即报废</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">3D NAND HARC 节拍</span>
    <span class="spec-val">33 min / 片 / 腔</span>
    <span class="spec-sub">10 µm 低温通孔（&gt;60:1 深宽比）</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">湿法大修周期（MTBC）</span>
    <span class="spec-val">70–100 → 500 RFh</span>
    <span class="spec-sub">大修后须跑 5–25 片 Seasoning 假片</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">铝刻蚀腐蚀后窗</span>
    <span class="spec-val">&lt; 30 min（理想 &lt;10）</span>
    <span class="spec-sub">Cl 残留遇水汽自催化点蚀断线</span>
  </div>
</div>

> [!TIP] 对应派工分幅
> 本页聚焦 **Etch 工艺物理、CCP/ICP/ALE/低温机理、多腔集群架构与硬件劣化机理**；如需直接查看 CIM/RTD Chamber 级建模、RF Hours/PM 状态机、污染矩阵与上游 Q-time 门控，请前往 **[Etch 区派工档案](../etch/index.md)**。

---

## 1 工艺定位与器件作用

在“光刻（Litho）→ 刻蚀（Etch）→ 薄膜（Deposition）→ 平坦化（CMP）”的前道制造主循环中，刻蚀承担将二维光刻胶图形转化为三维微纳器件结构的终极职责，贯穿全制程三大区域：

- **FEOL（前道晶体管区）**：完成浅沟槽隔离（STI）、多晶硅/金属栅极（Poly/Gate）、FinFET 鳍片、超薄侧墙（Spacer）以及 **2 nm GAA（环绕栅极）纳米片沟道释放**（在 Si 纳米片之间以超高选择比各向同性原子层刻蚀 SiGe）。该区对尺寸偏差（亚纳米级）与金属污染零容忍。
- **MOL（中道接触孔）与 3D NAND HARC**：刻蚀极高深宽比（High Aspect Ratio, HAR > 60:1）的接触孔、DRAM 深电容孔与 **400+ 层 3D NAND 超过 10 µm 深的存储通道孔（HARC）**，对离子能量、低温侧壁钝化与边缘环寿命提出极限挑战。
- **BEOL（后道铜/铝互联区）**：完成多孔 Low-k 介质双大马士革（Dual Damascene）沟槽与通孔刻蚀，以及 Al-Cu / W / TiN / Mo 金属布线刻蚀。该区与 FEOL 存在严格的铜/铝金属交叉污染隔离，并伴随极严苛的刻后防腐蚀/防吸湿 Q-time。

**干法 vs. 湿法分工**：湿法刻蚀（dHF、BOE、热磷酸等）依靠纯化学反应，速率高（金属湿法常 >1 µm/min）、无等离子体损伤且批量经济性极佳（市场估算批量槽成本约 **USD 0.12/片**，仍承担全球约 **68.89%** 的刻蚀相关加工量，主要用于去胶后清洗、去氧化层与成熟无方向性剥离）。但湿法本质上呈**各向同性（Isotropic）**——200 nm 厚膜会产生约 200 nm 横向钻蚀（Undercut），无法胜任亚微米垂直图形转移；因此先进节点关键图形全部由**各向异性干法等离子体刻蚀**承担。

---

## 2 站内工序流与上下游微循环

干法刻蚀处于 **「光刻（ADI）→ 刻蚀（Etch）→ 去胶（Ash/Strip）→ 湿法清洗（Wet Clean）→ 量测（AEI）」** 的强耦合微循环中，出腔瞬间即开始计刻后腐蚀或吸湿走廊时间：

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>Litho 光刻</strong><span class="zf-meta">ADI CD 前馈数据</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>Etch 集群腔</strong><span class="zf-meta">主刻 + EPD + 过刻</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>Ash / Strip</strong><span class="zf-meta">原位或独立去胶</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>Wet Clean</strong><span class="zf-meta">除聚合物与卤残留</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>AEI 量测</strong><span class="zf-meta">CD / 形貌 → R2R APC</span></div>
  </div>
  <div class="flowloop-return">金属刻蚀出腔至去胶 Q-time &lt;30 min（理想 &lt;10 min）；Low-k 防碳耗竭吸湿；AEI 结果闭环反馈修正腔室漂移</div>
</div>

### 站内典型工序节拍（300 mm 真空集群）

1. **装载与抽真空（EFEM & Dual Load Lock）**：FOUP 对接 EFEM 装载口，晶圆经大气机械手送入双真空负载锁（LL1/LL2）抽真空，隔绝水汽与氧气进入主真空传输腔（VTM）。
2. **腔室分片与热/压稳态（VTM Transfer & Stabilize）**：VTM 真空机械手将晶圆送入指定合格工艺腔（PM），静电卡盘（ESC）吸附并通入背面氦气导热，稳定腔压、气体配比与晶圆温度（典型 90 s 工艺中热时间常数可达 **~15 s**）。
3. **主刻蚀（Main Etch, ME）**：遵循 Langmuir-Hinshelwood 动力学——电子碰撞解离产生中性自由基吸附表面生成挥发性副产物（如 $\text{e}^- + \text{Cl}_2 \rightarrow 2\text{Cl}\cdot + \text{e}^-$、$\text{SiCl}_4(\text{g})$），同时定向离子轰击打断化学键并清除底面钝化层实现垂直刻蚀。
4. **原位终点检测（Endpoint Detection, EPD）**：通过发射光谱（OES，如 TiN 刻蚀监测 365 nm TiCl 谱峰，极低开孔率用 PCA 合成波长）或干涉终点（IEP）实时判断刻穿膜层界面，使主刻时间自适应波动（例如同批内第 1 片 93.6 s 触发终点、第 7 片 88 s 触发）。
5. **过刻蚀（Over-Etch, OE）与原位钝化/干洗**：为弥补片内中心—边缘刻蚀速率不均，通常追加 **20%–25%** 过刻蚀清底；金属层常紧接 30–60 s 无偏压 $\text{CHF}_3/\text{H}_2\text{O}$ 原位钝化或串联原位 Strip 腔；出片后腔室按需执行 **WAC（无晶圆自动干洗）**。
6. **卸载出腔与后窗接续（Unload & Post-Etch Q-time）**：破真空回 FOUP，MES 精确打上出腔时间戳，立即触发 Post-Etch Q-time 倒计时并流向 Strip / Wet Clean 与 AEI 量测。

---

## 3 核心工艺参数与物理模型

刻蚀工程的七大核心物理指标，每一项都在晶圆厂运行层直接转化为具体的产能折损或 CIM/RTD 刚性约束：

| 核心参数 | 物理定义与公式 | 典型工程量级与异常形貌 | 对产能与 RTD 调度的直接传导 |
| :--- | :--- | :--- | :--- |
| **刻蚀速率（ER）与过刻蚀（OE）** | 单位时间去除膜厚（nm/min）；不均时追加 OE 清底 | 常规 200–5,000+ nm/min；常见追加 **20%–25% OE** | 决定单片主刻耗时 $t_{\text{main}}$ 与 WPH；OE 拉长节拍并增加底膜击穿风险 |
| **选择比（Selectivity, $S$）** | $S = ER_{\text{target}} / ER_{\text{mask/stop}}$ | PSG 对 Si 可达 200:1；常规 $\text{SiO}_2$ 对光刻胶仅 **1.2–1.8** | 选择比越窄越依赖 OES 实时止停；过刻即击穿报废，强绑定 FDC 秒级锁腔 |
| **各向异性（Anisotropy, $AR$）** | 纵向与横向刻蚀速率之比 | 失衡引发 Taper（倾斜）、Bowing（鼓肚）、Notching（凹口）、Microtrenching（微沟槽） | 边缘环磨损改变入射角，迫使形貌敏感层实施 RF Hours 管控与腔室匹配 |
| **CD 偏差（CD Bias）** | $\text{CD Bias} = \text{AEI CD} - \text{ADI CD}$ | 随腔壁聚合物沉积与温度持续漂移 | 驱动 ADI-to-AEI 前馈/反馈 R2R APC，并将关键层软/硬绑定至匹配腔室池 |
| **ARDE（RIE Lag）** | 深宽比越高，窄孔/窄槽中性自由基输运受限、速率骤降 | 不同图形密度下 CD 收缩率可达 **4.42% vs 7.03%** 差异 | 配方高度绑定特定版图与膜厚，推高跨产品切换成本与同配方聚合（Campaigning）必要性 |
| **微负载（Microloading）** | 密集图形区局部反应物消耗快，导致孤立/密集区速率差 | 随晶圆开孔率（Open Area）剧烈变化 | 跨开孔率配方混跑破坏腔室稳态，需控切换序列与润腔 |
| **终点检测（OES / IEP）** | 实时光学谱线/干涉信号判定刻穿界面 | 极薄层（如 10 nm TiN，**<15 s/片**）缺乏有效 OES 信号，退回纯定时开环 | OES 视窗衰减须降级腔室认证；无终点薄层高度依赖定时控片与腔室稳定性 |

### 3.1 各向异性比与多腔降级非线性产能模型

干法刻蚀的各向异性由定向离子物理溅射通量与中性自由基化学反应通量之比决定：

$$AR = \frac{R_{\text{vertical}}}{R_{\text{lateral}}} = \frac{\Gamma_{\text{ions}} \cdot Y_{\text{sputter}}}{\Gamma_{\text{radicals}} \cdot k_{\text{chem}}}$$

在产能建模层面，一台拥有 $m$ 个并行合格工艺腔的 300 mm 集群机台加工 25 片标准批次（$N_w = 25$）时，在工艺受限（Process-Bound）且**无批间重叠（No Lot Cascading，即前批全部出腔后才开始下批首片进腔）**的理想前提下，受**整批向上取整效应（Ceiling Effect）**支配：

$$T_{\text{lot}}(m) \approx \left\lceil \frac{N_w}{m} \right\rceil \cdot (t_{\text{proc}} + t_{\text{WAC}}) + t_{\text{overhead}}, \qquad \Delta t_{\text{RF,chamber}} = \left\lceil \frac{N_w}{m} \right\rceil \cdot t_{\text{RF,wafer}}$$

当 4 腔并行机台掉 1 个腔进入降级模式（$m: 4 \to 3$）时，单批独立加工轮次从 $\lceil 25/4 \rceil = 7$ 轮跳至 $\lceil 25/3 \rceil = 9$ 轮，单批周期骤增 **+28.6%**；若掉 2 个腔（$m: 4 \to 2$），轮次跳至 13 轮，单批周期暴增 **+85.7%**。

> **3–4 个 Load Port 批间重叠（Lot Cascading）修正**：量产 300 mm 刻蚀机通常配备 **3–4 个 Load Ports** 与双 Load Lock。连续有料时，下一批第 1 片可紧接上一批尾片补位进入空余腔室，使**稳态批均产能**收敛于连续流率 $\approx m / (t_{\text{proc}} + t_{\text{WAC}})$（即 4→3 腔实际稳态吞吐降幅约为 **−25%**、周期约 **+33.3%**；4→2 腔稳态周期 **+100%**），仅在单批孤立运行、换配方清腔或批间断流时才完整显现 $\lceil 25/m \rceil$ 台阶跳跃。反之，在 <15–30 s 的极短 Spacer 工艺中，系统可能处于**机械手受限（Robot-Bound）**，掉 1 腔的产能折损则远小于线性比例。

### 3.2 六大典型刻蚀工艺层量化对比

| 工艺层类别 | 核心机理与化学体系 | 典型平台与腔室 | 单片耗时与整机 WPH 量级 | RTD 调度核心约束与复杂度 |
| :--- | :--- | :--- | :--- | :--- |
| **FEOL Poly / Gate / Fin / GAA** | ICP/TCP 导体（$\text{Cl}_2/\text{HBr}/\text{O}_2$）+ 2 nm GAA SiGe 选择性 ALE | Lam Kiyo / Akara、AMAT Centris Sym3 Y/Z Magnum、TEL Tactras RLSA | 主刻典型 ~86–90 s/片（20–200 s）；300 mm 导体整机估值约 **60–100 WPH**；ALE 更慢 | **极高**：严苛 Chamber Matching、ADI-to-AEI 前馈 APC、FEOL 洁净隔离、零过刻容错 |
| **3D NAND HARC / DRAM 深孔** | 高能双频/脉冲 CCP + 低温刻蚀（-20 至 -80 °C，深宽比 >60:1） | Lam Flex / Sense.i Vantex（Cryo 3.0）、TEL Tactras / Episode UL | 10 µm 低温通孔约 **33 min/片/腔**（传统 >99 min）；4–6 腔理论满载仅 **~7.3–10.9 WPH** | **极高**：单片耗 RF Hours 极大易触发批中 PM 锁腔；温区切换损耗大，强制高聚合与精准 RUL 算力预测 |
| **BEOL Low-k / Dual Damascene** | 双频 CCP 介质（$\text{CF}_4/\text{CHF}_3/\text{C}_4\text{F}_8$）+ 还原性 $\text{H}_2/\text{N}_2$ 低损伤去胶 | Lam Flex、TEL Tactras-UDEMAE / Episode UL（常配集成去胶腔） | 多步串联递减；单步去胶典型 30–120 s/片 | **高**：严苛 BEOL 铜隔离、多孔 Low-k 防吸湿与碳耗竭 Q-time、介质腔 MTBC ~100 RFh 频繁 WAC |
| **Metal 金属互联（Al-Cu / W / TiN）** | ICP-RIE 氯基（$\text{Cl}_2/\text{BCl}_3$）+ 原位 $\text{CHF}_3/\text{H}_2\text{O}$ 钝化 | Lam Versys Metal / Kiyo、AMAT DPS / Sym3（常串联原位 Strip 腔） | 600 nm Al-Cu 约 90–150 s + 30–60 s 钝化（合 120–210 s/片）；4 腔理论 ~68–120 WPH | **极高（Q-time 主导）**：刻蚀至去胶 **<30 min（理想 <10 min）**防氯腐蚀，强制上游门控与串联腔调度 |
| **Spacer 侧墙 / Hard Mask Open** | 各向异性 RIE / 准 ALE（$\text{CF}_4/\text{H}_2$、$\text{CHF}_3/\text{H}_2$、$\text{SF}_6/\text{O}_2$） | Lam Kiyo / Flex、AMAT Sym3、TEL Certas | 极薄层（如 10 nm TiN）常 **<15 s/片**，无有效 OES 信号需开环定时 | **中高**：短节拍易触发机械手瓶颈（Robot-Bound）；无终点步序强依赖定时控片与腔态稳定 |
| **湿法批量刻蚀与清洗** | 纯化学各向同性（dHF、BOE、热磷酸） | TEL EXPEDIUS-i / CELLESTA-i、NS300Z 单片机 | 批量槽极高经济性（~USD 0.12/片）；高端 8 腔单片机达 **500–1,000 WPH** | **中**：槽液寿命（Bath Life）换液窗口、组批与承接下游 Post-Etch Q-time 紧急插单 |

---

## 4 主流设备分类与集群机台谱系

### 4.1 五类干法等离子体形态演进

1. **纯化学等离子体刻蚀（PE）**：低离子轰击，等离子体密度 $10^9\text{–}10^{10}\text{ cm}^{-3}$，速率 100–300 nm/min，各向同性高选择比，用于去胶（Ashing）与表面清洗。
2. **电容耦合等离子体（CCP / RIE）**：双频平行板射频（配合 2 MHz 低频偏压调节离子能量），密度 $10^{10}\text{–}10^{11}\text{ cm}^{-3}$，自偏压 -100 至 -500 V，速率 200–500 nm/min，**专攻 $\text{SiO}_2$、$\text{Si}_3\text{N}_4$ 与 Low-k 等高键能介质刻蚀**。
3. **电感耦合等离子体（ICP-RIE / TCP）**：顶部线圈感性耦合产生高密度等离子体（$10^{11}\text{–}10^{12}\text{ cm}^{-3}$），底部 ESC 独立施加偏压（0 至 -300 V），**实现离子通量（速率）与离子能量（形貌/损伤）的物理退耦**，速率 500–5,000+ nm/min，**主导 Poly/Gate、Fin、金属（Al/W/TiN）与 Bosch 深硅刻蚀（DRIE/TSV，各向异性比 >20:1）**。
4. **原子层刻蚀（ALE）**：将刻蚀拆为“表面自限性改性/钝化 + 选择性离子/热脱附”循环半反应，实现 ~1 nm/周期超高选择比去除，是 2 nm GAA 沟道释放与超薄侧墙的核心，但循环本质导致产能偏低。
5. **低温等离子体刻蚀（Cryogenic Etching）**：晶圆冷却至 **-20 °C 至 -80 °C**，强化侧壁保护并提升 HF 表面反应速率。TEL 在 VLSI 2023 展示面向 400+ 层 3D NAND 的低温刻蚀仅需 **33 分钟**完成 10 µm 深通孔（较传统提速 >3 倍，GWP 降 84%）<span class="ev ev--a">A 文献/SEMI</span>；Lam Cryo 3.0 亦宣称在 10 µm / >50:1 深宽比下将顶底 CD 偏差压至 **0.1%** 以内 <span class="ev ev--b">B 原厂宣称</span>。

### 4.2 300 mm 集群机台硬件拓扑与三大厂商谱系

集群机台占据先进晶圆厂生产设备总量的 **60%–70%**，由 **EFEM（3–4 个 Load Ports）+ 双真空负载锁（LL1/LL2）+ 真空传输模块（VTM，单/双臂 Swap 机械手）+ 外围多工艺腔（PM）** 构成。为应对先进节点刻蚀步数暴增与洁净室面积成本，三大设备商正从传统 4–6 腔径向星型拓扑全面迈向 **8–12 腔高密度线型/双排对置架构**：

| 设备厂商 | 市场定位与强项 | 主流 300 mm 平台与腔室系列 | 拓扑与关键技术创新 | 对 CIM/RTD 调度的直接含义 |
| :--- | :--- | :--- | :--- | :--- |
| **Lam Research（泛林）** | 行业估算全球市占 ~45%，<5 nm 超 80%，3D NAND HAR 超 75% | **2300 经典平台**：Kiyo（导体 TCP，装机超 3 万腔）、Flex（介质 CCP/ALE）、Syndion（TSV）、Versys Metal、Strip 45<br>**Sense.i 智能平台**：Vantex（HAR + Cryo 3.0）、Akara（DirectDrive 固态射频源） | 2300 为 3 LP + 4 PM（可混配原位 Strip）；Sense.i 传感数据量提 10 倍，配 **Corvus R** 实现**不断真空在线更换边缘环** | 2300 存在 4 腔并行或 Etch+Strip 串联混配；Corvus R 拉长连续可用窗，同时 EDA 高速传感流剧增 |
| **Tokyo Electron（TEL）** | 全球市占第二，关键介质与低温刻蚀强项 | **Tactras**（双频 CCP / RLSA 多晶硅）<br>**Certas / Certas LEAGA**（气相化学选择性刻蚀）<br>**Episode UL**（新一代高密度平台） | Tactras 率先采用矩形紧凑集群；**Episode UL** 采用**双排水平对置架构，支持灵活配置 4–12 个 PM** | 单台 8–12 腔具备“一机多工艺混跑”潜力，腔室状态空间爆炸，传统整机派工彻底失效 |
| **Applied Materials（AMAT）** | 先进逻辑导体强项（Sym3 Z Magnum 获 2 nm GAA Tool of Record） | **Centris Sym3**（出货破万腔；Sym3 Y / Sym3 Z Magnum 脉冲电压 PVT）<br>**Producer Selectra**（选择性刻蚀）<br>**Vistara**（新一代高密度平台） | 传统 Centris 挂 6 腔；**Vistara 支持多达 12 个 Sym3 腔室**，1 台替 2 台，单位面积产能密度提 30%、等效能耗降 35% | 12 腔高密度平台须严格区分传输腔与工艺腔能力，严防共享 LL/VTM 拥堵与多腔 PM 共振 |

---

## 5 关键硬件子系统与物理劣化机理

### 5.1 静电卡盘（ESC）与微区温控

刻蚀表面反应速率对温度极度敏感。现代 ESC 通过静电吸附晶圆并通入背面氦气（He）导热（典型增益约 **-3.51 °C/Torr**），配合多点测温（6 支 Pt100 RTD 达 $\pm 0.15\text{ }^\circ\text{C}$ 精度、PID 闭环 $\pm 0.3\text{ }^\circ\text{C}$）乃至 **>100 个微区加热器**修正径向 CD 均匀性。不同腔室 ESC 的制冷量、温区边界（常温 vs -80 °C 低温）与背面 He 泄漏率，从物理上划定了腔室的工艺准入边界。

### 5.2 聚焦环（Focus Ring）损耗与边缘鞘层漂移

晶圆边缘 **20–30 mm** 环形区域承载了约 **10%** 的有效芯片（Die）。晶圆边界电场突变会导致等离子体鞘层弯曲、离子斜向轰击，引发边缘通孔倾斜与良率骤降。环绕晶圆的 Focus Ring 通过物理与电学延展平顺鞘层，其表面鞘层压降 $V_{p1}$ 受材料电容 $C$ 调制：

$$V_{p1} = \frac{C}{C_{p1} + C} V_0$$

式中 $V_0$ 为施加在静电卡盘（ESC）或底部电极上的射频偏压源电压，$C$ 为聚焦环及其绝缘底座对电极构成的串联等效材料电容，$C_{p1}$ 为等离子体与聚焦环上表面之间的**鞘层电容**（Sheath Capacitance）。随着高能离子持续轰击，聚焦环厚度变薄使 $C$ 增大、压降比例改变，引发边缘鞘层电位与轮廓弯曲漂移，同时伴随颗粒暴增。不同材质耐蚀寿命差异悬殊（下表）；传统机台换环必须破真空大修，而 **Corvus R** 可在真空内自动换环重置边缘基线。

| Focus Ring 材质 | 耐等离子体腐蚀性 | 颗粒控制 | 相对寿命 | 典型适用工艺 |
| :--- | :--- | :--- | :--- | :--- |
| **石英（Quartz）** | 低—中 | 良好 | 短 | 成熟制程、PECVD 及温和工艺 |
| **单晶硅（Silicon）** | 中 | 良好 | 中 | 硅刻蚀、DRIE、逻辑与存储（与硅片化学相容） |
| **氧化铝（$\text{Al}_2\text{O}_3$）** | 中 | 良好 | 中 | 通用等离子体刻蚀 |
| **碳化硅（CVD SiC）** | 高—极高 | 优异 | 长—极长 | 先进逻辑、3D NAND 与化合物半导体（高导热、低热膨胀） |
| **氧化钇（$\text{Y}_2\text{O}_3$）** | 良好 | 优异 | 长 | 高深宽比（HAR）强氟碳等离子体刻蚀 |

### 5.3 射频时长（RF Hours）、腔壁聚合物、WAC 与 Seasoning 恢复曲线

刻蚀腔室随运行持续经历“聚合物沉积 + 部件腐蚀”衰退，维护呈三层嵌套：
- **片间/批间无晶圆自动干洗（WAC）**：无晶圆下通入 $\text{SF}_6/\text{Cl}_2/\text{O}_2$ 或 $\text{NF}_3/\text{O}_2$（**10–70 s**，严禁加底部偏压防击伤 ESC）清除腔壁聚合物，常接 60 s 无晶圆恢复步（WRS）或 30–60 s 氦气吹扫。工艺专利报道引入 WAC 可消除人工装卸假片停顿，将可用率提升 **>10%**。
- **RF Hours 与湿法拆腔大修（Wet Clean PM / MTBC）**：射频匹配网络可变电容（C1/C2）随负载阻抗老化漂移，腔壁 $\text{Y}_2\text{O}_3/\text{YF}_3$ 涂层与喷淋头持续损耗。介质刻蚀腔典型 MTBC 约 **100 RF Hours**；铝金属刻蚀腔基线仅 **70–90 RF Hours**（约 10 天一洗），经密封与热气吹扫改造可延至 **250–500+ RF Hours**。
- **Wet Clean 后 Seasoning 恢复曲线**：拆腔换件（Swap-Kit）或酸洗/喷砂重装抽真空后，腔壁处于“裸态”，直接跑产品必引发剧烈刻蚀速率与 CD 跳变。必须先执行 **5–15 min** $\text{O}_2$ 与工艺气等离子体，再连续消耗 **5–25 片挡控假片（Seasoning Wafers）**（严苛掩膜工艺可达 ~1.5 等离子体小时）使腔壁聚合物膜厚进入稳态，经控片（Monitor）量测验收合格后才可释放回生产。

### 5.4 化学交叉污染记忆与高速 EDA/OES 监测

- **FEOL vs. BEOL 绝对隔离**：前道晶体管区严禁铜、铝等快扩散金属污染，前后道机台与刻后清洗路线彻底独立。
- **F / Cl / Br 卤素禁混与氧沉积**：过多 $\text{SF}_6$ 清洗会在铝刻蚀腔生成难挥发 $\text{AlF}_x$；Ti/Ta 在氯溴工艺中遇氧会生成厚重难清的 $\text{TiOCl}/\text{TaOCl}$ 沉积层；氟元素电负性极强、极难抽净，残留会直接毒化后续硅刻蚀速率。
- **高速 EDA（Interface A）传感防偏移雪崩**：现代 300 mm 刻蚀机并行部署高速 EDA 接口，以 **0.1 s 间隔并发采集 $\ge 5,000$ 个传感器参数**（5 客户端并发达 50,000 参数/秒），实时监控 OES 谱线、反射功率、C1/C2 电容与 He 背压，支撑 FDC 与虚拟量测（VM）秒级锁腔。

---

## 6 工艺特征 → RTD 调度约束总映射

下表将刻蚀物理与多腔硬件特征精准翻译为 CIM/RTD 调度约束，可直接跳转对应派工分幅深入学习建模与算法：

| 工艺 / 物理特征 | 转化出的 RTD 调度约束 | 约束性质 | 对应派工分幅 |
| :--- | :--- | :--- | :--- |
| 4–12 腔高密度集群 + 单腔降级（4→3 腔 +28.6%、4→2 腔 +85.7%） | 展开至 `Lot + Tool + Chamber` 粒度的三层资源模型、Slow Down Factors 与双层 MIP+RTD 排程 | 资源模型 / 策略优化 | [Chamber 级建模](../etch/01-chamber级建模.md) |
| 腔室 RF/ESC/Focus Ring 固差 vs 4 腔硬绑定 4.6–5.4x 排队税 | 分层 Matching（Hard / Soft Dedication）、周期性审计僵尸锁定与 Minimax Regret 前馈派工 | 约束 + 策略权衡 | [Chamber 级建模](../etch/01-chamber级建模.md) |
| RF Hours 累计寿命（HARC 33 min/片）+ MTBC 70–500 RFh + 5–25 片 Seasoning | `dispatch_state` 状态机、RUL 防批中锁机前置校验（$\Delta t_{\text{RF}} \le RUL_{\text{RF}}$）、多腔错峰保养与 CBM 联动 | P0 校验 + 维护协同 | [PM / Clean / Seasoning](../etch/02-PM-clean-seasoning.md) |
| FEOL/BEOL 金属隔离、F/Cl/Br 禁混、ESC 大跨度调温（-60 ↔ +60 °C） | 非对称 From-To 污染与切换矩阵、P0 硬禁切过滤、强制 Full WAC/WRS 与有界 Campaigning | P0 硬过滤 + 换型策略 | [Recipe Family 与污染序列](../etch/03-recipe-family与污染序列.md) |
| 不可逆减材（无法常规重刻）+ ADI-to-AEI 前馈 APC + EDA 0.1 s 监测 | 先导片（SAW）拆合批闭环、SEMI E90/E157 片级腔室追溯、R2R APC Block 校验与 FDC 秒级锁腔 | 质量红线 / 闭环接口 | [Rework 与 Q-time 后窗](../etch/04-rework与Qtime后窗.md) |
| Post-Al 氯腐蚀（<30 min / 理想 <10 min）与 Low-k 吸湿碳耗竭 | 下游 Strip/Wet Clean 上游门控（Upstream Gating）+ 出腔后 Slack 动态提权与 AMHS 抢占 | 硬时间窗 / 跨站协同 | [Rework 与 Q-time 后窗](../etch/04-rework与Qtime后窗.md) |
| OEE 口径陷阱（SEMI E10 <50% vs 计划态 65%–75%）与 5%–15% 微停 | SEMI E10/E116/E157 统一统计口径、微停自动归因与分阶段验收治理 | 运营治理 / 验收 | [Etch 避坑清单](../etch/05-避坑清单.md) |

---

相关：[区域工艺基础总览](index.md) · [Etch 区派工档案](../etch/index.md) · [Litho 光刻工艺基础](litho.md) · [Implant 离子注入工艺基础](implant.md)
