import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Play,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  ArchitectMode,
  GeneratedHistoryItem,
  StaticAnalysisReport,
} from "../types/unity";
import { ARCHITECT_PRESETS, UNOPTIMIZED_SAMPLE_CODE } from "../data/unityTemplates";
import {
  analyzeUnityCSharp,
  extractClassName,
  extractCodeAndNotes,
} from "../utils/unityAnalyzer";
import { CodeViewer } from "./CodeViewer";

interface ArchitectWorkspaceProps {
  activeCode: string;
  activeNotes: string;
  onUpdateCodeAndNotes: (code: string, notes: string) => void;
  onInspectInAnalyzer: (code: string) => void;
  history: GeneratedHistoryItem[];
  onSaveHistory: (item: GeneratedHistoryItem) => void;
  onClearHistory: () => void;
}

const TARGET_PROFILES = [
  "Android Tầm Trung (60 FPS · Vulkan/GLES3)",
  "iOS Metal (60/120 FPS · ProMotion)",
  "Thiết Bị Cấu Hình Thấp (30 FPS · 2GB RAM)",
];

const SUBSYSTEMS = [
  "Gameplay & Điều Khiển",
  "URP Material & Shader",
  "Vật Lý & Va Chạm",
  "Object Pool & Bộ Nhớ",
  "Camera 3D & Giao Diện",
];

