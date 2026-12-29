/**
 * RTD Atlas v3.0 全局导航树 —— 收敛为 6 大正交顶层知识域：
 *   1. 首页
 *   2. 体系基础（Foundations）
 *   3. 九区图谱（Fab Zones · 单轨融合 00 工艺物理 + 派工专论）
 *   4. 跨区闭环（Cross-Zone Loops）
 *   5. 引擎与工程（Engine & Ops）
 *   6. 样例与参考（Reference & Labs）
 *
 * 约定：
 * - slug 对应 docs/ 下的文件路径（去掉 .md；index.md 取目录名，根首页为空串）。
 * - 父分组与子项严禁使用重复 slug（消除上下页循环与高亮异常）。
 */
export interface NavItem {
  label: string;
  slug?: string;
  items?: NavItem[];
}

export const nav: NavItem[] = [
  {
    label: '首页',
    slug: '',
  },
  {
    label: '体系基础',
    items: [
      {
        label: '工厂物理与动态瓶颈',
        slug: 'zones/bottleneck',
      },
      {
        label: '九区工艺与约束总表',
        slug: 'basics',
      },
      {
        label: '约束四分类与建模原则',
        slug: 'method/constraints',
      },
      {
        label: 'P0–P4 仲裁与参考能力模型',
        slug: 'common',
      },
      {
        label: 'SEMI 300mm 派工标准栈',
        slug: 'foundations/semi-standards',
      },
      {
        label: 'CIM / RTD 术语词典',
        slug: 'legend/glossary',
      },
    ],
  },
  {
    label: '九区图谱',
    items: [
      {
        label: '九区流传全景总览',
        slug: 'zones',
      },
      {
        label: 'Litho 光刻',
        slug: 'litho',
        items: [
          { label: '00 · 工艺物理与机台机理', slug: 'basics/litho' },
          { label: '01 · 八重约束与三资源模型', slug: 'litho/01-八重约束' },
          { label: '02 · 核心难题：SAW、返工与线程', slug: 'litho/02-九类问题' },
          { label: '03 · L0–L5 谱系、Track 与光罩库', slug: 'litho/03-技术谱系' },
          { label: '04 · 指标、落地路线与避坑', slug: 'litho/04-指标与避坑' },
          { label: '05 · 形式化打分与文献索引', slug: 'litho/05-形式化模型与文献' },
        ],
      },
      {
        label: 'Etch 刻蚀',
        slug: 'etch',
        items: [
          { label: '00 · 工艺物理与机台机理', slug: 'basics/etch' },
          { label: '01 · Chamber 级建模与批间重叠', slug: 'etch/01-chamber级建模' },
          { label: '02 · PM / Clean / Seasoning 与 RFh', slug: 'etch/02-PM-clean-seasoning' },
          { label: '03 · 同平台污染矩阵与腔体切换', slug: 'etch/03-recipe-family与污染序列' },
          { label: '04 · Rework、后窗腐蚀与门控', slug: 'etch/04-rework与Qtime后窗' },
          { label: '05 · 避坑清单与文献索引', slug: 'etch/05-避坑清单' },
        ],
      },
      {
        label: 'Diffusion 扩散',
        slug: 'diffusion',
        items: [
          { label: '00 · 工艺物理与机台机理', slug: 'basics/diffusion' },
          { label: '01 · 组炉策略、SRB 与前瞻算法', slug: 'diffusion/01-组炉与SRB' },
          { label: '02 · Q-time 衔接与温区阶梯', slug: 'diffusion/02-Qtime与温区' },
          { label: '03 · Boat 槽位、双舟与出炉波峰', slug: 'diffusion/03-Boat与出炉波峰' },
          { label: '04 · 避坑清单与文献索引', slug: 'diffusion/04-避坑清单' },
        ],
      },
      {
        label: 'Implant 离子注入',
        slug: 'implant',
        items: [
          { label: '00 · 工艺物理与机台机理', slug: 'basics/implant' },
          { label: '01 · 七重约束与数据模型', slug: 'implant/01-约束体系与数据模型' },
          { label: '02 · 换型优化与派工算法', slug: 'implant/02-换型优化与派工算法' },
          { label: '03 · 异构机群与污染隔离', slug: 'implant/03-异构机群与污染隔离' },
          { label: '04 · 异常工况、温控与耗材闭环', slug: 'implant/04-异常工况与耗材闭环' },
          { label: '05 · 前后窗口、KPI 与落地路线', slug: 'implant/05-前后窗口与落地路线' },
          { label: '06 · 权威参考与文献索引', slug: 'implant/06-权威参考与文献索引' },
        ],
      },
      {
        label: 'Thin Film 薄膜',
        slug: 'tf',
        items: [
          { label: '00 · 工艺物理与机台机理', slug: 'basics/tf' },
          { label: '01 · Dedication 与靶材/膜厚寿命', slug: 'tf/01-dedication与靶材' },
          { label: '02 · 膜厚反馈、R2R 解耦与走廊', slug: 'tf/02-膜厚反馈与返工' },
          { label: '03 · ECP 镀铜、半批量 ALD 与 RTC', slug: 'tf/03-ECP与半批量ALD调度' },
          { label: '04 · 运营 KPI、避坑与文献索引', slug: 'tf/04-KPI与文献索引' },
        ],
      },
      {
        label: 'CMP 研磨',
        slug: 'cmp',
        items: [
          { label: '00 · 工艺物理与机台机理', slug: 'basics/cmp' },
          { label: '01 · Pad/耗材退化、并行盘与 R2R', slug: 'cmp/01-pad与R2R' },
          { label: '02 · Post-CMP 走廊与污染隔离', slug: 'cmp/02-postCMP与污染隔离' },
          { label: '03 · 运营 KPI、避坑与文献索引', slug: 'cmp/03-KPI与文献索引' },
        ],
      },
      {
        label: 'Clean / Wet 清洗',
        slug: 'clean',
        items: [
          { label: '00 · 工艺物理与机台机理', slug: 'basics/clean' },
          { label: '01 · Bath 四段寿命、合流与 HSP', slug: 'clean/01-bath寿命与合流' },
          { label: '02 · Q-time 走廊起点与双层门控', slug: 'clean/02-走廊起点' },
          { label: '03 · 水化指标、SEMI C 与文献索引', slug: 'clean/03-水化指标与文献索引' },
        ],
      },
      {
        label: 'Metrology 量测',
        slug: 'metrology',
        items: [
          { label: '00 · 工艺物理与机台机理', slug: 'basics/metrology' },
          { label: '01 · 产能非线性与排队爆炸陷阱', slug: 'metrology/01-采样与产能陷阱' },
          { label: '02 · W@R 动态抽检与 VM 闭环', slug: 'metrology/02-W-at-R动态抽检与VM闭环' },
          { label: '03 · Tool Matching、KPI 与文献', slug: 'metrology/03-ToolMatching与文献索引' },
        ],
      },
      {
        label: 'Sorter / Stocker',
        slug: 'sorter',
        items: [
          { label: '00 · 工艺物理与机台机理', slug: 'basics/sorter' },
          { label: '01 · 载具池、FOSB 投片与污染分区', slug: 'sorter/01-载具池与污染分区' },
          { label: '02 · Stocker 调度与 SEMI 状态机', slug: 'sorter/02-Stocker调度与SEMI状态机' },
          { label: '03 · 异常恢复闭环、KPI 与文献', slug: 'sorter/03-异常恢复与文献索引' },
        ],
      },
    ],
  },
  {
    label: '跨区闭环',
    items: [
      {
        label: '跨区闭环总览',
        slug: 'topics',
      },
      {
        label: 'Q-time 走廊治理',
        slug: 'topics/qtime-corridor',
        items: [
          { label: '01 · 窗口建模与状态机', slug: 'topics/qtime/01-窗口建模' },
          { label: '02 · 入口限流与下游预约', slug: 'topics/qtime/02-入口限流与下游预约' },
          { label: '03 · 违规归因与历史回放', slug: 'topics/qtime/03-违规归因与回放' },
        ],
      },
      {
        label: '辅助资源与污染隔离',
        slug: 'topics/support-resource',
      },
      {
        label: '重入流与层间配平',
        slug: 'topics/reentrant-flow',
      },
      {
        label: 'AMHS / MCS 物流联动',
        slug: 'topics/amhs-mcs-coupling',
        items: [
          { label: '01 · ETA 预测与 Pre-position', slug: 'topics/amhs-mcs/01-ETA与预搬送' },
          { label: '02 · Load Port 与 Stocker 协同', slug: 'topics/amhs-mcs/02-port与stocker' },
          { label: '03 · 搬送优先级冲突治理', slug: 'topics/amhs-mcs/03-搬送优先级冲突' },
        ],
      },
      {
        label: '例外、Hold 与处置闭环',
        slug: 'topics/exception-and-hold',
      },
      {
        label: 'APC / R2R、VM 与采样边界',
        slug: 'topics/apc-r2r-sampling',
      },
      {
        label: '全厂投料控制（CONWIP）',
        slug: 'method/release-control',
        items: [
          { label: '01 · Little 定律与 Critical WIP', slug: 'method/release-control-deep/01-Little与CriticalWIP' },
          { label: '02 · CONWIP / CONLOAD / LCONWIP', slug: 'method/release-control-deep/02-CONWIP-CONLOAD-LCONWIP' },
          { label: '03 · Release 与 RTD 闭环联动', slug: 'method/release-control-deep/03-release与RTD联动' },
        ],
      },
    ],
  },
  {
    label: '引擎与工程',
    items: [
      {
        label: '引擎与工程总览',
        slug: 'method',
      },
      {
        label: '优先级与 Lot Type 分离（G1）',
        slug: 'common/01-priority',
      },
      {
        label: '经典派工规则与故意空等',
        slug: 'method/dispatch-rules',
      },
      {
        label: '跨区组批（Batching）通法',
        slug: 'method/batching',
      },
      {
        label: '规则库治理与防抖稳定性（G4）',
        slug: 'method/rule-library',
      },
      {
        label: 'APS / RTS / RTD 分层闭环',
        slug: 'method/aps-rts-rtd-loop',
      },
      {
        label: 'L0–L5 谱系、CP-SAT 与 AI 边界',
        slug: 'method/solver-playbook',
      },
      {
        label: 'CIM 架构、高并发锁与容灾',
        slug: 'method/system-architecture',
      },
      {
        label: '统一核心数据模型（Schema）',
        slug: 'method/data-model',
      },
      {
        label: '指标口径、CT 分解与冲突验收',
        slug: 'method/metrics',
      },
      {
        label: '症状诊断与人机协同治理',
        slug: 'method/symptom-playbook',
      },
      {
        label: '仿真、回放与上线门禁',
        slug: 'method/simulation-replay',
        items: [
          { label: '01 · 离散事件流模型', slug: 'method/simulation-replay-deep/01-事件流模型' },
          { label: '02 · Shadow Mode 影子验证', slug: 'method/simulation-replay-deep/02-shadow-mode' },
          { label: '03 · 规则 A/B 与灰度上线门槛', slug: 'method/simulation-replay-deep/03-规则AB与上线门槛' },
          { label: '04 · SMT2020 基准与开源复现', slug: 'method/simulation-replay-deep/04-SMT2020与开源复现' },
        ],
      },
    ],
  },
  {
    label: '样例与参考',
    items: [
      {
        label: '10 大交互实验室总览',
        slug: 'reference/labs',
      },
      {
        label: '脱敏数据样例库',
        slug: 'examples',
        items: [
          { label: 'Lot 状态与例外样例', slug: 'examples/sample-lot-state' },
          { label: '派工决策与故意空等样例', slug: 'examples/sample-dispatch-decision' },
          { label: 'P0–P4 规则命中日志样例', slug: 'examples/sample-rule-hit-log' },
          { label: 'Q-time 窗口状态机样例', slug: 'examples/sample-qtime-window' },
          { label: '历史回放归因案例', slug: 'examples/sample-replay-case' },
        ],
      },
      {
        label: '证据分级与权威文献总库',
        slug: 'legend/sources',
      },
      {
        label: '关于项目与维护规范',
        slug: 'about',
      },
    ],
  },
];
