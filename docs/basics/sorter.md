---
title: "Sorter / Stocker 晶圆分选与存储流转工艺基础"
description: "300mm 晶圆分选机（Wafer Sorter）与自动化存储库（Stocker/OHB/Lifter）物理机理、8.5 kg 满载 FOUP 质量核算闭环、六大作业模式、端拾器与 OCR/SEMI T7、主流 OEM 平台、Cu/Non-Cu 隔离、N2 Purge 微环境及向 RTD 调度约束的完整映射。"
doc_type: "zone_process"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: true
wafer_scope: "300mm 全自动为主（兼顾 200mm 差异）"
semi_standards: ["E10", "E15.1", "E40", "E47.1", "E57", "E62", "E82", "E84", "E87", "E88", "E90", "E94", "E116", "M12", "M13", "M31", "T7"]
---

# 00 · Sorter / Stocker 晶圆分选与存储流转工艺基础

<div class="keyline" markdown>

**晶圆分选机（Wafer Sorter）与自动化晶圆库（Stocker / OHB）虽不改变硅片任何器件结构，却是 300 mm 全自动晶圆厂维系批次拆合重组、空间缓冲调蓄、微环境换盒保鲜、挡控片配给与单片级血缘追溯的“隐形物流心脏”。** Sorter 在物理上打破了 300 mm Fab 默认的“单盒 FOUP 原子进出”假设，而 Stocker 则以数千库位与双轨堆垛机（Dual-Crane）承接全厂在制品与分级空盒池的动态吞吐。 <span class="badge badge--done">3.0</span>

</div>

<div class="spec-grid">
  <div class="spec-card">
    <span class="spec-label">300mm 满载 FOUP 质量</span>
    <span class="spec-val">~8.5 kg 典型</span>
    <span class="spec-sub">空盒 5.4 kg + 25 片硅片 ~3.1 kg（全谱系 7.3–9.0 kg）</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">纯传输 vs 分选 WPH</span>
    <span class="spec-val">300–550 vs 250</span>
    <span class="spec-sub">叠加对准（4–6.5 s）与 OCR 后节拍折半</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">微环境与洗盒周期</span>
    <span class="spec-val">ISO Class 1–3</span>
    <span class="spec-sub">N₂ Purge 保鲜 · FOUP 水洗烘干约 34 min</span>
  </div>
  <div class="spec-card">
    <span class="spec-label">Stocker 防死锁水位</span>
    <span class="spec-val">85%–90% HWM</span>
    <span class="spec-sub">越界触发周边驱逐，防 OHT–Stocker 双向满库锁死</span>
  </div>
</div>

> [!TIP] 对应派工分幅
> 本页作为 `00 · 工艺物理与机台机理` 底座，聚焦 **满载质量核算、Sorter 六大作业物理机理、EFEM/Stocker/OEM 硬件拓扑、Cu/Non-Cu 隔离、$\text{N}_2$ Purge 微环境及四大硬件异常机理**；如需深入学习 FOSB→FOUP 载具池与洗盒闭环、Stocker 双 Crane/热冷库位/满库驱逐与 E84/E87/E94-1107 状态机、以及异常账实恢复，请前往 **[Sorter / Stocker 区派工档案](../sorter/index.md)**。

---

## 1 物理定位与 300mm 满载质量核算闭环

从 200 mm（8 寸）迈入 300 mm（12 寸）世代，标准单晶硅片直径增至 $300 \pm 0.2\text{ mm}$、厚度增至 $775 \pm 20\text{ }\mu\text{m}$。按晶体硅密度 $\rho_{\text{Si}} = 2.329\text{ g/cm}^3$ 精确核算：
- **单片与整批净硅质量**：单片 300 mm 标准硅片体积约 $54.78\text{ cm}^3$、质量约 **~127.6 g**，**25 片满批硅片净重约 `~3.1–3.2 kg`**；
- **空盒 + 硅片满载质量闭环** <span class="ev ev--b">B 原厂规格</span>：主流 25 槽标准聚碳酸酯/复合材质 **eFOUP300 空盒重约 `5.4 kg`**，装满 25 片硅片后**典型满载总重即达 `5.4 + 3.1 ≈ 8.5 kg`**（轻量化 26 槽 Entegris Spectra 空盒 `4.2 kg` 满载约 `7.3–7.4 kg`；若装载 3D 键合叠层厚片或配重充氮阀件壳体则上限达 **`9.0 kg`**，故全厂 OHT 吊爪与 Load Port 额定承载按 **`7.3–9.0 kg`** 设计）。

