import React, { useEffect, useState } from "react";
import {
  Code2,
  Cpu,
  FolderCode,
  Gamepad2,
  Menu,
  ShieldCheck,
  Sliders,
  X,
} from "lucide-react";
import {
  GeneratedHistoryItem,
  UnityScriptTemplate,
  WorkspaceTab,
} from "./types/unity";
import { UNITY_TEMPLATES } from "./data/unityTemplates";
import { ArchitectWorkspace } from "./components/ArchitectWorkspace";
import { TemplatesLibrary } from "./components/TemplatesLibrary";
import { StaticAnalyzerView } from "./components/StaticAnalyzerView";
import { UrpConfiguratorView } from "./components/UrpConfiguratorView";
import { Playtest3DView } from "./components/Playtest3DView";

const HISTORY_STORAGE_KEY = "urp_mobile_architect_history_v1";

const NAV_ITEMS: {
  id: WorkspaceTab;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: WorkspaceTab.Architect,
    label: "Kiến trúc C# AI",
    shortLabel: "Kiến trúc C#",
    description: "Viết mới & tối ưu script C# Unity 3D",
    icon: Code2,
  },
  {
    id: WorkspaceTab.Templates,
    label: "Thư viện mẫu URP",
    shortLabel: "Thư viện mẫu",
    description: "25 mẫu · Mê Cung Kinh Dị",
    icon: FolderCode,
  },
  {
    id: WorkspaceTab.Analyzer,
    label: "Kiểm định hiệu năng C#",
    shortLabel: "Kiểm định C#",
    description: "Rà soát GC Alloc & lỗi Batching",
    icon: ShieldCheck,
  },
  {
    id: WorkspaceTab.UrpGuide,
    label: "Cấu hình URP Di động",
    shortLabel: "Ngân sách URP",
    description: "Tính băng thông TBDR & xuất C#",
    icon: Sliders,
  },
  {
    id: WorkspaceTab.Playtest3D,
    label: "Chơi Thử 3D (Web)",
    shortLabel: "Chơi Thử 3D",
    description: "Bản chơi thử Three.js · Mê Cung & Đấu Boss",
    icon: Gamepad2,
  },
];

