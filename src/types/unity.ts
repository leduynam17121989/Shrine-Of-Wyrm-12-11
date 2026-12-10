export enum WorkspaceTab {
  Architect = "architect",
  Templates = "templates",
  Analyzer = "analyzer",
  UrpGuide = "urp-guide",
  Playtest3D = "play",
}

export enum ArchitectMode {
  Generate = "generate",
  Optimize = "optimize",
}

export enum IssueSeverity {
  Critical = "critical",
  Warning = "warning",
  Info = "info",
}

export enum IssueCategory {
  MemoryGC = "Bộ nhớ & GC Alloc",
  UrpBatching = "URP & Draw Call",
  PhysicsCpu = "Vật lý & CPU ARM",
  Lifecycle = "Vòng đời Unity",
  CleanCodeVi = "Code sạch & Chú thích Việt",
}

export interface DiagnosticIssue {
  id: string;
  ruleCode: string;
  title: string;
  severity: IssueSeverity;
  category: IssueCategory;
  line: number;
  snippet: string;
  explanation: string;
  recommendation: string;
}

export interface StaticAnalysisReport {
  className: string;
  totalLines: number;
  codeLines: number;
  commentLines: number;
  vietnameseCommentLines: number;
  commentCoveragePercent: number;
  hasVietnameseComments: boolean;
  isSrpBatcherFriendly: boolean;
  isZeroGcLoop: boolean;
  issues: DiagnosticIssue[];
  passedChecks: string[];
}

export type TemplateCategory =
  | "all"
  | "shrine-maze"
  | "shrine-bomber"
  | "gameplay"
  | "urp-rendering"
  | "memory-pool"
  | "physics"
  | "adaptive-perf";

export interface UnityScriptTemplate {
  id: string;
  fileName: string;
  title: string;
  category: Exclude<TemplateCategory, "all">;
  categoryLabel: string;
  targetDevices: string;
  unityVersion: string;
  summary: string;
  highlights: string[];
  code: string;
}

export interface GeneratedHistoryItem {
  id: string;
  timestamp: string;
  mode: ArchitectMode;
  title: string;
  fileName: string;
  targetProfile: string;
  subsystem: string;
  code: string;
  notes: string;
}

export type MobileHardwareTier = "low" | "mid" | "high";

export interface UrpConfigInput {
  hardwareTier: MobileHardwareTier;
  targetFps: 30 | 60 | 120;
  renderScale: number; // 0.65 - 1.0
  msaa: 1 | 2 | 4;
  hdrEnabled: boolean;
  mainLightShadowResolution: 0 | 512 | 1024 | 2048;
  shadowCascades: 1 | 2 | 4;
  additionalLightsMode: "disabled" | "per-vertex" | "per-pixel";
  opaqueTexture: boolean;
  depthTexture: boolean;
  srpBatcher: boolean;
}

export interface UrpBudgetAssessment {
  frameBudgetMs: number;
  estimatedGpuCostMs: number;
  headroomMs: number;
  bandwidthRisk: "Thấp" | "Trung bình" | "Cao";
  recommendedMaxDrawCalls: number;
  recommendedMaxTrianglesK: number;
  effectiveResolutionLabel: string;
  warnings: string[];
  optimizations: string[];
}

export interface UnitySolutionProject {
  name: string;
  csprojPath: string;
  projectGuid: string;
  typeGuid: string;
  isEditorAssembly: boolean;
}

export interface UnitySolutionReport {
  isValidSln: boolean;
  formatVersion: string;
  visualStudioVersion: string;
  projects: UnitySolutionProject[];
  configurations: string[];
  usesMonolithicAssemblyOnly: boolean;
  recommendations: string[];
}
