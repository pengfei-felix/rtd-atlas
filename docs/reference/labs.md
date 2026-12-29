---
title: 10 大交互实验室总览
description: RTD 派工图志 v3.0 Cleanroom 可计算工作台全景索引：首页实时派工沙盒与 10 大嵌入式工艺/调度实验室的物理模型、输入参数、输出曲线与分幅直达导航。
doc_type: reference
maturity: stable
version: "3.0"
---

# 10 大交互实验室总览

<div class="keyline" markdown>

**RTD 派工图志 v3.0 将静态工程文档升级为「零外链、第一性物理驱动」的洁净室可计算工作台（Cleanroom Computable Workbench）。** 全站共内置 **1 座首页公平基线派工沙盒 + 10 座领域嵌入式实验室（`LAB-00` 至 `LAB-09`）**，全部基于纯 React + 主题自适应 SVG 原语构建，按需懒加载（`React.lazy`），让每一条工艺红线、排队拐点与指标冲突链均可实时推演验证。

</div>

## 1 全局首页交互工作台（3 大全景组件）

在进入单区实验室前，首页提供三套跨区域全局交互视图，帮助建立晶圆重入制造流、CIM 协议拓扑与实时派工仲裁的整体直觉：

| 组件名称 | 核心建模与工程机制 | 关键交互输入 | 可视化输出与诊断 | 直达入口 |
| :--- | :--- | :--- | :--- | :--- |
| **首页派工规则沙盒**<br>`DispatchSimulator` | 100% 公平物理基线（无策略专属后门）：对比 `RTD / FIFO / CR / Q-Time / Setup` 五种策略在换罩（10m）与远端等罩（14m）下的帕累托权衡 | 策略切换、**AMHS 光罩预搬运开关（T≥20m 免等罩）**、**突发 Super Hot 插单开关**、**Q-Time vs Setup 交换比滑块** | **横向甘特时间轴（`HorizontalGantt`）**（Setup 斜纹块 + 曝光块 + Q-Time 截止红竖线）+ **Why / Why-Not 次优对比解释器** | [体验首页派工沙盒](../index.md#simulator) |
| **9 区重入流图谱筛选器**<br>`ZoneAtlasFilter` | 9 大前道工艺区晶圆重入循环（400–1,200 步 / 18–50+ 次重入黄光）与十维约束特征交叉索引 | 迷你 SVG 循环导览节点点击聚焦、**多约束标签组合筛选（支持 `AND 交集 / OR 并集` 切换）** | 实时高亮匹配工艺区、展示各区粒度（如 `Lot / s-Batch → Tool`）与物理特征胶囊 | [区域总览](../zones/index.md) · [工艺基础总览](../basics/index.md) |
| **CIM 空间分层拓扑图**<br>`CimArchitecture` | 计划排程域（`ERP/APS → RTS`）→ 核心枢纽（`RTD P0–P4`）→ 执行三角（`MES ↔ EAP ↔ MCS/AMHS`）+ 闭环侧翼（`APC/VM`、`FDC/RMS`） | 点击 SVG 拓扑中任意系统节点或顶部快捷胶囊 | 动态高亮关联 **SEMI 标准协议链路**（`E40/E94`, `E84/E87`, `E90/E116`, `E125/E134 EDA`, `E133 APC`）并展示接口契约与踩坑点 | [系统架构与接口](../method/system-architecture.md) · [APS/RTS/RTD 闭环](../method/aps-rts-rtd-loop.md) |

---

## 2 10 大嵌入式领域实验室总览矩阵（LAB-00 ~ LAB-09）

所有领域实验室均自动挂载于对应**区域派工档案首页**与**工艺基础页面**顶部，访问页面滚动至视口时自动按需激活：

| 编号 | 实验室名称 | 核心物理 / 运筹模型 | 输入控制参数 | 输出 SVG 曲线与交互拓扑 | 一键直达页面 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **LAB-00** | **RTD 核心引擎沙盘**<br>`RtdCoreLab` | `P0 硬过滤 → P3 归一化多因子加权打分` + 国内外 L0–L5 求解器谱系对比 | 3 项 **P0 硬拦截异常开关**（腔体未 Qual / 光罩在 PM / 耗材 RUL 不足）+ 四维权重滑块 | 带 25/50/75 刻度的堆叠得分横条 + **P0 硬约束否决池回执** + 国内外平台对比表 | [求解器与算法选型](../method/solver-playbook.md) · [横向方法论](../method/index.md) |
| **LAB-01** | **Litho 光刻实验室**<br>`LithoLab` | 双工件台第一性节拍方程、CAR 光酸扩散秒级 PED 模型、10 批双资源微模拟 | 联机 6 步节点、双资源策略、**EUV 剂量滑块（15–60 mJ/cm²）**、**联机 PED 秒级滑块（0–180s）** | **EUV 剂量→WPH 衰减双曲线 SVG** + **六代光刻机 WPH vs 单机造价($M) 双轴 SVG** | [Litho 派工档案](../litho/index.md) · [Litho 工艺物理](../basics/litho.md) |
| **LAB-02** | **Etch 刻蚀实验室**<br>`EtchLab` | $\lceil 25/m_{\text{avail}} \rceil$ 整批向上取整轮次模型（`SEASONING` 养腔期产品产能严格 `= 0 WPH`） | SVG 腔室点击轮换（`RUN/DRIFT/CLEAN/SEASONING/DOWN`）、**Lot Cascading 批间重叠开关**、关键层开关 | **300mm Cluster Tool 真实拓扑 SVG（EFEM→LL→VTM→PM1~4）** + **腔数降级曲线** + 同平台导体卤素矩阵 | [Etch 派工档案](../etch/index.md) · [Etch 工艺物理](../basics/etch.md) |
| **LAB-03** | **Diffusion 扩散实验室**<br>`DiffusionLab` | 前炉运行自然聚批 + SRB 最小开炉门槛博弈、石英管非对称升降温热惯性 | `MBS (1–6 批)`、来料速率、`MWT (1–10h)`、4 类热工艺配方、24 格舟槽点击 | **MBS 1→6 满批率 vs 等炉时长双轴 SVG** + 无重叠热曲线 + 温区阶梯对比条 + **24 格石英舟映射盘** | [Diffusion 派工档案](../diffusion/index.md) · [Diffusion 工艺物理](../basics/diffusion.md) |
| **LAB-04** | **Implant 注入实验室**<br>`ImplantLab` | 300mm 过扫面积 $A=1166.32\text{ cm}^2$ 电荷积分方程 $t_{\text{beam}} = \frac{D \cdot A \cdot e}{I_{\text{eff}}}$ | 剂量 $\log_{10}(10^{11}\text{–}10^{16})$、束流、传片基线、**Quad(4×)/Octa(8×) 扭角**、**厚胶放气降流开关** | **2/5/15 mA 三束流 WPH vs log 剂量衰减 SVG**（标出机械平顶区与束流陡降区）+ **5 档色阶换源/换能阶热力图** | [Implant 派工档案](../implant/index.md) · [Implant 工艺物理](../basics/implant.md) |
| **LAB-05** | **Thin Film 薄膜实验室**<br>`TfLab` | 集群拓扑串并联存活树 + `Dedication` 清腔损耗 vs $G/G/m$ 池化瓦解倒 U 型排队权衡 | 4 类硬件拓扑切换 + **SVG 腔室点击点杀**、`Dedication (0–100%)` 滑块、Hot 抢占模式 | **Endura / Producer / VECTOR / XP8 四大拓扑点杀 SVG** + **Dedication 倒 U 型有效 OEE 曲线** | [TF 派工档案](../tf/index.md) · [TF 工艺物理](../basics/tf.md) |
| **LAB-06** | **CMP 研磨实验室**<br>`CmpLab` | 聚氨酯 Pad 三阶段寿命动力学（Break-in 爬坡 → 稳态微衰 → 釉化陡降）与 R2R 线程重置 | Pad 累计片数（0–500 片）、**换垫 Partial Reset 开关**、**3 盘串联 vs 4 盘双模块并行**切换 | **Pad 三阶段 MRR vs R2R 补时剪刀差 SVG 曲线** + 过抛风险诊断 + 多盘剩余寿命木桶校验盘 | [CMP 派工档案](../cmp/index.md) · [CMP 工艺物理](../basics/cmp.md) |
| **LAB-07** | **Clean 湿法清洗实验室**<br>`CleanLab` | 165 °C 热磷酸溶解硅双边平衡（60–100 ppm vs >120 ppm 背镀）与 HF-last 自然氧化对数生长 | 槽累计片数、**Bleed-and-Feed 开关**、预润槽开关、**Opportunity 趁波谷换槽开关**、出槽等待时长 | **热磷酸溶解硅浓度演化双曲线 SVG（含安全色带与 120 ppm 红线）** + Q-Time 走廊入口门控读数 | [Clean 派工档案](../clean/index.md) · [Clean 工艺物理](../basics/clean.md) |
| **LAB-08** | **Metrology 量测实验室**<br>`MetrologyLab` | **Kingman $G/G/3$ 多机排队近似** vs **W@R（在制风险暴露片数）** 反馈滞后耦合模型 | 动态采样率（`2%–50%`）、4 类量测 Recipe 时长复杂度（`1×` 椭偏至 `11×` 明场缺陷） | **抽样率 → W@R 风险片（柱）vs 排队滞后 $W_q$（折线）双轴博弈 SVG**（自动标出最优平衡点） | [Metrology 派工档案](../metrology/index.md) · [Metrology 工艺物理](../basics/metrology.md) |
| **LAB-09** | **Sorter 分选载具实验室**<br>`SorterLab` | 多载具装卸开销方程 $T_{\text{job}}$、Coffman 环形端口等待死锁与原子端口预留 | **6 大核心作业模式切换**、**原子端口预留（Atomic Port Reservation）开关**、`Cu / Non-Cu` 分区切换 | **6 模式吞吐条形对比** + **4-Load-Port 死锁 vs 原子预留状态机 SVG** + 载具池防混互锁校验 | [Sorter 派工档案](../sorter/index.md) · [Sorter 工艺物理](../basics/sorter.md) |

---

## 3 核心物理纠偏与工程设计准则

为避免简化教学沙盘误导一线 CIM / IE 工程实践，v3.0 实验室严格贯彻以下五条物理与运筹铁律：

1. **P0 硬约束绝不与 P3 权重折中**：在 `LAB-00`、`LAB-02`、`LAB-04` 与 `LAB-06` 中，凡触碰腔室未认证、唯一光罩在检视 PM、质荷比重叠污染（如 $\text{BF}_2^+/\text{Mo}^{++}$）或耗材剩余寿命不足整批 25 片的批次，一律在 P0 阶段直接剪枝剔除，禁止通过调高交期权重强行放行。
2. **联机光刻 PED 以「秒」计而非「十分钟」计**：化学放大光刻胶（CAR）曝光至后烘（PEB）驻留窗在 `LAB-01` 中严格按 **0–180 秒**建模（$\le 60\text{ s}$ 黄金安全窗，$>120\text{ s}$ 触发 T-topping 畸变拦截）。
3. **养腔假片（Seasoning）不产生良片 WPH**：在 `LAB-02` 刻蚀多腔降级中，处于 `SEASONING` 状态的腔室虽然射频点火运行，但消耗的是硅假片，对**产品晶圆的有效产能贡献严格为 `0 WPH`**，且未开启批间重叠（Lot Cascading）时必须计入 $\lceil 25/m_{\text{avail}} \rceil$ 尾轮空置气泡损耗。
4. **专机绑定（Dedication）与动态抽样（Sampling）均存在排队论拐点**：`LAB-05` 与 `LAB-08` 基于 Kingman $G/G/m$ 排队近似如实刻画了高绑定率撕裂池化效应、高抽样率引爆反馈延迟的非单调“曲棍球棒”拐点。
5. **跨区资源预留必须具备原子性**：`LAB-09` 通过 4-Load-Port 状态机直观演示了多盒拆合批任务在无原子端口预留（Atomic Port Reservation）下如何诱发轨道级环形死锁。

---

相关：[通用规则 P0–P4 仲裁序列](../common/index.md) · [参考来源与证据等级规范](../legend/sources.md) · [指标口径与冲突链验收](../method/metrics.md)
