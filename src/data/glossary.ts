/**
 * 全站唯一权威半导体 CIM / RTD / SEMI 术语词典数据源（Single Source of Truth）。
 * 驱动文档页构建期/运行时的 Glossary Tooltip（支持鼠标 Hover、键盘 Focus 与移动端点击）。
 */
export interface GlossaryEntry {
  title: string;
  desc: string;
  category: 'dispatch' | 'process' | 'amhs' | 'semi' | 'metrics';
}

export const GLOSSARY_DATA: Record<string, GlossaryEntry> = {
  'Q-Time': {
    title: 'Q-Time / CQT (Queue Time)',
    desc: '两道关键工序间允许的最大排队驻留时间窗。硬窗超期（breached）禁止无授权放行，须按规范走 Hold/量测/返工/MRB 处置。',
    category: 'dispatch',
  },
  'Q-time': {
    title: 'Q-Time / CQT (Queue Time)',
    desc: '两道关键工序间允许的最大排队驻留时间窗。硬窗超期（breached）禁止无授权放行，须按规范走 Hold/量测/返工/MRB 处置。',
    category: 'dispatch',
  },
  CQT: {
    title: 'CQT (Critical Queue Time)',
    desc: '关键队列时间硬约束（如 HF-last 进炉氧化、Post-Etch 防氯腐蚀、Post-CMP 防铜氧化），属 P1 级不可逆风险抢救对象。',
    category: 'dispatch',
  },
  Reticle: {
    title: 'Reticle / 光罩（掩模版）',
    desc: '光刻区核心独占型受限辅助资源，具备存储库位、OHT/人工搬运时延、颗粒检测（Starlight/Haze）及曝光寿命计数约束。',
    category: 'process',
  },
  CONWIP: {
    title: 'CONWIP (Constant Work-In-Process)',
    desc: '恒定在制品投料控制：产出一片/批才允许投入新料，防止过量投料落入 Operating Curve 高曲率拥堵区。',
    category: 'dispatch',
  },
  CONLOAD: {
    title: 'CONLOAD (Constant Load)',
    desc: '恒定瓶颈工作负荷投料策略：按产品在瓶颈区的实际工时折算总负荷而非简单片数控投料，更适应多品种高混流产线。',
    category: 'dispatch',
  },
  AMHS: {
    title: 'AMHS (Automated Material Handling System)',
    desc: '300mm 晶圆厂全自动物料搬运系统，由 OHT 天车、OHB 轨边缓存、Stocker 存储库与跨层 Lifter 构成，决定物理到达 ETA。',
    category: 'amhs',
  },
  MCS: {
    title: 'MCS (Material Control System)',
    desc: '物料控制系统，承接 MES/RTD 搬运与预搬运（Pre-position）指令，统筹全厂 Stocker 库位与 OHT 路径调度。',
    category: 'amhs',
  },
  OHT: {
    title: 'OHT (Overhead Hoist Transport)',
    desc: '洁净室天棚导轨高速天车，通过 E84 光耦交握在机台 Load Port 与 Stocker/OHB 间自动抓放 FOUP 或光罩盒。',
    category: 'amhs',
  },
  OHB: {
    title: 'OHB (Overhead Buffer / Under-Track Storage)',
    desc: '天车轨道侧边或下方的近端缓存架，用于缩短高优 Lot 或瓶颈机台待加工 FOUP 的最后一分钟配送延迟。',
    category: 'amhs',
  },
  FOUP: {
    title: 'FOUP (Front Opening Unified Pod)',
    desc: '300mm 晶圆标准前开式密闭载具（满载 25 片约 8.5 kg），受金属污染分区（Cu/Non-Cu）、N2 吹扫与 BWS 清洗周转约束。',
    category: 'amhs',
  },
  FOSB: {
    title: 'FOSB (Front Opening Shipping Box)',
    desc: '晶圆硅片厂出厂运输专用载具（SEMI M31）；Raw Wafer 投片入线时须经 Sorter 完成 FOSB→FOUP 换盒与激光刻号校验。',
    category: 'amhs',
  },
  EFEM: {
    title: 'EFEM (Equipment Front End Module)',
    desc: '机台前端大气微环境模块，集成 2–4 个 Load Port、大气传输机械手、Pre-aligner 对准器与 OCR 读码器。',
    category: 'process',
  },
  SRB: {
    title: 'SRB（组炉术语双重语义）',
    desc: '一线 Fab 现场常指 Same Recipe Batch（同配方组批）或 Single Run Batch（紧急不满炉单跑）；学术文献亦指 Sequential Rule-Based Batching（顺序规则组炉）。',
    category: 'dispatch',
  },
  MBS: {
    title: 'MBS (Minimum Batch Size)',
    desc: '炉管/湿法槽允许开炉的最小装载批数阈值，是满批有效产能与排队等待时长（及 Q-Time 违约风险）的核心调节旋钮。',
    category: 'dispatch',
  },
  DBH: {
    title: 'DBH (Dynamic Batching Heuristic)',
    desc: 'Glassey & Weng 经典前瞻组炉启发式：利用上游预计到达时间（ETA），仅当“等下一批节省的未来排队面积 > 当前已到批多等面积”时才继续等待。',
    category: 'dispatch',
  },
  NACH: {
    title: 'NACH (Next Arrival Control Heuristic)',
    desc: 'Fowler 等提出的多配方族改进前瞻组炉算法，显式把等待某族来料对其他等待配方族造成的交叉延迟纳入开炉成本比较。',
    category: 'dispatch',
  },
  R2R: {
    title: 'R2R / APC (Run-to-Run Control)',
    desc: '批次间先进过程控制：基于前批物理量测或虚拟量测（VM）反馈，通过 EWMA/Kalman 滤波动态微调下一批曝光补偿、刻蚀或研磨时长。',
    category: 'process',
  },
  APC: {
    title: 'APC (Advanced Process Control)',
    desc: '涵盖 R2R 批次反馈/前馈控制、FDC 故障侦测分类与 VM 虚拟量测的制造过程闭环控制体系（对应 SEMI E133）。',
    category: 'process',
  },
  FDC: {
    title: 'FDC (Fault Detection and Classification)',
    desc: '高频采集腔室射频、气压、流量、温度等传感器时序轨迹，实时捕捉工艺漂移并在异常时自动触发 Chamber/Lot Hold。',
    category: 'process',
  },
  VM: {
    title: 'VM (Virtual Metrology · 虚拟量测)',
    desc: '利用机台 FDC 过程传感器数据实时预测膜厚/CD/MRR，依赖 RI/GSI 置信度门控实现免等待 R2R 反馈并削减物理抽检负载。',
    category: 'process',
  },
  'W@R': {
    title: 'W@R (Wafer-at-Risk · 风险暴露片数)',
    desc: '自某工艺腔室上次通过合格物理量测以来累计流过该腔室的未检晶圆数；达到阈值时由 RTD/抽样引擎强制升权触发抽检。',
    category: 'metrics',
  },
  RMS: {
    title: 'RMS (Recipe Management System)',
    desc: '配方管理系统，管控逻辑 PPID 到机台物理 Recipe 参数与校验和，防止未授权参数篡改或错版配方下发。',
    category: 'semi',
  },
  PPID: {
    title: 'PPID (Process Program ID)',
    desc: 'MES/EAP 下发给机台的工艺程序标识，必须在派工 P0 阶段通过机台/腔体资质（Qualification）与 RMS 版本核验。',
    category: 'semi',
  },
  EAP: {
    title: 'EAP (Equipment Automation Program)',
    desc: '设备自动化控制层，通过 SECS-II/HSMS 与 GEM300 协议直连机台，执行载体校验、CJ/PJ 下发、腔室追踪与报警联锁。',
    category: 'semi',
  },
  EDA: {
    title: 'EDA / Interface A (Equipment Data Acquisition)',
    desc: '基于 SEMI E120/E125/E132/E134 的高带宽发布-订阅设备数据采集通道，与 SECS/GEM 控制通道物理/逻辑解耦。',
    category: 'semi',
  },
  EPT: {
    title: 'EPT (Equipment Performance Tracking · SEMI E116)',
    desc: '设备与模块级 Busy / Idle / Blocked（出料受阻）微状态追踪标准，用于精准剥离机台自身慢与外部物流/派工造成的白空间。',
    category: 'semi',
  },
  GEM300: {
    title: 'GEM300 标准簇',
    desc: '300mm 全自动晶圆厂核心通信标准簇：SEMI E30(GEM) + E40(PJ) + E87(Carrier) + E90(Substrate) + E94(CJ) + E84(交握)。',
    category: 'semi',
  },
  KLARF: {
    title: 'KLARF (KLA Results File)',
    desc: '晶圆缺陷检测行业通用结果文件格式，记录缺陷晶圆坐标、尺寸、分类码及复检图像索引，驱动 YMS 与良率异常拦截。',
    category: 'process',
  },
  'Shadow Mode': {
    title: 'Shadow Mode（影子模式）',
    desc: '新派工规则与生产现行规则实时消费同一份事件流并行运算，但只记录推荐差异日志不真实下发，是上线前必经安全门禁。',
    category: 'dispatch',
  },
  Seasoning: {
    title: 'Seasoning（腔体调理/养腔）',
    desc: '刻蚀/薄膜腔室在湿洗（PM）或等离子干洗后须先跑若干控挡片建立稳定的腔壁化学/热态，期间有效产品产能为 0。',
    category: 'process',
  },
  WAC: {
    title: 'WAC (Waferless Auto Clean · 无片自动干洗)',
    desc: '刻蚀腔室在每片或每批产品出腔后通入等离子体清除残留聚合物的短周期自清洁，其射频消耗须计入 RF Hours 寿命预算。',
    category: 'process',
  },
  RFh: {
    title: 'RFh (RF Hours · 射频累计小时)',
    desc: '等离子体刻蚀/PECVD 腔室核心耗材（聚焦环、喷淋头、内衬）的寿命计量单位；RTD 必须在派工前校验整批 RFh 余量防批中锁机。',
    category: 'process',
  },
  MTBC: {
    title: 'MTBC (Mean Time Between Cleans)',
    desc: '两次预防性开腔湿洗（Wet Clean PM）之间的平均正常运行周期（常按 RFh、累计膜厚 µm 或晶圆片数卡控）。',
    category: 'metrics',
  },
  'X-Factor': {
    title: 'X-Factor（周期膨胀倍率）',
    desc: '实际总制造周期（Cycle Time）与纯理论加工时间（Raw Processing Time）之比，直接表征产线排队拥堵与波动损耗。',
    category: 'metrics',
  },
  DPML: {
    title: 'DPML (Days Per Mask Layer)',
    desc: '每光刻掩模层平均流转天数（总 CT ÷ 总光刻层数），用于跨不同工艺复杂度节点横向对标全厂制造流转速度。',
    category: 'metrics',
  },
  PED: {
    title: 'PED (Post-Exposure Delay · 曝光后烘前延迟)',
    desc: '化学放大胶（CAR）在曝光完成到进入 PEB 热板之间的驻留时间；联机 Track+Scanner 须严控在数十秒级以防光酸扩散与胺污染导致 CD 漂移。',
    category: 'process',
  },
  CAR: {
    title: 'CAR (Chemically Amplified Resist · 化学放大光刻胶)',
    desc: 'DUV/EUV 主流光刻胶，依靠曝光产生的光酸在 PEB 烘焙阶段催化链式去保护反应，对环境痕量碱性胺（AMC）和 PED 时间极度敏感。',
    category: 'process',
  },
  SAW: {
    title: 'SAW (Send-Ahead Wafer · 先导先行片)',
    desc: '高风险或久未生产品种从母批抽 1–2 片先行曝光显影并量测 CD/Overlay，合格后才放行母批，易引发 Hold-and-Wait 产能吞噬。',
    category: 'process',
  },
  Starlight: {
    title: 'Starlight（光罩表面异物/雾化检测）',
    desc: '利用透射与反射光对光罩表面颗粒、结晶雾化（Haze）和薄膜污染进行高敏光学扫描的专用缺陷检测工序。',
    category: 'process',
  },
  'Pad Lift Time': {
    title: 'Pad Life / Pad Limit（研磨垫寿命上限）',
    desc: 'CMP 聚氨酯研磨垫允许加工的最大累计晶圆片数或研磨小时数，经历 Break-in 爬坡、稳态平台与末期孔隙釉化衰减三阶段。',
    category: 'process',
  },
  Dishing: {
    title: 'Dishing（碟形凹陷）',
    desc: 'CMP 抛光在宽金属图形（如宽铜线焊盘）中央因垫片弹性下陷与过度去除产生的凹坑缺陷，限制过度抛光时长。',
    category: 'process',
  },
  Erosion: {
    title: 'Erosion（介质侵蚀）',
    desc: 'CMP 在高密度细金属线阵列区完成清除后，局部氧化层介质连带被减薄的平坦度缺陷，直接影响互连 RC 参数。',
    category: 'process',
  },
  GOI: {
    title: 'GOI (Gate Oxide Integrity · 栅氧完整性)',
    desc: '衡量超薄栅介质击穿电压与经时击穿（TDDB）可靠性的关键电学指标，对进炉前清洗表面颗粒、有机吸附与自然氧化层极度敏感。',
    category: 'process',
  },
  CDW: {
    title: 'CDW / CD-SEM (Critical Dimension Wafer / Metrology)',
    desc: '关键尺寸线宽监控片或临界尺寸扫描电镜量测，是光刻与刻蚀 R2R 闭环的核心反馈源。',
    category: 'process',
  },
  FML: {
    title: 'FML (Facility / Fab Contamination Metal Level)',
    desc: '晶圆厂金属污染防控分级体系（如无铜洁净区、过渡区、铜/贵金属污染区），跨区流转受载具、量测与背洗硬门禁隔离。',
    category: 'process',
  },
  Dedication: {
    title: 'Dedication（机台/腔体专机绑定）',
    desc: '为抑制套刻机差（Chuck Overlay）或腔室交叉污染，限定后续关键层只能回原曝光机或指定腔室子集加工，过度绑定会剧烈放大排队倍率。',
    category: 'dispatch',
  },
  'CP-SAT': {
    title: 'CP-SAT (Constraint Programming with SAT)',
    desc: '结合可满足性求解与区间变量（IntervalVar / NoOverlap / StateFunction）的现代约束规划求解器，极擅长求解光刻双资源与组批排程。',
    category: 'dispatch',
  },
  MILP: {
    title: 'MILP (Mixed-Integer Linear Programming)',
    desc: '混合整数线性规划，常用于中高层产能分配、负荷平衡与跨区瓶颈分解（SBH）子问题求解。',
    category: 'dispatch',
  },
  SBH: {
    title: 'SBH (Shifting Bottleneck Heuristic · 转移瓶颈启发式)',
    desc: '将全厂复杂车间分解为若干单机/并行机子问题，优先精排当前瓶颈工作中心并将其约束传导至上下游的经典分解调度框架。',
    category: 'dispatch',
  },
  SMT2020: {
    title: 'SMT2020 (Semiconductor Manufacturing Testbed 2020)',
    desc: 'Kopp 等发布的国际权威 300mm 晶圆厂全尺寸开源仿真测试基准（含高产低混与低产高混两套完整工艺流、组批、宕机与设置参数）。',
    category: 'dispatch',
  },
};