这一远超人体高频手提人因工程极限的质量，叠加亚 20 nm 颗粒控制要求，确立了 300 mm 厂两条物理铁律：**① 厂内传输以封闭 FOUP 为最小原子单元由 OHT 天车与 Stocker 全自动流转；② 凡涉及改变硅片的盒属、槽序、缺口朝向或洁净微环境，一律必须在 ISO Class 1–3 封闭 Sorter 内由机械手自动完成。**

---

## 2 站内五层控制栈与微循环 {#process-flow}

Sorter 与 Stocker 横跨 **MES（工单与单片血缘）→ RTD（多盒协同候派）→ MCS（OHT 天车与 Stocker 库位调度）→ EAP（GEM300 作业控制）→ 底层硬件 SEMI E84（并行光电握手）** 五层控制栈：

<div class="flowloop">
  <div class="flowline">
    <div class="flow-step"><strong>Stocker 检出</strong><span class="zf-meta">源盒 + 配对空盒</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>E84 / E87 到港</strong><span class="zf-meta">RFID · 25槽光学扫描</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>机械手倒片</strong><span class="zf-meta">对准 · OCR/T7 · 翻转</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>E90 账实刷新</strong><span class="zf-meta">单片过账 · 闭门脱扣</span></div>
    <div class="flow-arrow">→</div>
    <div class="flow-step"><strong>分流回库/下站</strong><span class="zf-meta">OHB / Stocker / 洗盒</span></div>
  </div>
  <div class="flowloop-return">独立倒片消耗多趟 OHT 往返 · 前沿产线正通过机台端 S16F11 洗牌、BWS 裸片仓与 SEMI E94-1107 重定向从源头消减倒片</div>
</div>

---

## 3 Sorter 六大核心作业模式与物理机理 {#modes}

### 3.1 Split / Merge（拆合批）与 FOSB ↔ FOUP 进出厂换盒
- **Wafer Start / Wafer Out 换盒**：原厂裸硅片乘高气密运输盒 **FOSB（SEMI M31）** 进厂，在起始 Sorter 拆封读码转入生产型 **FOUP（SEMI E47.1）**；成品出厂前逆向转回 FOSB 真空包装；
- **在线 Split（1 拆 $k$）与 Merge（$m$ 合 1）**：服务先导片（SAW）拆出与回收、异常片隔离、工程实验分批及批式炉管/清洗槽前凑满盒。

### 3.2 Randomize（随机换槽）与机台端 `S16F11` 精益随机化
若 25 片晶圆在多道重入工序始终按槽号 `1→25` 顺序进腔，首片效应（First-Wafer Effect）与腔体慢漂移将在固定槽号硅片上系统性叠加。ASMC 2010 工业实证提出**精益随机化（Lean Randomization）** <span class="ev ev--a">A 文献/SEMI</span>：直接向主工艺机台 EFEM 下发 GEM300 `S16F11 // PRJobCreateEnh` 乱序取放指令（模式 1 顺序取随机放、模式 2 随机取顺序放、模式 3 双随机），**以零额外周期、零 Sorter 机时消耗替代独立 Sorter 物理洗牌**（模式 4 加工完再用机台前端机械手倒槽会阻塞取片，禁止采用）。

