---
title: 关于《RTD 派工图志》
description: 《RTD 派工图志》v3.0 工业级参考标准定位、六大顶层知识域架构、四级证据规范边界与开源维护约定。
doc_type: "reference"
maturity: "stable"
version: "3.0"
evidence_tier: "mixed"
calibration_required: false
wafer_scope: "200mm/300mm"
semi_standards: []
---

# 关于《RTD 派工图志》

<div class="keyline" markdown>

**这是一份面向 12 寸（300mm，兼容 200mm）晶圆厂 CIM / IE / 运筹优化工程师的实时派工（RTD / RTS / APS）开源工业级工程图志（v3.0）。** 它不追求堆砌空泛概念，而是用全站100%统一的枚举契约、仲裁序列与四级证据规范，把洁净室派工现场画透：**晶圆与辅助资源怎么流、哪里会堵、RTD 与求解器能做什么、上线后怎么回放验收。**

</div>

## v3.0 六大顶层知识域架构

为彻底消除“工艺机理、厂商功能表、运筹模型与数据字段两张皮”的行业通病，v3.0 将全站收敛为严格咬合的**六大顶层域**：

| 顶层域 | 核心目录 | 解决什么工程问题 | 规模与基准锚点 |
| :--- | :--- | :--- | :--- |
| **① 体系基础与通用底座** | `foundations/` · `basics/` · `common/` | 底层协议怎么通、晶圆上发生了什么物理变化、九区共用的基础仲裁漏斗是什么 | [SEMI 300mm 标准栈](foundations/semi-standards.md) + [9 区七段式工艺基础](basics/index.md) + [10 阶段参考模型 / 57 项通用功能](common/index.md) |
| **② 九大工艺区派工档案** | `zones/` + 9 个工艺区目录 | Litho / Etch / Diffusion / Implant / TF / CMP / Clean / Metrology / Sorter 各自多管什么特殊约束 | [动态瓶颈与运行曲线](zones/bottleneck.md) + **44 组 140 项**区域专有功能与深度子页 |
| **③ 跨区耦合闭环专题** | `topics/` | 单个区排得很好、串起来却爆窗或死锁的跨区耦合链怎么打通 | [Q-time 走廊](topics/qtime-corridor.md)、[辅助资源与污染](topics/support-resource.md)、[重入流](topics/reentrant-flow.md)、[AMHS/MCS 联动](topics/amhs-mcs-coupling.md)、[例外与 Hold](topics/exception-and-hold.md)、[APC/R2R 与采样](topics/apc-r2r-sampling.md) |
| **④ 引擎、运筹与工程方法论** | `method/` | 四类约束怎么建模、L0–L5 求解器怎么选、千台机高并发架构怎么防抖容灾、人机博弈与指标冲突怎么管 | [四类约束模型](method/constraints.md)、[规则治理](method/rule-library.md)、[CP-SAT vs MILP & Hybrid AI-OR](method/solver-playbook.md)、[分布式架构](method/system-architecture.md)、[SMT2020 开源复现](method/simulation-replay-deep/04-SMT2020与开源复现.md)、[指标与冲突治理](method/metrics.md) |
| **⑤ 脱敏 Schema 与回放样例库** | `examples/` | 数据模型落地成 JSON / 日志长什么样，包含 `DISPATCH` 与 `HOLD_IDLE`（故意空等）的完整复盘参照 | 与 [数据模型](method/data-model.md) 100% 枚举闭环的 [5 套脱敏工程样例](examples/index.md) |
| **⑥ 术语词典与证据文献总库** | `legend/` | 跨部门黑话怎么对齐语义、文中每一个量化数字出自哪级证据、工程师 0→18 个月如何进阶 | 分领域 [权威术语表](legend/glossary.md) + [A/B/C/D 四级证据规范与国际学者图谱](legend/sources.md) |

## 全站唯一权威契约（v3.0 锁死）

1. **P0–P4 唯一仲裁序列**：`P0 硬资格与安全过滤` → `P1 不可逆工艺风险抢救(Q-time红区)` → `P2 瓶颈防饥饿与配额急单` → `P3 多目标交换比打分(含 HOLD_IDLE 比较)` → `P4 确定性平局决胜`（Lot 紧急度独立使用 `super_hot / hot / normal / low`，绝不混用 P1–P4）。
2. **L0–L5 唯一技术谱系**：`L0 人工看板` → `L1 单站静态规则` → `L2 分层规则引擎+APF复合打分+防抖` → `L3 前瞻启发式+跨站预搬/预约` → `L4 滚动时域数学规划(CP-SAT/MILP/SBH)` → `L5 实时数字孪生+P0安全掩码混合AI`。
3. **唯一状态与动作枚举**：Q-time 状态统一为 `normal | warning | critical | breached | paused`；RTS 覆盖原因统一使用 `RESOURCE_NOT_READY`；核心派工动作统一覆盖 `DISPATCH | FORM_BATCH | PRE_POSITION | HOLD_IDLE | RESERVE_DOWNSTREAM | BLOCK_FOR_R2R`。
4. **A/B/C/D 四级证据徽章**：全站所有核心量化数据均显式标注 `<span class="ev ev--a">A 文献/SEMI</span>`、`<span class="ev ev--b">B 原厂规格</span>`、`<span class="ev ev--c">C 案例/估算</span>` 或 `<span class="ev ev--d">D 厂内标定</span>`（详见 [参考来源与证据规范](legend/sources.md)）。

## 内容边界与合规红线

**包含**：
- 国际权威期刊/顶会论文（*IEEE TSM*、*WSC*、*ASMC*、*JoS*、*IJPR* 等）、SEMI 国际标准、经典教材（*Factory Physics*、Springer 半导体 PPC 专著）与开源基准（SMT2020 / PySCFabSim）中的公开模型与实证结论；
- 行业公认的四类资源建模、动态瓶颈识别、投料控制、跨区组批、防抖容灾与指标归因方法；
- 完全虚构、脱敏的可复用字段 Schema、规则命中快照与历史回放对比模板。

**绝不包含**：
- 任何具体晶圆厂的未公开产线数据、真实产能、良率、配方参数或客户信息；
- 商业软件供应商的非公开报价、合同条款、RFP 或未公开 POC 细节；
- 任何可反推出特定企业经营状态、保密工艺能力或采购策略的敏感信息。

文中引用的公开文献或厂商案例改善数字仅作**工程量级参考**，绝不可直接作为具体产线项目的收益承诺值；正式立项与验收必须以本厂历史可比负载基线、产品组合（Mix）与受控验证窗口为准。

## 维护方式与免责声明

站点采用 **Astro + React + Tailwind CSS + KaTeX + Pagefind** 纯静态架构构建，知识正文全部在 `docs/` 下维护。修改文档后执行 `npm run build`，确保 Astro 内容集合 Schema 校验、静态路由渲染与全文索引构建零报错后再提交。

本项目系公开学术/行业知识的系统化工程整理与架构方法论研究，不构成任何商业软件选型、资本投资、采购或生产放行建议。实际产线变更请严格遵循贵司内部工程变更（ECN）、离线回放、Shadow Mode 与质量审批流程。
