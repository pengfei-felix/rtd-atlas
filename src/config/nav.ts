/**
 * 站点导航（由原 mkdocs.yml 的 nav 迁移而来）。
 * - slug 对应 docs/ 下的文件路径（去掉 .md；index.md 取目录名，根 index 为空串）。
 * - 有 items 的节点为分组；分组带 slug 时，分组标题本身也可点击（等价 navigation.indexes）。
 * 新增页面：先在 docs/ 建文件，再在这里加一行。
 */
export interface NavItem {
  label: string;
  slug?: string;
  items?: NavItem[];
}

export const nav: NavItem[] = [
  {
    label: "首页",
    slug: ""
  },
  {
    label: "区域分幅",
    items: [
      {
        label: "区域总览",
        slug: "zones"
      },
      {
        label: "瓶颈判定",
        slug: "zones/bottleneck"
      },
      {
        label: "Litho 光刻",
        slug: "litho",
        items: [
          {
            label: "核心结论速览",
            slug: "litho/00-结论速览"
          },
          {
            label: "八重约束结构",
            slug: "litho/01-八重约束"
          },
          {
            label: "九类派工问题",
            slug: "litho/02-九类问题"
          },
          {
            label: "技术谱系 L0–L5",
            slug: "litho/03-技术谱系"
          },
          {
            label: "指标体系",
            slug: "litho/05-指标体系"
          },
          {
            label: "落地路线图",
            slug: "litho/06-落地路线图"
          },
          {
            label: "避坑清单",
            slug: "litho/08-避坑清单"
          },
          {
            label: "附录",
            slug: "litho/09-附录"
          }
        ]
      },
      {
        label: "Etch 刻蚀",
        slug: "etch",
        items: [
          {
            label: "Chamber 级建模",
            slug: "etch/01-chamber级建模"
          },
          {
            label: "PM/Clean/Seasoning",
            slug: "etch/02-PM-clean-seasoning"
          },
          {
            label: "Recipe Family 与污染序列",
            slug: "etch/03-recipe-family与污染序列"
          },
          {
            label: "Rework 与 Q-time 后窗",
            slug: "etch/04-rework与Qtime后窗"
          },
          {
            label: "避坑清单",
            slug: "etch/05-避坑清单"
          }
        ]
      },
      {
        label: "Diffusion 扩散",
        slug: "diffusion",
        items: [
          {
            label: "组炉与 SRB",
            slug: "diffusion/01-组炉与SRB"
          },
          {
            label: "Q-time 与温区 Campaign",
            slug: "diffusion/02-Qtime与温区"
          },
          {
            label: "Boat 与出炉波峰",
            slug: "diffusion/03-Boat与出炉波峰"
          },
          {
            label: "避坑清单",
            slug: "diffusion/04-避坑清单"
          }
        ]
      },
      {
        label: "Implant 离子注入",
        slug: "implant",
        items: [
          {
            label: "七重约束与数据模型",
            slug: "implant/01-约束体系与数据模型"
          },
          {
            label: "换型优化与派工算法",
            slug: "implant/02-换型优化与派工算法"
          },
          {
            label: "异构机群与污染隔离",
            slug: "implant/03-异构机群与污染隔离"
          },
          {
            label: "异常工况与耗材闭环",
            slug: "implant/04-异常工况与耗材闭环"
          },
          {
            label: "前后窗口、KPI 与落地",
            slug: "implant/05-前后窗口与落地路线"
          },
          {
            label: "权威参考与文献索引",
            slug: "implant/06-权威参考与文献索引"
          }
        ]
      },
      {
        label: "TF 薄膜",
        slug: "tf",
        items: [
          {
            label: "Dedication 与靶材寿命",
            slug: "tf/01-dedication与靶材"
          },
          {
            label: "膜厚反馈与返工回路",
            slug: "tf/02-膜厚反馈与返工"
          }
        ]
      },
      {
        label: "CMP 研磨",
        slug: "cmp",
        items: [
          {
            label: "Pad 与 R2R",
            slug: "cmp/01-pad与R2R"
          },
          {
            label: "Post-CMP 与污染隔离",
            slug: "cmp/02-postCMP与污染隔离"
          }
        ]
      },
      {
        label: "Clean / Wet 清洗",
        slug: "clean",
        items: [
          {
            label: "Bath 寿命与批式合流",
            slug: "clean/01-bath寿命与合流"
          },
          {
            label: "Q-time 走廊的起点",
            slug: "clean/02-走廊起点"
          }
        ]
      },
      {
        label: "Metrology 量测",
        slug: "metrology",
        items: [
          {
            label: "采样规则与产能陷阱",
            slug: "metrology/01-采样与产能陷阱"
          }
        ]
      },
      {
        label: "Sorter / Stocker",
        slug: "sorter",
        items: [
          {
            label: "载具池与污染分区",
            slug: "sorter/01-载具池与污染分区"
          }
        ]
      }
    ]
  },
  {
    label: "工艺基础",
    slug: "basics",
    items: [
      {
        label: "工艺基础总览",
        slug: "basics"
      },
      {
        label: "Litho 光刻工艺",
        slug: "basics/litho"
      },
      {
        label: "Etch 刻蚀工艺",
        slug: "basics/etch"
      },
      {
        label: "Diffusion 扩散与热处理",
        slug: "basics/diffusion"
      },
      {
        label: "Implant 离子注入工艺",
        slug: "basics/implant"
      },
      {
        label: "Thin Film 薄膜沉积工艺",
        slug: "basics/tf"
      },
      {
        label: "CMP 化学机械抛光工艺",
        slug: "basics/cmp"
      },
      {
        label: "Clean / Wet 湿法清洗",
        slug: "basics/clean"
      },
      {
        label: "Metrology 量测与检测",
        slug: "basics/metrology"
      },
      {
        label: "Sorter 分选与载具流转",
        slug: "basics/sorter"
      }
    ]
  },
  {
    label: "通用规则",
    items: [
      {
        label: "通用层总览",
        slug: "common"
      },
      {
        label: "G1 优先级与排序",
        slug: "common/01-priority"
      },
      {
        label: "G2 时间窗走廊",
        slug: "common/02-qtime-corridor"
      },
      {
        label: "G3 资源与污染",
        slug: "common/03-resource-contamination"
      },
      {
        label: "G4 稳定性治理",
        slug: "common/04-stability"
      }
    ]
  },
  {
    label: "跨幅专题",
    items: [
      {
        label: "专题总览",
        slug: "topics"
      },
      {
        label: "Q-time 走廊",
        slug: "topics/qtime-corridor",
        items: [
          {
            label: "窗口建模",
            slug: "topics/qtime/01-窗口建模"
          },
          {
            label: "入口限流与下游预约",
            slug: "topics/qtime/02-入口限流与下游预约"
          },
          {
            label: "违规归因与回放",
            slug: "topics/qtime/03-违规归因与回放"
          }
        ]
      },
      {
        label: "辅助资源流转",
        slug: "topics/support-resource"
      },
      {
        label: "重入流路径",
        slug: "topics/reentrant-flow"
      },
      {
        label: "指标冲突链",
        slug: "topics/metric-conflict"
      },
      {
        label: "AMHS/MCS 联动",
        slug: "topics/amhs-mcs-coupling",
        items: [
          {
            label: "ETA 与 Pre-position",
            slug: "topics/amhs-mcs/01-ETA与预搬送"
          },
          {
            label: "Port 与 Stocker",
            slug: "topics/amhs-mcs/02-port与stocker"
          },
          {
            label: "搬送优先级冲突",
            slug: "topics/amhs-mcs/03-搬送优先级冲突"
          }
        ]
      },
      {
        label: "例外、Hold 与处置闭环",
        slug: "topics/exception-and-hold"
      },
      {
        label: "APC/R2R、采样与派工边界",
        slug: "topics/apc-r2r-sampling"
      }
    ]
  },
  {
    label: "图例",
    items: [
      {
        label: "约束四类",
        slug: "legend/constraint-types"
      },
      {
        label: "术语表",
        slug: "legend/glossary"
      },
      {
        label: "参考来源",
        slug: "legend/sources"
      }
    ]
  },
  {
    label: "方法论",
    items: [
      {
        label: "方法论总览",
        slug: "method"
      },
      {
        label: "症状诊断手册",
        slug: "method/symptom-playbook"
      },
      {
        label: "约束模型",
        slug: "method/constraints"
      },
      {
        label: "APS 与投料控制",
        slug: "method/release-control",
        items: [
          {
            label: "Little 与 Critical WIP",
            slug: "method/release-control-deep/01-Little与CriticalWIP"
          },
          {
            label: "CONWIP/CONLOAD/LCONWIP",
            slug: "method/release-control-deep/02-CONWIP-CONLOAD-LCONWIP"
          },
          {
            label: "Release 与 RTD 联动",
            slug: "method/release-control-deep/03-release与RTD联动"
          }
        ]
      },
      {
        label: "APS/RTS/RTD 闭环",
        slug: "method/aps-rts-rtd-loop"
      },
      {
        label: "规则库设计",
        slug: "method/rule-library"
      },
      {
        label: "经典派工规则与故意空等",
        slug: "method/dispatch-rules"
      },
      {
        label: "跨区组批方法",
        slug: "method/batching"
      },
      {
        label: "求解器与算法选型",
        slug: "method/solver-playbook"
      },
      {
        label: "仿真与历史回放",
        slug: "method/simulation-replay",
        items: [
          {
            label: "事件流模型",
            slug: "method/simulation-replay-deep/01-事件流模型"
          },
          {
            label: "Shadow Mode",
            slug: "method/simulation-replay-deep/02-shadow-mode"
          },
          {
            label: "规则 A/B 与上线门槛",
            slug: "method/simulation-replay-deep/03-规则AB与上线门槛"
          }
        ]
      },
      {
        label: "系统架构与接口",
        slug: "method/system-architecture"
      },
      {
        label: "RTS 与 RTD 分层",
        slug: "method/rts-rtd"
      },
      {
        label: "指标体系",
        slug: "method/metrics"
      },
      {
        label: "数据模型",
        slug: "method/data-model"
      }
    ]
  },
  {
    label: "样例",
    items: [
      {
        label: "样例总览",
        slug: "examples"
      },
      {
        label: "Lot 状态样例",
        slug: "examples/sample-lot-state"
      },
      {
        label: "派工决策日志样例",
        slug: "examples/sample-dispatch-decision"
      },
      {
        label: "规则命中日志样例",
        slug: "examples/sample-rule-hit-log"
      },
      {
        label: "Q-time 窗口样例",
        slug: "examples/sample-qtime-window"
      },
      {
        label: "历史回放案例",
        slug: "examples/sample-replay-case"
      }
    ]
  },
  {
    label: "关于",
    slug: "about"
  }
];