### 3.3 Notch 缺口对准、Flip 翻转与四类端拾器（End-Effector）物理边界
300 mm 硅片标准 V 形缺口（Notch 深 $1.0^{+0.25}_{-0.00}\text{ mm}$、$90^\circ$）由光学旋转预对准器（如 RORZE RA321）在校正偏心（$\pm 0.05\text{–}0.1\text{ mm}$）的同时旋转定位至目标角（$\pm 0.05^\circ\text{–}0.2^\circ$），**单片耗时 4–6.5 s** <span class="ev ev--b">B 原厂规格</span>；翻转腕（Flip Axis）服务背面读码或键合翻面。四类端拾器适用边界如下：

| 端拾器类型 | 固持力学机理 | 核心长板 | 物理风险与适用约束 |
| :--- | :--- | :--- | :--- |
| **真空吸附式（Vacuum）** | 背面 -80 至 -90 kPa 负压吸附 | 固持力最强，支持高加减速高速移载 | 背面物理接触存在微粒转移风险；断真空即脱手 |
| **边缘夹持式（Edge-Grip）** | 卡扣硅片外缘 SEMI E1.9 边缘排除区（$\le 2\text{–}3\text{ mm}$） | 正背面零接触，支持 180° 翻转与洁净/脏片双指位 | 边缘局部接触应力高，对翘曲片与槽距公差极敏感 |
| **无真空被动托举式（Passive）** | PEEK 高洁净摩擦垫重力托举（如 RECIF ACT） | 零真空管路发尘、极低碎片率 | 水平最大加速度受静摩擦系数 $\mu g$ 硬限制 |
| **伯努利非接触式（Bernoulli）** | 高速洁净气膜形成文丘里负压悬浮 | 近零表面接触，专治 $50\text{ }\mu\text{m}$ 超薄减薄片与高达 $8\text{ mm}$ 翘曲片 | 气路复杂，主要部署于 3D-IC / TSV / SiC 特种 Sorter |

### 3.4 OCR / SEMI T7 激光刻号光学读取
单片物理身份锚定依赖 **SEMI M12**（大字符）、300 mm 窄边专用 **SEMI M13**（字高 1–2 mm，12 位长 ~16.43 mm，分 5×9 单点与 10×18 双点密度）及背面二维 DataMatrix 码 **SEMI T7**（视场需求 **31.0 mm**） <span class="ev ev--a">A 文献/SEMI</span>。读码器（Cognex In-Sight 1740 系列 / IOSS WID120）须按膜层反射光谱双波长协同：常规裸硅/氧化层用 622–633 nm 红光明暗场，多晶硅/氮化物/聚酰亚胺低对比度镀膜则切换 **880 nm 红外 LED** 多曝光融合提升首读率 <span class="ev ev--b">B 原厂规格</span>。

### 3.5 Dummy / Monitor 配片：BWS 裸片仓与 `SEMI E94-1107` 免倒片
控挡片拼盒正从“独立 Sorter 反复拆拼 FOUP”升级为：**① 硬件端部署裸片存储分选一体机（Bare Wafer Stocker, BWS，如 RORZE BWS600 存 600 片、充氮 N2-BWS 存 3,200 片，或 Muratec CDWX）** 在封闭微环境内按工单直抽直退；**② 协议端启用 `SEMI E94-1107` 欠指定 `MtrlOutSpec` 重定向**在量测机台端移动合盒。

### 3.6 FOUP 材质脱气与 $\text{N}_2$ Purge 开盖返潮流体力学 {#n2-purge}
Entegris（2017）针对 9.2 ppmv HF 气态分子污染（AMC）的吸脱附实验证实 <span class="ev ev--b">B 原厂规格</span>：传统聚碳酸酯（**PC**）及普通导电碳粉填充 PC（**PCCP**）具有较高吸湿率与酸分子体相渗透性，仅靠 34 分钟水洗无法阻断残酸在后续静置中缓慢反吐（Outgassing）；先进节点敏感层必须升级为**碳纳米管阻隔低吸湿聚合物（EBMCNT / EBM / LMA+CF）**并配合四口底部扩散器 **$\text{N}_2$ / XCDA Purge**（由 MCS 按 $T_1\text{–}T_4$ 四门限计时闭环维持低湿低氧）。

