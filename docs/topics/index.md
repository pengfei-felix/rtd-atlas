---
title: 专题总览
---

# 跨幅专题

<div class="keyline" markdown>

**跨幅专题是不属于任何单个区域的图。** 就像地图集里的水系图和交通图——它们穿越行政边界，画的是"东西怎么流动"，而不是"某个地方长什么样"。

</div>

区域分幅回答"这个区有什么约束"，跨幅专题回答"东西如何在区与区之间流动、卡在哪里"。**后者通常是 RTD 项目真正能拿到收益的地方**，因为它对应的是全厂级的失衡，而不是单区的效率。

## 六张核心跨幅专题图

<div class="grid cards" markdown>

-   :material-timer-sand-complete:{ .lg .middle } __Q-time 走廊（含原 G2）__

    ---

    一个 Lot 从投料到出厂要穿过几十个时间窗。**单段都合规，串起来超时**——涵盖走廊对象、预算切分、状态机与防传染控制。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 展开](qtime-corridor.md)

-   :material-swap-horizontal:{ .lg .middle } __辅助资源流转（含原 G3）__

    ---

    Reticle、Pod、Pad、Boat 各有各的共享方式。**独占 / 成组 / 退化 / 消耗**，涵盖跨区资源池、污染隔离矩阵与载具池分配。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 展开](support-resource.md)

-   :material-sync:{ .lg .middle } __重入流路径__

    ---

    同一片晶圆要返回光刻区 18–40 次。**队列构成每十几分钟换一副面孔**，只盯当前队列的派工规则必然失真。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 展开](reentrant-flow.md)

-   :material-transit-connection-horizontal:{ .lg .middle } __AMHS/MCS 联动__

    ---

    Lot 可派不等于 FOUP 能到。RTD 必须把 ETA、port、stocker、Reticle pod 与设备空闲一起看。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 展开](amhs-mcs-coupling.md)

-   :material-shield-alert-outline:{ .lg .middle } __例外、Hold 与处置闭环__

    ---

    四类 Hold 的权限边界、Hold 期间 Q-time 计时策略、超窗 Disposition 与返工/工程/控片混排治理。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 展开](exception-and-hold.md)

-   :material-tune-variant:{ .lg .middle } __APC/R2R、采样与派工边界__

    ---

    R2R Block 触发与解除、量测反馈延迟、动态采样与量测机“产能消费者 + 数据生产者”双身份派工。

    <span class="badge badge--done">v3.0</span>

    [:octicons-arrow-right-24: 展开](apc-r2r-sampling.md)

</div>

> 原「指标冲突链」专题已无损合并入 [指标体系与帕累托冲突](../method/metrics.md)，避免双页漂移。

## 为什么专题与区域分幅缺一不可

区域分幅回答"这个区有什么约束"，跨幅专题回答"东西如何在区与区之间流动、卡在哪里"。

| | 区域分幅 | 跨幅专题 |
|---|---|---|
| 回答的问题 | 这个区有哪些约束 | 约束之间怎么互相引爆 |
| 复用方式 | 换区重填 | 一次画完，全库受益 |
| 对决策的价值 | 中（局部） | 高（全局） |
| 当前版本 | 九大工艺区已全部升级完成 | 六张核心跨幅专题已合并去重 |

## 专题的写法

跨幅专题和区域分幅的体例不同，不要套五段模板：

1. **先画流动**。什么东西在流动？从哪到哪？经过哪些节点？
2. **再标卡点**。哪几个节点最容易堵？堵了会传导到哪里？
3. **最后给策略**。派工层能做什么，不能做什么，需要谁配合。

**不要写成"某某区的问题汇总"。** 那又变回区域分幅了，失去跨幅的意义。
