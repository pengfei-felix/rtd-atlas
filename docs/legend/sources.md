---
title: 参考来源
---

# 参考来源

<div class="keyline" markdown>

**本页记录可公开引用的来源类型。** 这个项目不放内部产线数据、报价、未公开 POC 细节；涉及公开案例和改善幅度时，只采用公开资料或明确标注为经验判断。

</div>

## 来源类型

| 类型 | 可用范围 | 注意 |
|---|---|---|
| 公开论文 / 会议论文 | 调度模型、算法、案例量级 | 不直接当作本厂收益承诺 |
| 公开专利 | 约束建模、资源管理思路 | 专利方案不等于产品能力 |
| 公开产业材料 | 产品边界、公开案例、术语 | 避免照搬宣传语 |
| 教材 / 专著 | TOC、瓶颈、投料、组批、智能调度 | 注意年代与工程实践差异 |
| 个人工程分析 | 约束拆解、方法论抽象 | 必须避免内部敏感信息 |

## 本项目常用公开知识锚点

| 主题 | 来源方向 |
|---|---|
| 瓶颈识别、TOC、DBR | 半导体制造系统智能调度、Factory Physics |
| 重入流、Q-time、JSP/FJSP | 半导体调度论文与综述 |
| Litho Reticle / Pod 管理 | 公开专利、公开案例、学术建模案例 |
| 批加工 / 炉管组批 | 批处理设备调度研究、SRB 类规则 |
| 指标冲突 | Little's Law、Factory Physics、生产系统理论 |
| 工程能力判断 | 公开白皮书、公开案例、会议材料、专利 |

## 四级证据等级规范（v3.0 全站徽章口径）

为避免将“经验起点值”或“特定厂做法”误读为普遍定律，全站结论统一使用四级彩色徽章标注：

| 徽章 | 等级 | 含义 | 使用边界 |
|---|---|---|---|
| <span class="ev ev--a">A 文献/SEMI</span> | **A 级** | 同行评议学术论文（IEEE TSM / WSC / IJPR）、经典专著（*Factory Physics*）、SEMI 国际标准（E10/E40/E79/E82/E84/E87/E88/E90/E94/E116/E120–E134/E187） | 保留原文背景与口径；实验收益仅作量级参考 |
| <span class="ev ev--b">B 原厂规格</span> | **B 级** | 商业 RTD/APS 公开白皮书、产品手册与专利中抽象出的工程能力（如 AMAT APF / IBM SiView / INFICON FPS / Flexciton / Siemens Opcenter） | 反映典型行业实现，不代表唯一标准或采购推荐 |
| <span class="ev ev--c">C 案例/估算</span> | **C 级** | 公开工业案例披露、行业会议估算、跨厂共性规律总结（如人工遵从度 45%–85%、DPML 0.8–1.5 天/层） | 需结合本厂工艺节点（8"/12"）、产品 mix 审视适用范围 |
| <span class="ev ev--d">D 厂内标定</span> | **D 级** | 冷启动经验起点值（如冻结窗 10–20 min、改派门槛 1.2–1.5×、公共缓冲 10%–15%、预留命中率 70%、干预率 >15% 警戒） | **仅作冷启动参考**，上线前必须用本厂历史基线重新标定 |

## 国际核心学者与顶会/期刊图谱

| 方向 | 代表学者 / 基准团队 | 核心阵地 |
|---|---|---|
| **Factory Physics 与波动控制** | Wallace J. Hopp, Mark L. Spearman | *Factory Physics*（经典教材） |
| **半导体建模、仿真与基准（SMT2020）** | Lars Mönch, John W. Fowler, Scott Mason, Denny Kopp | Winter Simulation Conference (WSC), *IEEE Transactions on Semiconductor Manufacturing* (IEEE TSM), *Simulation-Based Optimization of Semiconductor Manufacturing Systems* |
| **光刻双资源、Timelink 与批处理调度** | Stéphane Dauzère-Pérès, Claude Yugma, Jakey Blue, Reha Uzsoy | *IEEE TSM*, *International Journal of Production Research* (IJPR), *Computers & Operations Research* |
| **强化学习与图网络动态派工** | Pierre Tassel, Martin Gebser, Konstantin Schekotihin (PySCFabSim) | NeurIPS/ICAPS Workshops, WSC, *Journal of Intelligent Manufacturing* |

## 0 → 6 → 18 个月进阶学习路线图

| 阶段 | 时间 | 核心目标与必读锚点 | 交付验收物 |
|---|---|---|---|
| **起步期** | **0 → 2 个月** | 通读 *Factory Physics* 前 6 章、SEMI E10/E79/E87/E94、本图志 `common` + `method/constraints` + `data-model` | 能画清本厂一条核心产线的 P0–P4 漏斗与四类资源表 |
| **工程期** | **2 → 6 个月** | 吃透 Q-time 走廊、辅助资源流转、稳定性治理（冻结窗/迟滞/Override），跑通 SMT2020 + PySCFabSim 基线 | 完成一个瓶颈区的历史回放与 Why-Not 决策日志对齐 |
| **深水期** | **6 → 18 个月** | 掌握 CP-SAT / MILP 双资源与炉管批处理建模、Giga-Fab 高并发分片锁与背压容灾、P0 安全掩码 Hybrid AI-OR | 主导局部 L3/L4 灰度接管，推动同等负载下运行曲线左移 |

## 引用口径

公开案例里的改善数字，如“利用率 +1%~2%”“吞吐 +2%~9.4%”“Reticle Move -5%”“Q-time -4%”，只能作为量级参考。

不能写成：

> 上线 RTD 后必然提升吞吐 5%。

建议写成：

> 公开案例显示同类问题有几个百分点量级的改善空间；正式项目应以本厂历史基线、产品 mix、设备状态和验证窗口为准。

## 禁止进入仓库的内容

- 具体公司的产能、良率、客户信息；
- 报价、合同、未公开 RFP / POC 细节；
- 内部会议纪要中的敏感决策；
- 能反推出工艺能力、经营状态或采购策略的数据；
- 未脱敏的截图、表格和系统日志。

---

相关：[关于](../about.md) · [指标体系](../method/metrics.md)