export const ArchitectWorkspace: React.FC<ArchitectWorkspaceProps> = ({
  activeCode,
  activeNotes,
  onUpdateCodeAndNotes,
  onInspectInAnalyzer,
  history,
  onSaveHistory,
  onClearHistory,
}) => {
  const [mode, setMode] = useState<ArchitectMode>(ArchitectMode.Generate);
  const [targetProfile, setTargetProfile] = useState<string>(TARGET_PROFILES[0]);
  const [subsystem, setSubsystem] = useState<string>(SUBSYSTEMS[0]);
  const [promptInput, setPromptInput] = useState<string>(
    ARCHITECT_PRESETS[0].prompt
  );
  const [sourceToOptimize, setSourceToOptimize] = useState<string>("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

  const report: StaticAnalysisReport = analyzeUnityCSharp(activeCode);
  const currentFileName = `${report.className}.cs`;

  const handleSelectPreset = (presetId: string) => {
    const preset = ARCHITECT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setMode(ArchitectMode.Generate);
    setPromptInput(preset.prompt);
    setSubsystem(preset.subsystem);
    setTargetProfile(preset.targetProfile);
    setValidationError(null);
    setApiError(null);
  };

  const handleLoadSampleBadCode = () => {
    setMode(ArchitectMode.Optimize);
    setSourceToOptimize(UNOPTIMIZED_SAMPLE_CODE);
    setValidationError(null);
    setApiError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setApiError(null);

    if (mode === ArchitectMode.Generate && !promptInput.trim()) {
      setValidationError(
        "Vui lòng nhập mô tả chức năng C# Unity 3D cần xây dựng trước khi thực thi."
      );
      return;
    }

    if (mode === ArchitectMode.Optimize && !sourceToOptimize.trim()) {
      setValidationError(
        "Vui lòng dán đoạn code C# gốc cần tối ưu hóa trước khi thực thi."
      );
      return;
    }

    setIsStreaming(true);
    let fullText = "";

    try {
      const response = await fetch("/api/unity/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          prompt: promptInput,
          sourceCode: sourceToOptimize,
          targetProfile,
          subsystem,
        }),
      });

      if (!response.ok) {
        const errPayload = await response.json().catch(() => null);
        throw new Error(
          errPayload?.error || `Máy chủ trả về mã lỗi ${response.status}.`
        );
      }

      if (!response.body) {
        throw new Error("Không nhận được luồng dữ liệu phản hồi từ máy chủ.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let sseBuffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        sseBuffer += decoder.decode(value, { stream: true });
        const events = sseBuffer.split("\n\n");
        sseBuffer = events.pop() ?? "";

        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith("data:")) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;

          const parsed = JSON.parse(jsonStr) as {
            text?: string;
            done?: boolean;
            error?: string;
          };

          if (parsed.error) {
            throw new Error(parsed.error);
          }

          if (parsed.text) {
            fullText += parsed.text;
            const extracted = extractCodeAndNotes(fullText);
            if (extracted.code) {
              onUpdateCodeAndNotes(extracted.code, extracted.notes);
            }
          }
        }
      }

      const finalExtracted = extractCodeAndNotes(fullText);
      if (finalExtracted.code) {
        onUpdateCodeAndNotes(finalExtracted.code, finalExtracted.notes);
        const clsName = extractClassName(finalExtracted.code);
        onSaveHistory({
          id: `hist-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          mode,
          title:
            mode === ArchitectMode.Generate
              ? promptInput.trim().slice(0, 68)
              : `Tối ưu lớp ${clsName}`,
          fileName: `${clsName}.cs`,
          targetProfile,
          subsystem,
          code: finalExtracted.code,
          notes: finalExtracted.notes,
        });
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi kết nối khi sinh mã C#.";
      setApiError(msg);
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Main 2-column Engineering Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left Column: Specification & Prompt Controls */}
        <section
          aria-labelledby="spec-panel-heading"
          className="xl:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-6"
        >
          <div className="space-y-1">
            <h2
              id="spec-panel-heading"
              className="text-base font-semibold text-slate-900"
            >
              01. Đặc tả kỹ thuật C# & URP
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Mọi mã nguồn sinh ra tuân thủ nghiêm ngặt Zero-GC trong vòng lặp
              khung hình, tương thích URP SRP Batcher và chú thích tiếng Việt
              chi tiết.
            </p>
          </div>

          {/* Segmented Mode Control */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Chế độ làm việc
            </span>
            <div
              role="group"
              aria-label="Chế độ kiến trúc C#"
              className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg"
            >
              <button
                type="button"
                onClick={() => {
                  setMode(ArchitectMode.Generate);
                  setValidationError(null);
                }}
                className={`py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mode === ArchitectMode.Generate
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Viết Script Mới
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode(ArchitectMode.Optimize);
                  setValidationError(null);
                }}
                className={`py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mode === ArchitectMode.Optimize
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Tối Ưu Code Cũ
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="target-profile-select"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Cấu hình di động mục tiêu
                </label>
                <select
                  id="target-profile-select"
                  value={targetProfile}
                  onChange={(e) => setTargetProfile(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-sky-600"
                >
                  {TARGET_PROFILES.map((profile) => (
                    <option key={profile} value={profile}>
                      {profile}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="subsystem-select"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Phân hệ Unity 3D
                </label>
                <select
                  id="subsystem-select"
                  value={subsystem}
                  onChange={(e) => setSubsystem(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-sky-600"
                >
                  {SUBSYSTEMS.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {mode === ArchitectMode.Generate ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="csharp-prompt-input"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Mô tả hành vi hoặc hệ thống 3D cần lập trình
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setPromptInput("");
                      setValidationError(null);
                    }}
                    className="text-xs text-slate-500 hover:text-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    Xóa nội dung
                  </button>
                </div>

                <textarea
                  id="csharp-prompt-input"
                  rows={5}
                  value={promptInput}
                  onChange={(e) => {
                    setPromptInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Ví dụ: Viết hệ thống quản lý quái vật bay theo đàn (Boids 3D) tối ưu cho 50 cá thể trên Android tầm trung, không dùng Rigidbody..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 leading-relaxed"
                />

                {/* Quick Presets */}
                <div className="space-y-2 pt-1">
                  <span className="block text-xs font-medium text-slate-600">
                    Mẫu yêu cầu thực tế (chọn nhanh):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ARCHITECT_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.id)}
                        className="px-2.5 py-1.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors text-left"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="csharp-optimize-input"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Mã nguồn C# gốc cần tối ưu cho Android/iOS & URP
                  </label>
                  <button
                    type="button"
                    onClick={handleLoadSampleBadCode}
                    className="text-xs font-medium text-sky-700 hover:text-sky-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    Nạp code mẫu chưa tối ưu
                  </button>
                </div>

                <textarea
                  id="csharp-optimize-input"
                  rows={8}
                  value={sourceToOptimize}
                  onChange={(e) => {
                    setSourceToOptimize(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  spellCheck={false}
                  placeholder="Dán lớp MonoBehaviour C# cần khử GC Alloc, sửa lỗi .material hoặc chuyển sang chuẩn URP tại đây..."
                  className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 leading-relaxed"
                />

                <div>
                  <label
                    htmlFor="optimize-extra-note"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Ghi chú bổ sung (tùy chọn)
                  </label>
                  <input
                    id="optimize-extra-note"
                    type="text"
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    placeholder="Ví dụ: Giữ nguyên tên hàm public để không gãy Prefab cũ"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                  />
                </div>
              </div>
            )}

            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800"
              >
                <AlertCircle
                  className="w-4 h-4 text-red-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{validationError}</span>
              </div>
            )}

            {apiError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900"
              >
                <AlertCircle
                  className="w-4 h-4 text-amber-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{apiError}</span>
              </div>
            )}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isStreaming}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {isStreaming ? (
                  <>
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Đang biên dịch giải pháp C#...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {mode === ArchitectMode.Generate
                        ? "Tạo Script C#"
                        : "Tối Ưu Script C#"}
                    </span>
                  </>
                )}
              </button>

              {mode === ArchitectMode.Optimize && sourceToOptimize && (
                <button
                  type="button"
                  onClick={() => setSourceToOptimize("")}
                  aria-label="Đặt lại khung nhập code gốc"
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Xóa mã</span>
                </button>
              )}
            </div>
          </form>

          {/* Session History */}
          <div className="pt-5 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-800">
                Lịch sử phiên thiết kế ({history.length})
              </h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 transition-colors whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Xóa lịch sử</span>
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                Các script C# bạn tạo hoặc tối ưu trong phiên này sẽ được lưu
                tại đây để tra cứu và so sánh nhanh.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-md overflow-hidden">
                {history.slice(0, 5).map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateCodeAndNotes(item.code, item.notes)
                      }
                      className="w-full px-3 py-2.5 text-left hover:bg-slate-50 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-900 truncate">
                          {item.fileName}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {item.title}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {item.timestamp}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Right Column: Live C# Code Output & Verification Strip */}
        <section
          aria-labelledby="output-panel-heading"
          className="xl:col-span-7 space-y-5"
        >
          {/* Compact Quantitative Audit Strip (No pills, clean unboxed inline metrics) */}
          <div className="bg-white border border-slate-200 rounded-lg px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <h2
                id="output-panel-heading"
                className="text-base font-semibold text-slate-900"
              >
                02. Mã nguồn C# chuẩn Mobile URP
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="font-mono font-medium text-slate-800">
                  {currentFileName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {report.vietnameseCommentLines} dòng chú thích tiếng Việt (
                  {report.commentCoveragePercent}%)
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {report.isZeroGcLoop
                    ? "Đạt Zero-GC vòng lặp"
                    : "Cần rà soát GC Alloc"}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {report.isSrpBatcherFriendly
                    ? "Tương thích URP Batching"
                    : "Cảnh báo Material URP"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium shrink-0">
              {report.issues.length === 0 ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>0 cảnh báo hiệu năng</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onInspectInAnalyzer(activeCode)}
                  className="inline-flex items-center gap-1.5 text-amber-700 hover:underline"
                >
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                  <span className="tabular-nums">
                    Xem {report.issues.length} điểm cần lưu ý
                  </span>
                </button>
              )}
            </div>
          </div>

          <CodeViewer
            fileName={currentFileName}
            code={activeCode}
            editable={true}
            onChangeCode={(next) => onUpdateCodeAndNotes(next, activeNotes)}
            onInspectInAnalyzer={onInspectInAnalyzer}
            isStreaming={isStreaming}
            maxHeightClass="max-h-[600px]"
          />

          {/* Optimization Notes / Checklist */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Ghi chú kỹ thuật & Tiêu chuẩn tối ưu đã kiểm chứng
            </h3>

            {activeNotes ? (
              <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line font-sans">
                {activeNotes}
              </div>
            ) : (
              <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                {report.passedChecks.map((check, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{check}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