export default function App() {
  const initialParams =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();
  const initialAutostart = initialParams.get("autostart") === "1";
  const initialPlayTab =
    initialAutostart || initialParams.get("tab") === "play";

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(
    initialPlayTab ? WorkspaceTab.Playtest3D : WorkspaceTab.Architect
  );
  const [playtestAutostart] = useState<boolean>(initialAutostart);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Active C# code in the AI Architect workbench (pre-loaded with clean showcase script)
  const [architectCode, setArchitectCode] = useState<string>(
    UNITY_TEMPLATES[0].code
  );
  const [architectNotes, setArchitectNotes] = useState<string>("");

  // Active C# code in the Static Analyzer view
  const [analyzerCode, setAnalyzerCode] = useState<string>(
    UNITY_TEMPLATES[0].code
  );

  // Local session history
  const [history, setHistory] = useState<GeneratedHistoryItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as GeneratedHistoryItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors in restricted private browsing
    }
  }, [history]);

  const handleSaveHistory = (item: GeneratedHistoryItem) => {
    setHistory((prev) => [item, ...prev].slice(0, 15));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleInspectInAnalyzer = (codeToAudit: string) => {
    setAnalyzerCode(codeToAudit);
    setActiveTab(WorkspaceTab.Analyzer);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLoadTemplateIntoArchitect = (template: UnityScriptTemplate) => {
    setArchitectCode(template.code);
    setArchitectNotes(
      template.highlights.map((h) => `• ${h}`).join("\n")
    );
    setActiveTab(WorkspaceTab.Architect);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentNavMeta =
    NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  if (activeTab === WorkspaceTab.Playtest3D) {
    return (
      <Playtest3DView
        autostart={playtestAutostart}
        onExitToStudio={() => setActiveTab(WorkspaceTab.Architect)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar Navigation (260px fixed width per SaaS & Console spec) */}
      <aside
        aria-label="Điều hướng phân hệ Unity"
        className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 bg-white border-r border-slate-200"
      >
        <div className="h-14 px-5 flex items-center gap-2.5 border-b border-slate-200">
          <Cpu className="w-4 h-4 text-slate-900 shrink-0" aria-hidden="true" />
          <span className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap">
            URP Mobile Architect
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="Danh mục công cụ">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-md text-left transition-colors ${
                  isActive
                    ? "bg-slate-900 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    isActive ? "text-sky-300" : "text-slate-500"
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold whitespace-nowrap">
                    {item.label}
                  </p>
                  <p
                    className={`text-[11px] truncate mt-0.5 ${
                      isActive ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-2 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">
            Chuẩn kỹ thuật áp dụng
          </p>
          <p className="leading-relaxed">
            Unity 3D · Universal Render Pipeline (SRP Batcher) · Android Vulkan
            & iOS Metal · 100% chú thích tiếng Việt.
          </p>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Top Bar Contract per SaaS & Console spec (Height 56px = 6.6% of 844px mobile viewport) */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8 sticky top-0 z-20">
          {/* Left Zone: Contextual Breadcrumb Trail */}
          <div className="flex items-center gap-2 text-sm min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Mở trình đơn điều hướng"
              className="lg:hidden p-2 -ml-2 text-slate-700 hover:text-slate-900 rounded-md shrink-0"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <span className="hidden sm:inline font-semibold text-slate-900 whitespace-nowrap shrink-0">
              URP Mobile Studio
            </span>
            <span
              className="hidden sm:inline text-slate-400"
              aria-hidden="true"
            >
              /
            </span>
            <span className="font-semibold sm:font-medium text-slate-900 sm:text-slate-600 truncate">
              {currentNavMeta.label}
            </span>
          </div>

          {/* Right Zone: Primary Contextual Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab(WorkspaceTab.Playtest3D);
                setMobileMenuOpen(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-50 bg-red-700 hover:bg-red-600 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Chơi Thử 3D</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeTab === WorkspaceTab.Analyzer) {
                  setActiveTab(WorkspaceTab.Architect);
                } else {
                  handleInspectInAnalyzer(architectCode);
                }
              }}
              className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {activeTab === WorkspaceTab.Analyzer
                ? "Mở Trạm Kiến Trúc"
                : "Kiểm Định Mã"}
            </button>
          </div>
        </header>

        {/* Collapsible Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Điều hướng di động"
            className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium text-left ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full mx-auto">
          <div className="mb-6 space-y-1">
            <h1
              className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: "balance" }}
            >
              Chuyên gia lập trình C# Unity 3D tối ưu cho Android, iOS & URP
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
              Thiết kế mã nguồn sạch, khử cấp phát bộ nhớ rác (Zero GC Alloc),
              tương thích gom nhóm vẽ SRP Batcher trên Universal Render Pipeline
              và luôn đi kèm chú thích tiếng Việt rõ ràng.
            </p>
          </div>

          {activeTab === WorkspaceTab.Architect && (
            <ArchitectWorkspace
              activeCode={architectCode}
              activeNotes={architectNotes}
              onUpdateCodeAndNotes={(nextCode, nextNotes) => {
                setArchitectCode(nextCode);
                setArchitectNotes(nextNotes);
              }}
              onInspectInAnalyzer={handleInspectInAnalyzer}
              history={history}
              onSaveHistory={handleSaveHistory}
              onClearHistory={handleClearHistory}
            />
          )}

          {activeTab === WorkspaceTab.Templates && (
            <TemplatesLibrary
              onLoadIntoArchitect={handleLoadTemplateIntoArchitect}
              onInspectInAnalyzer={handleInspectInAnalyzer}
            />
          )}

          {activeTab === WorkspaceTab.Analyzer && (
            <StaticAnalyzerView
              code={analyzerCode}
              onChangeCode={setAnalyzerCode}
            />
          )}

          {activeTab === WorkspaceTab.UrpGuide && (
            <UrpConfiguratorView
              onInspectInAnalyzer={handleInspectInAnalyzer}
            />
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white px-6 py-4 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-4">
          <span>
            URP Mobile C# Architect · Tối ưu hiệu năng Unity 3D cho Android &
            iOS
          </span>
          <span>
            Chuẩn Universal Render Pipeline · Mã nguồn C# sạch kèm chú thích
            tiếng Việt
          </span>
        </footer>
      </div>
    </div>
  );
}