同时，经典微环境流体力学实测与 CFD 研究（Hu et al., *JJAP* 2006；Lin et al., *IEEE TSM* 2018 <span class="ev ev--a">A 文献/SEMI</span>）揭示了**开盖返潮效应（Door-Opening Moisture Intrusion）**：预充氮 FOUP 在 Load Port 抽开门体的数秒内，EFEM 顶部 FFU 下吹的高速洁净室湿空气会在盒口形成剪切涡旋卷吸侵入，使盒内相对湿度在 1–2 分钟内骤升。因此先进 Sorter/机台必须在 Load Port 集成**带位置检测的可升降在线 $\text{N}_2$ Curtain/Purge 气嘴**（避让无孔普通 FOUP 定位销防机械撞击）并严控开盖驻留时长。

---

## 4 吞吐量断崖分化与 5 片并行手臂（Batch Hand）物理边界

1. **纯传输 vs 分选/OCR 吞吐腰斩**：300 mm 平台纯传输目录能力达 **300–550 WPH**（6.5–12 s/片），但以 InnoLas IL 2600 实标数据为例，纯换盒传输为 **550 WPH**，一旦开启分选/对准/读码即断崖跌至 **250 WPH** <span class="ev ev--b">B 原厂规格</span>（每片叠加 4–6.5 s 预对准 + 多曝光 OCR + 翻转）。RTD 严禁用单一标称 WPH 排程！
2. **5 片并行抓手（5-Wafer Batch Hand）严苛限制**：五齿并行叉须严丝合缝插入 FOUP $10 \pm 0.5\text{ mm}$ 槽距，**物理上仅能执行“连续 5 槽整块纯平移换盒（FOUP-to-FOUP Bulk Swap）”**，一旦配方要求逐片 Notch 对准、OCR/T7 读码、翻转或离散抽槽，机械手必须切回单片抓手。
3. **端口固定装卸开销主导（Port-Overhead Bound）**：单次多盒任务总时长 $T_{\text{job}} = \sum_{c=1}^M T_{\text{E84/E87}}(c) + N_w \cdot t_{\text{mode}} + T_{\text{sync\_wait}}$；拆 1–2 片先导片时，3 只 FOUP 的开关门扫槽与异步等待耗时远超机械手抓片本身。

---

## 5 Sorter / Stocker 机电拓扑与全球主流 300mm OEM 平台 {#platforms}

### 5.1 Stocker / OHB / Lifter 三层存储硬件拓扑 {#stocker-hardware}
- **自动化晶圆库（Wafer Stocker，遵循 SEMI E88）**：Bay 间（Inter-bay）与 Bay 内（Intra-bay）大容量立体垂直货架（单库容量 200–1,000+ FOUP），内部运行 1–2 台同轨高速堆垛机械手（**Single / Dual Crane**），配备连接空中 OHT 轨道的 **OHT I/O Port**、地面人工/AGV 口（MGV Port）、可选 **内置 $\text{N}_2$ Purge 充氮货架** 以及直连库壁的 **Stocker-Integrated Sorter / BWS**；
- **轨下/轨旁悬吊缓存架（OHB / UTB / ZFS）与近机台缓存（NTB）**：直接挂载于 OHT 天花板轨道下方或机台 Load Port 上方，由 OHT 吊爪直接升降存取（无需 Stocker Crane 中转，检索延迟仅数秒），是热在制品就近暂存的黄金缓冲；
- **跨楼层洁净垂直升降机（Inter-floor Clean Lifter）**：连接多层 300 mm Fab 上下洁净室楼层的咽喉电梯，单机吞吐（典型 60–120 CPH）远低于水平 OHT 环轨，极易成为跨层空盒调拨与倒片流的绝对瓶颈。

### 5.2 主流 300mm Sorter / EFEM 与 AMHS Stocker 原厂谱系 <span class="ev ev--b">B 原厂规格</span>

