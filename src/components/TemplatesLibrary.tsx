import React, { useMemo, useState } from "react";
import {
  Archive,
  ArrowUpRight,
  Check,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { TemplateCategory, UnityScriptTemplate } from "../types/unity";
import {
  SHRINE_BOMBER_SETUP_GUIDE,
  SHRINE_BOMBER_TEMPLATES,
  SHRINE_MAZE_SETUP_GUIDE,
  SHRINE_MAZE_TEMPLATES,
  UNITY_TEMPLATES,
} from "../data/unityTemplates";
import { downloadTextPackAsZip } from "../utils/zipBuilder";
import { CodeViewer } from "./CodeViewer";

interface TemplatesLibraryProps {
  onLoadIntoArchitect: (template: UnityScriptTemplate) => void;
  onInspectInAnalyzer: (code: string) => void;
}

const CATEGORY_FILTERS: { id: TemplateCategory; label: string }[] = [
  { id: "all", label: `Tất cả mẫu (${UNITY_TEMPLATES.length})` },
  {
    id: "shrine-maze",
    label: `Mê Cung Đền Thờ (${SHRINE_MAZE_TEMPLATES.length})`,
  },
  {
    id: "shrine-bomber",
    label: `Bomberman Đền Thờ (${SHRINE_BOMBER_TEMPLATES.length})`,
  },
  { id: "gameplay", label: "Gameplay & Điều khiển" },
  { id: "urp-rendering", label: "URP Material & Shader" },
  { id: "memory-pool", label: "Object Pool & Bộ nhớ" },
  { id: "physics", label: "Vật lý NonAlloc" },
  { id: "adaptive-perf", label: "Thích ứng FPS" },
];

export const TemplatesLibrary: React.FC<TemplatesLibraryProps> = ({
  onLoadIntoArchitect,
  onInspectInAnalyzer,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<TemplateCategory>("shrine-maze");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    SHRINE_MAZE_TEMPLATES[0]?.id ?? UNITY_TEMPLATES[0].id
  );
  const [downloadedPack, setDownloadedPack] = useState<
    "maze" | "bomber" | null
  >(null);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return UNITY_TEMPLATES.filter((tpl) => {
      const matchCat =
        selectedCategory === "all" || tpl.category === selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        tpl.title.toLowerCase().includes(q) ||
        tpl.fileName.toLowerCase().includes(q) ||
        tpl.summary.toLowerCase().includes(q) ||
        tpl.code.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const activeTemplate =
    filteredTemplates.find((t) => t.id === selectedTemplateId) ??
    filteredTemplates[0] ??
    null;

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
  };

  const handleDownloadShrineMazePack = () => {
    const entries = [
      {
        name: "HUONG_DAN_ME_CUNG.txt",
        content: SHRINE_MAZE_SETUP_GUIDE,
      },
      ...SHRINE_MAZE_TEMPLATES.map((tpl) => ({
        name: `Scripts/${tpl.fileName}`,
        content: tpl.code,
      })),
    ];
    downloadTextPackAsZip("ShrineMaze_9Scripts.zip", entries);
    setDownloadedPack("maze");
    window.setTimeout(() => setDownloadedPack(null), 3000);
  };

  const handleDownloadShrineBomberPack = () => {
    const entries = [
      {
        name: "HUONG_DAN_CAI_DAT.txt",
        content: SHRINE_BOMBER_SETUP_GUIDE,
      },
      ...SHRINE_BOMBER_TEMPLATES.map((tpl) => ({
        name: `Scripts/${tpl.fileName}`,
        content: tpl.code,
      })),
    ];
    downloadTextPackAsZip("ShrineBomber_10Scripts.zip", entries);
    setDownloadedPack("bomber");
    window.setTimeout(() => setDownloadedPack(null), 3000);
  };

  const handleFocusMazePack = () => {
    setSearchQuery("");
    setSelectedCategory("shrine-maze");
    if (SHRINE_MAZE_TEMPLATES[0]) {
      setSelectedTemplateId(SHRINE_MAZE_TEMPLATES[0].id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Shrine Maze Escape 9-Script Zip Export Card */}
      <div className="bg-white border border-sky-200 rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">
            Trọn bộ 9 Script Mê Cung Đền Thờ Kinh Dị (.zip)
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
            Tự tạo sẵn ánh sáng (Đèn pin nón + sương mù), âm thanh kinh dị (tim đập, chuông, bẫy xương, Jumpscare) và nút chạm cảm ứng (Joystick, Chạy, Nín thở) với{" "}
            <span className="font-mono text-slate-800">
              ShrineMazeGenerator.cs
            </span>{" "}
            đến{" "}
            <span className="font-mono text-slate-800">
              ShrineMazeDirector.cs
            </span>{" "}
            và{" "}
            <span className="font-mono text-slate-800">
              HUONG_DAN_ME_CUNG.txt
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleFocusMazePack}
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Xem 9 file Mê Cung
          </button>

          <button
            type="button"
            onClick={handleDownloadShrineBomberPack}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            {downloadedPack === "bomber" ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Đã tải Bomberman (.zip)</span>
              </>
            ) : (
              <>
                <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tải gói Bomberman cũ (.zip)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadShrineMazePack}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            {downloadedPack === "maze" ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Đã tải ShrineMaze_9Scripts.zip</span>
              </>
            ) : (
              <>
                <Archive className="w-4 h-4" aria-hidden="true" />
                <span>Tải gói Mê Cung (.zip)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Search and Category Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="text-base font-semibold text-slate-900">
              Thư viện mẫu C# chuẩn sản xuất cho Android/iOS &amp; URP
            </h2>
            <p className="text-xs text-slate-600">
              Tất cả mẫu được viết sạch, loại bỏ cấp phát bộ nhớ thừa và có chú
              thích tiếng Việt giải thích cặn kẽ.
            </p>
          </div>

          <div className="relative w-full md:w-80 shrink-0">
            <label htmlFor="template-search-input" className="sr-only">
              Tìm kiếm mẫu script C#
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="template-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên lớp, NonAlloc, Bomberman..."
              className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-sky-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Interactive Filter Tabs */}
        <div
          role="group"
          aria-label="Lọc danh mục mẫu C#"
          className="flex flex-wrap items-center gap-1.5 pt-1"
        >
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.id
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty Search State */}
      {filteredTemplates.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-3">
          <p className="text-sm font-medium text-slate-900">
            Không tìm thấy mẫu C# nào khớp với bộ lọc hiện tại.
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Hãy thử tìm bằng từ khóa khác (ví dụ: ObjectPool, Camera, Radar,
            SRP) hoặc xóa bộ lọc để xem toàn bộ thư viện.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
            >
              Xóa bộ lọc tìm kiếm
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Master List */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg divide-y divide-slate-200 overflow-hidden">
            {filteredTemplates.map((tpl) => {
              const isSelected = activeTemplate?.id === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`w-full text-left p-5 transition-colors block space-y-2 ${
                    isSelected ? "bg-sky-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>{tpl.categoryLabel}</span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {tpl.fileName}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                    {tpl.title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {tpl.summary}
                  </p>

                  <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
                    <span>{tpl.targetDevices}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tpl.unityVersion}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Detail & Code Preview */}
          {activeTemplate && (
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{activeTemplate.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeTemplate.targetDevices}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeTemplate.unityVersion}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {activeTemplate.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onInspectInAnalyzer(activeTemplate.code)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mở trong Kiểm định</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onLoadIntoArchitect(activeTemplate)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Đưa vào Trạm Kiến trúc</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeTemplate.summary}
                </p>

                <div className="pt-3 border-t border-slate-100 space-y-1.5">
                  <h4 className="text-xs font-semibold text-slate-800">
                    Điểm nhấn kỹ thuật di động:
                  </h4>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {activeTemplate.highlights.map((item, idx) => (
                      <li key={idx}>
                        <span aria-hidden="true" className="mr-2 text-slate-400">
                          —
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <CodeViewer
                fileName={activeTemplate.fileName}
                code={activeTemplate.code}
                onInspectInAnalyzer={onInspectInAnalyzer}
                maxHeightClass="max-h-[540px]"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
