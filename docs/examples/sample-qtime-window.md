---
title: Q-time 窗口样例
---

# Q-time 窗口样例

## 单窗口字段

| 字段 | 示例 | 说明 |
|---|---|---|
| window_id | QT_CLEAN_TO_ETCH_M1 | 窗口 ID |
| lot_id | L20261104-001 | Lot ID |
| start_event | CLEAN_TRACK_OUT | 起点事件 |
| end_event | ETCH_TRACK_IN | 终点事件 |
| start_time | 2026-11-04 10:20 | 起点时间 |
| max_duration_min | 240 | 最大允许时长 |
| yellow_threshold_min | 120 | 剩余 120 分钟进入 `warning` 区 |
| red_threshold_min | 30 | 剩余 30 分钟进入 `critical` 区 |
| consumed_min | 155 | 已消耗 |
| remaining_min | 85 | 剩余 |
| state | `warning` | 全站唯一五态枚举：`normal / warning / critical / breached / paused` |

## 走廊窗口

一个 Lot 经常不止一个窗口。RTD 应看走廊而不是单点。

| sequence | window | current_state | downstream_dependency |
|---:|---|---|---|
| 1 | CLEAN → ETCH | `warning` | ETCH chamber matching |
| 2 | ETCH → STRIP | `normal` | STRIP tool availability |
| 3 | STRIP → METROLOGY | `normal` | metrology queue |

## JSON 表达

```json
{
  "lot_id": "L20261104-001",
  "qtime_corridor": [
    {
      "window_id": "QT_CLEAN_TO_ETCH_M1",
      "start_event": "CLEAN_TRACK_OUT",
      "end_event": "ETCH_TRACK_IN",
      "start_time": "2026-11-04T10:20:00+08:00",
      "max_duration_min": 240,
      "remaining_min": 85,
      "state": "warning",
      "risk_driver": ["ETCH_CHAMBER_MATCHING", "AMHS_ETA"]
    },
    {
      "window_id": "QT_ETCH_TO_STRIP_M1",
      "projected_start_time": "2026-11-04T12:05:00+08:00",
      "max_duration_min": 90,
      "projected_remaining_min": 68,
      "state": "normal",
      "risk_driver": ["STRIP_PORT_CAPACITY"]
    },
    {
      "window_id": "QT_ADMIN_QUEUE_SAMPLE",
      "max_duration_min": 360,
      "remaining_min": 0,
      "state": "breached",
      "disposition": "concession_pending_mrb",
      "clock_policy_note": "管理窗或合规 N2 Purge 暂存期间方可置为 paused；物理硬窗不可暂停"
    }
  ]
}
```

## 派工使用方式

| 情况 | 策略 |
|---|---|
| 当前窗口 `warning`，但下游可预约 | 提前派工并触发 `RESERVE_DOWNSTREAM` |
| 当前窗口 `normal`，但下一窗口预计 `critical` | 不应盲目 track-in，先解决下游或 `HOLD_IDLE` |
| 多个 Lot 同时 `warning` | 按剩余时间、可执行性、下游接续排序 |
| `critical` 但资源未到 | 触发 exception / `RESOURCE_NOT_READY`，不要生成不可执行推荐 |
| `breached`（已超窗） | P0 拦截正常流转，转入 MRB Disposition（放行/特采/返工/报废） |
| `paused`（合规暂停） | 仅限管理窗或受控惰性环境，校验环境与起止事件日志 |

Q-time 不是一个倒计时字段，而是一条跨工序走廊。