| OEM 厂商 | 代表 300mm 平台 / 模块 | 端口与微环境架构 | 机械手 / 对准 / 特化亮点 | 公开吞吐与规格锚点 |
| :--- | :--- | :--- | :--- | :--- |
| **RORZE（乐孜）** | **ACE Sorter (RSC132)**、**BWS600**、**N2-BWS (RSC2E2)** | 3–4 Ports，兼容 FOUP/FOSB 及 Stocker 壁挂直连；N2-BWS 快门隔离充氮（250–1200 L/min） | 双臂 + 滑轨 + **双预对准器 RA321**（±0.05°，4–6.5 s）；双面 OCR/T7 | BWS600 存 600 片；**N2-BWS 最高存 3,200 片裸片** |
| **Hirata（平田机工）** | **Freedom® 300** Sorter/EFEM、**KWF** LPM | 2 / 4 Port 及 2×2 对向紧凑布局；在线 $\text{N}_2$ Purge | 免润滑齿条滑轨 + 无电池 AC 伺服（5 年免维护设计） | 2-Port 纯传输标称达 **500 WPH** |
| **Brooks (Azenta)** | **MapTrak Express**、**FixLoad** LPM、**Marathon** 臂 | 多端口 FOUP 装载，深度融合主流 OEM 主机 EFEM 生态 | PRE-300B 光学预对准，被动/边缘指夹（支持 Film Frame） | 全球主机 EFEM 与 LPM 高装机基准 |
| **RECIF Technologies** | **COMPACT / SMART 300mm** Sorter | 2–4 Ports（E15.1/E57/E62），**ISO Class 1** 层流 | 直驱臂 + **ACT 无真空低接触端拾器**；自动异常片隔离 | 面向前道高洁净与 3D-IC/TSV |
| **Sinfonia（神钢电机）** | **300mm Sorter**、**SELOP-7-N / 8** LPM | 2×2 至 4×4 矩阵；**SELOP-7-N 可升降 $\text{N}_2$ 气嘴** | **无滑轨固定底座机械手**消除导轨磨屑发尘 | 完美兼容四口 $\text{N}_2$ FOUP 与普通 FOUP 混线 |
| **Muratec / Daifuku / Fabmatics** | Muratec **TW3 / CDWX (BWS)**；Daifuku **Cleanway / Stocker**；Fabmatics **MaxStocker** | 全厂 Inter-bay / Intra-bay 双 Crane Stocker、$\text{N}_2$ Purge Stocker、OHB 与 Lifter | Stocker 库体与 Sorter/BWS 直连耦合，实现库内零 OHT 换盒与控片配给 | 300 mm Mega-Fab 全厂 AMHS 与立体库主力基建 |
| **TDK / JEL / InnoLas / Kensington** | TDK **TAS300** LPM；JEL **4-Port**；InnoLas **IL 2600**；Kensington 精密台 | TDK TAS300 为行业标准 LPM；InnoLas 集成非接触测厚/称重分选 | JEL ISO Class 2；InnoLas 实标 **550 WPH（传输）/ 250 WPH（分选）** | 提供清晰的传输 vs 分选双档节拍基准 |

---

## 6 Cu/Non-Cu 刚性污染隔离与现场四大物理/协议异常机理 {#exceptions}

### 6.1 Cu / Non-Cu 载具绑定与 34 分钟洗盒机闭环
铜原子在硅体相低温扩散极快，痕量铜侵入 FEOL 有源区即形成深能级复合中心令整批报废。产线执行**“壳体/把手颜色 + 底部 Info Pad 机械防呆销槽 + RFID 电子标签”**三重硬隔离：**污染属性永久绑定在 `carrier_id` 物理载具上（而非随 Lot 消失）**；任何接触过铜区或达定期洁净周期的 FOUP 必须送全自动 FOUP 清洗机（如 Brooks/DMS M300，去离子水喷淋 + 真空红外干燥标准周期约 **~34 分钟** <span class="ev ev--b">B 原厂规格</span>）清洗认证后方可回补空盒池。

