---
title: 例外、Hold 与处置闭环
---

# 例外、Hold 与处置闭环

<div class="keyline" markdown>

**RTD 现场每天消耗精力最多的，不是稳态排序，而是例外状态。** Hold 不清、释放无授权、Hold 期间 Q-time 口径不明、返工回原机台失控——只要这几件事没闭环，排序算法再精巧，现场依然靠微信和口头喊。

</div>

## 1. 四类 Hold 的语义差异

不同来源的 Hold 对派工的影响完全不同，绝不能只用一个布尔值 `hold_state = true/false` 糊弄过去：

| Hold 类型 | 典型触发源 | 作用范围（`hold_scope`） | 典型释放权限（`release_authority`） | 对 RTD 的影响 |
|---|---|---|---|---|
| **工程 Hold（Eng Hold）** | 工艺/整合工程师、RunCard 节点 | 单 Lot 或特定 Wafer | 发起工程师或指定 PE/PIE | P0 硬过滤；需明确是否允许继续占载具或移入 Stocker |
| **质量 Hold（Q-Hold / MRB）** | SPC/FDC/YMS 判异、Q-time 超窗 | Lot / 同批家族 / 同机台产出 | QE / MRB 评审链 | 必须走 Disposition（放行/特采/返工/报废），严禁操作员直接解 Hold |
| **Line Hold / Future Hold** | 工艺变更、良率异常追溯 | 特定 Product / Route / Step 未来所有经过批次 | 工艺模块负责人 + 质量审批 | 到达目标 Step 前提前拦截，避免已上机才触发报警 |
| **PM / 设备关联 Hold** | 机台异常、复机 Monitor 未通过 | 关联机台/腔体及其在制品 | EQE / PE 联签 | 同步阻塞设备侧派工，优先释放复机 Monitor 批 |

## 2. Hold 期间 Q-time 怎么算

这是现场最容易扯皮的边界问题，必须在规则库中按**工艺约束级别**显式配置 `qtime_clock_effect`，而不能一刀切：

| 策略 | 适用场景 | 工程处理 |
|---|---|---|
| **`continue`（继续计时）** | 物理/化学不可逆暴露（如清洗后自然氧化、曝光后酸扩散 PED、铜表面氧化） | Hold 不改变晶圆暴露事实，计时照走；超窗自动转 `breached` 走 Disposition |
| **`pause`（暂停计时）** | 仅属管理节拍窗（Admin Window），或在可控惰性环境（如充氮柜 N2 Purge）内合规暂存 | 须记录暂停起止事件与存储环境校验，避免滥用暂停掩盖违规 |
| **`freeze_pending_mrb`（冻结待判）** | 已超窗或已判异进入 MRB 评审 | 停止继续触发“濒危抢救”提权，转入人工/工程处置队列 |

## 3. 超窗与异常后的 Disposition 闭环

硬窗超窗或质量异常后，RTD 不负责做工艺裁决，但必须承接 MES/MRB 下达的四种 `disposition` 分支：

| Disposition | 含义 | RTD 后续动作 |
|---|---|---|
| **Release（原路径放行）** | 经评估无质量风险 | 解除 P0 过滤，恢复原路线；若曾占 Q-time 走廊需重新校验余量 |
| **Concession / Waiver（特采放行）** | 存在可控偏差，经授权降级/特采继续流片 | 记录授权人与审批单号；部分特采需绑定附加量测节点 |
| **Rework（返工）** | 切入 `rework_route`（如去胶重做光刻、补膜、补磨） | 切换 `lot_type = rework`；读取返工回原机台/原腔体 Dedication；按剩余工序价值与交期独立算权 |
| **Scrap（报废）** | 不可恢复 | 标记 `scrap_flag = true`，释放所占 FOUP、Stocker 槽位与下游预约资源 |

## 4. 返工批、工程批与生产批混排治理

生产线上同时流动着生产批、返工批、工程批、Monitor、Dummy、Season、Pilot 与 Send-ahead，混排时必须遵守四条边界：

1. **返工回原机台 Dedication**：Litho/Etch/CMP 等关键层返工常要求回原机台或原腔体以收敛偏差。RTD 需在 Reticle/腔体预分配时为即将回流的返工批预留窗口，避免原机台刚切走配方又要重换。
2. **Pilot / Send-ahead 联锁**：首片验证批未出量测结果前，同族后续批次处于 P0 阻断（Waiting for Pilot）；但首片本身进入量测站时应获 P2 级高优，缩短整批等待时间。
3. **Monitor / Qualification 绑定机台价值**：复机控片本身不直接产出商品 Wafer，但若它卡住的是当前瓶颈机台，其调度优先级应继承被阻塞机台的瓶颈权重。
4. **工程批与 Dummy/Fill 隔离**：工程批须设班次配额，防止挤占瓶颈；Dummy/Fill 严禁占用稀缺辅助资源（如关键 Reticle）。

## 5. 核心字段与验收指标

- **关键字段**（详见 [数据模型](../method/data-model.md)）：`lot_type`、`hold_code`、`hold_scope`、`hold_owner`、`release_authority`、`qtime_clock_effect`、`disposition`、`rework_route`、`scrap_flag`。
- **验收指标**：
  - `Hold CT Share`：Hold 耗时占总 CT 比例（按 Hold 类型拆分）；
  - `Avg Hold Release Time`：发起到授权释放的平均耗时；
  - `Rework Return-to-Original Hit Rate`：返工回原机台/原腔体命中率；
  - `Unauthorized Release Count`：无授权放行次数（红线为 0）。

---

相关：[G1 优先级与排序](../common/01-priority.md) · [G2 时间窗走廊](../common/02-qtime-corridor.md) · [数据模型](../method/data-model.md)
