import React, { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  FolderGit2,
  Info,
  Loader2,
  Upload,
  Wand2,
} from "lucide-react";
import { IssueSeverity } from "../types/unity";
import { UNOPTIMIZED_SAMPLE_CODE, UNITY_TEMPLATES } from "../data/unityTemplates";
import {
  analyzeUnityCSharp,
  extractCodeAndNotes,
  isUnitySolutionContent,
  parseUnitySolutionFile,
} from "../utils/unityAnalyzer";
import { CodeViewer } from "./CodeViewer";

interface StaticAnalyzerViewProps {
  code: string;
  onChangeCode: (nextCode: string) => void;
}

export const StaticAnalyzerView: React.FC<StaticAnalyzerViewProps> = ({
  code,
  onChangeCode,
}) => {
  const [severityFilter, setSeverityFilter] = useState<"all" | IssueSeverity>(
    "all"
  );
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isAiRefactoring, setIsAiRefactoring] = useState(false);
  const [refactorError, setRefactorError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isSlnContent = useMemo(() => isUnitySolutionContent(code), [code]);
  const slnReport = useMemo(
    () => (isSlnContent ? parseUnitySolutionFile(code) : null),
    [code, isSlnContent]
  );

  const report = useMemo(() => analyzeUnityCSharp(code), [code]);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setRefactorError(null);
      setUploadedFileName(file.name);
      onChangeCode(text);
    } catch {
      setRefactorError("Không thể đọc nội dung tệp vừa chọn. Vui lòng thử lại.");
    } finally {
      event.target.value = "";
    }
  };

  const filteredIssues = useMemo(() => {
    if (severityFilter === "all") return report.issues;
    return report.issues.filter((i) => i.severity === severityFilter);
  }, [report.issues, severityFilter]);

  const criticalCount = report.issues.filter(
    (i) => i.severity === IssueSeverity.Critical
  ).length;
  const warningCount = report.issues.filter(
    (i) => i.severity === IssueSeverity.Warning
  ).length;

  const handleAutoRefactorWithAi = async () => {
    if (!code.trim()) {
      setRefactorError("Vui lòng nhập mã C# trước khi chạy tối ưu tự động.");
      return;
    }

    setRefactorError(null);
    setIsAiRefactoring(true);
    let accumulated = "";

    try {
      const response = await fetch("/api/unity/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "optimize",
          sourceCode: code,
          targetProfile: "Android Tầm Trung (60 FPS · Vulkan/GLES3)",
          subsystem: "Toàn bộ vòng đời & URP Batching",
          prompt:
            "Khắc phục triệt để tất cả các cảnh báo GC Alloc, vật lý NonAlloc, truy cập Material chuẩn URP và bổ sung chú thích tiếng Việt đầy đủ.",
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(
          payload?.error || `Không thể thực thi tối ưu (Mã ${response.status}).`
        );
      }

      if (!response.body) {
        throw new Error("Không nhận được phản hồi từ máy chủ.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let sseBuf = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        sseBuf += decoder.decode(value, { stream: true });
        const chunks = sseBuf.split("\n\n");
        sseBuf = chunks.pop() ?? "";

        for (const chunk of chunks) {
          const line = chunk.trim();
          if (!line.startsWith("data:")) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          const parsed = JSON.parse(jsonStr) as {
            text?: string;
            error?: string;
          };
          if (parsed.error) throw new Error(parsed.error);
          if (parsed.text) {
            accumulated += parsed.text;
            const extracted = extractCodeAndNotes(accumulated);
            if (extracted.code) {
              onChangeCode(extracted.code);
            }
          }
        }
      }
    } catch (err: unknown) {
      setRefactorError(
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi tự động tối ưu mã C#."
      );
    } finally {
      setIsAiRefactoring(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Metric Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              Trình kiểm định hiệu năng tĩnh C# cho Android/iOS & URP
            </h2>
            <p className="text-xs text-slate-600">
              Rà soát tức thì 12 mẫu lỗi gây tụt FPS trên thiết bị di động: GC
              Allocation trong Update, vật lý cấp phát mảng, rò rỉ Material URP
              và độ phủ chú thích tiếng Việt.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".cs,.sln,.txt,.shader,.hlsl"
              onChange={handleFileUpload}
              className="sr-only"
              aria-label="Chọn tệp .cs hoặc .sln từ máy tính"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Nạp tệp .cs / .sln</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRefactorError(null);
                setUploadedFileName(null);
                onChangeCode(UNOPTIMIZED_SAMPLE_CODE);
              }}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Nạp ví dụ code chưa tối ưu
            </button>

            <button
              type="button"
              onClick={() => {
                setRefactorError(null);
                setUploadedFileName(null);
                onChangeCode(UNITY_TEMPLATES[0].code);
              }}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Nạp code chuẩn đối chứng
            </button>

            <button
              type="button"
              onClick={handleAutoRefactorWithAi}
              disabled={isAiRefactoring || !code.trim() || isSlnContent}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {isAiRefactoring ? (
                <>
                  <Loader2
                    className="w-3.5 h-3.5 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Đang tối ưu C#...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tối ưu tự động bằng AI</span>
                </>
              )}
            </button>
          </div>
        </div>

        {refactorError && (
          <div
            role="alert"
            className="flex items-start gap-2 p-3 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900"
          >
            <AlertCircle
              className="w-4 h-4 text-amber-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>{refactorError}</span>
          </div>
        )}

        {/* Structured Metric Grid with Hairline Dividers */}
        {slnReport ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-slate-200 pt-4 gap-6">
            <div>
              <p className="text-xs text-slate-500">Loại tệp đang kiểm tra</p>
              <p className="mt-1 text-sm font-semibold text-amber-700 pt-1">
                Visual Studio Solution (.sln)
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Số Assembly (.csproj)</p>
              <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900">
                {slnReport.projects.length}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Cấu trúc Assembly Runtime</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 pt-1">
                {slnReport.usesMonolithicAssemblyOnly
                  ? "Đơn khối (Assembly-CSharp)"
                  : "Đã phân tách (.asmdef)"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Mã nguồn C# (.cs)</p>
              <p className="mt-1 text-sm font-semibold text-slate-700 pt-1">
                Chưa có trong tệp .sln
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-slate-200 pt-4 gap-6">
            <div>
              <p className="text-xs text-slate-500">Lỗi nghiêm trọng (Critical)</p>
              <p
                className={`mt-1 text-xl font-semibold font-mono tabular-nums ${
                  criticalCount > 0 ? "text-red-600" : "text-emerald-700"
                }`}
              >
                {criticalCount}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Cảnh báo hiệu năng (Warning)</p>
              <p
                className={`mt-1 text-xl font-semibold font-mono tabular-nums ${
                  warningCount > 0 ? "text-amber-600" : "text-slate-900"
                }`}
              >
                {warningCount}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Tương thích URP Batching</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 pt-1">
                {report.isSrpBatcherFriendly ? "Đạt chuẩn URP" : "Vi phạm .material / RP cũ"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Mật độ chú thích tiếng Việt</p>
              <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900">
                {report.vietnameseCommentLines} dòng ({report.commentCoveragePercent}%)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Split Workspace: Editable C# Input & Diagnostic Findings Table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-6 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 truncate">
              Mã nguồn đang kiểm định
            </h3>
            <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
              Bấm &ldquo;Sửa mã&rdquo; để dán code riêng
            </span>
          </div>

          <CodeViewer
            fileName={
              uploadedFileName ??
              (isSlnContent ? "UnityProject.sln" : `${report.className}.cs`)
            }
            code={code}
            editable={true}
            onChangeCode={onChangeCode}
            isStreaming={isAiRefactoring}
            maxHeightClass="max-h-[560px]"
          />
        </div>

        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-lg overflow-hidden">
          {slnReport ? (
            <div className="p-5 space-y-5">
              <div className="flex items-start gap-3">
                <FolderGit2
                  className="w-5 h-5 text-amber-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Phân tích cấu trúc tệp Visual Studio Solution (.sln)
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Đây là tệp chỉ mục dự án Visual Studio ({slnReport.visualStudioVersion}, Format{" "}
                    {slnReport.formatVersion}). Tệp .sln không chứa mã nguồn C# hay thiết lập URP để đo GC Alloc.
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4 space-y-2">
                <h4 className="text-xs font-semibold text-slate-800">
                  Danh sách Assembly tham chiếu ({slnReport.projects.length})
                </h4>
                <ul className="divide-y divide-slate-100 border border-slate-200 rounded-md">
                  {slnReport.projects.map((proj) => (
                    <li
                      key={proj.projectGuid}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-medium text-slate-900 truncate">
                          {proj.name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500 truncate">
                          {proj.csprojPath}
                        </p>
                      </div>
                      <span className="text-[11px] text-slate-600 whitespace-nowrap shrink-0">
                        {proj.isEditorAssembly ? "Editor Only" : "Runtime (Android/iOS)"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-200 pt-4 space-y-2">
                <h4 className="text-xs font-semibold text-slate-800">
                  Khuyến nghị kiểm định tiếp theo
                </h4>
                <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                  {slnReport.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <AlertTriangle
                        className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <>
              <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  Danh sách chẩn đoán kỹ thuật ({filteredIssues.length})
                </h3>

            <div
              role="group"
              aria-label="Lọc mức độ cảnh báo"
              className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md"
            >
              <button
                type="button"
                onClick={() => setSeverityFilter("all")}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  severityFilter === "all"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Tất cả ({report.issues.length})
              </button>
              <button
                type="button"
                onClick={() => setSeverityFilter(IssueSeverity.Critical)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  severityFilter === IssueSeverity.Critical
                    ? "bg-white text-red-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Nghiêm trọng ({criticalCount})
              </button>
              <button
                type="button"
                onClick={() => setSeverityFilter(IssueSeverity.Warning)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  severityFilter === IssueSeverity.Warning
                    ? "bg-white text-amber-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Cảnh báo ({warningCount})
              </button>
            </div>
          </div>

          {filteredIssues.length === 0 ? (
            <div className="p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-emerald-700">
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <p className="text-sm font-semibold">
                  Mã nguồn đạt tiêu chuẩn tối ưu di động & URP!
                </p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Không phát hiện lỗi cấp phát bộ nhớ rác, truy vấn vật lý cấp
                phát mảng hay vi phạm gom nhóm vẽ URP trong bộ lọc hiện tại.
              </p>

              {report.passedChecks.length > 0 && (
                <ul className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-700">
                  {report.passedChecks.map((chk, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{chk}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-200 max-h-[560px] overflow-y-auto">
              {filteredIssues.map((issue) => (
                <div key={issue.id} className="p-4 hover:bg-slate-50/70 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-medium">
                      {issue.severity === IssueSeverity.Critical ? (
                        <span className="inline-flex items-center gap-1 text-red-700">
                          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Nghiêm trọng</span>
                        </span>
                      ) : issue.severity === IssueSeverity.Warning ? (
                        <span className="inline-flex items-center gap-1 text-amber-700">
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Cảnh báo</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-sky-700">
                          <Info className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Gợi ý</span>
                        </span>
                      )}
                      <span className="text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-slate-600">
                        {issue.ruleCode}
                      </span>
                      <span className="text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-500">{issue.category}</span>
                    </div>

                    <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                      Dòng {issue.line}
                    </span>
                  </div>

                  <h4 className="text-sm font-semibold text-slate-900">
                    {issue.title}
                  </h4>

                  {issue.snippet && (
                    <pre className="px-3 py-1.5 bg-slate-900 text-slate-100 rounded text-xs font-mono overflow-x-auto">
                      <code>{issue.snippet}</code>
                    </pre>
                  )}

                  <p className="text-xs text-slate-600 leading-relaxed">
                    <strong className="font-medium text-slate-800">
                      Nguyên nhân:{" "}
                    </strong>
                    {issue.explanation}
                  </p>

                  <p className="text-xs text-emerald-800 leading-relaxed">
                    <strong className="font-medium">Hướng khắc phục: </strong>
                    {issue.recommendation}
                  </p>
                </div>
              ))}
            </div>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