### 6.2 现场四大高频硬件与交握异常机理（恢复闭环见 [03 篇](../sorter/03-异常恢复与文献索引.md)）
1. **开门光学扫槽异常（Cross-Slot 斜插 / Double-Slot 叠片 / Protrusion 凸片）**：机械手绝对禁止盲伸（否则连环撞碎整盒硅片），立即触发 E87 硬件联锁冻结端口；
2. **SEMI M13 双点密度（10×18 Double-Dot）OCR 笔画粘连误读**：CMP/多层镀膜后反射对比度劣化，相邻激光点灰阶未分离被误识为多余笔画（需 880 nm 红外光源 + 低通滤波固件 + 远程人工图像裁决兜底）；
3. **SEMI E84 光电握手超时（TP1–TP6，尤以 `BUSY ON` 阶段 TP3 落座传感器超时最致命）**：OHT 吊爪悬停在半空无法收绳，直接把上方单向 Bay 环轨彻底堵死；
4. **瞬时电压暂降（Voltage Sag）或真空失压悬停**：依赖机台内置 **UPS + 本地真空蓄能罐** 维持负压将叶片上在途硅片收拢至安全姿态并冻结 E90 坐标快照。

---

## 7 工艺特征 → RTD / MCS 调度约束总映射（对齐 P0–P4 仲裁序列）

| 工艺 / 物理特征 | 转化出的 RTD / MCS 协同约束 | P0–P4 仲裁层级 | 对应派工分幅 |
| :--- | :--- | :--- | :--- |
| Cu/Non-Cu 三重防呆、$\text{N}_2$ 升降气嘴物理干涉、多 FOUP 占满 2–4 口循环死锁 | 载具三维状态校验、**E87 原子端口元组预留与绑定** + 空盒保护口 | **P0 硬约束过滤** | [01 · 载具池与污染分区](../sorter/01-载具池与污染分区.md) · [02 · Stocker 与状态机](../sorter/02-Stocker调度与SEMI状态机.md) |
| Stocker 库位 **>85%–90%** 引发 OHT 卸货阻塞双向满库死锁；$\text{N}_2$ $T_1\text{–}T_4$ 返潮超时 | 满库 HWM 主动周边驱逐（Proactive Eviction）；充氮超期濒危重吹与走廊母批保鲜 | **P0/P1 防死锁与救窗** | [01 · 载具池与污染分区](../sorter/01-载具池与污染分区.md) · [02 · Stocker 与状态机](../sorter/02-Stocker调度与SEMI状态机.md) |
| SAW 先导片 / Hot Lot 急需拆合批，机械手运动中禁急停且怕空盒低优滞后 | **SEMI E90 单片落槽边界安全挂起** + **RTD/MCS 源盒与配对空盒同步双提权（P2）** | **P2 护瓶颈与受控急单** | [02 · Stocker 调度与 SEMI 状态机](../sorter/02-Stocker调度与SEMI状态机.md) |
| 纯传输(550 WPH) vs 分选(250 WPH)、双 Crane 同轨避碰、34 min 洗盒周转、Lifter 窄口 | 按模式分档扣机时、大小批穿插、Stocker 热/冷库位动态整理、分级空盒 LWM/HWM 补给、BWS/独立 Sorter 分流 | **P3 区域效率与物流均衡** | [01 · 载具池](../sorter/01-载具池与污染分区.md) · [02 · Stocker 调度](../sorter/02-Stocker调度与SEMI状态机.md) |
| 独立倒片吞噬 AMHS 运力；四大硬件异常（斜片/OCR/E84 TP3/掉电）致账实错乱 | `S16F11` 精益随机化 + `SEMI E94-1107` 欠指定重定向（减 12.5% 搬运）；锁港重路由 + E90 账实对账闭环 | **协议级消减与异常闭环** | [02 · Stocker 与状态机](../sorter/02-Stocker调度与SEMI状态机.md) · [03 · 异常恢复与文献索引](../sorter/03-异常恢复与文献索引.md) |

---

相关：[区域工艺基础总览](index.md) · [Sorter / Stocker 区派工档案](../sorter/index.md) · [02 · Stocker 调度与 SEMI 状态机](../sorter/02-Stocker调度与SEMI状态机.md) · [辅助资源流转](../topics/support-resource.md)
