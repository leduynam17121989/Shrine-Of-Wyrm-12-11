import React, { useMemo, useState } from "react";
import { Check, Copy, Download, FileCode2, ShieldCheck } from "lucide-react";
import { tokenizeCSharpLine, TokenKind } from "../utils/csharpHighlighter";

interface CodeViewerProps {
  fileName: string;
  code: string;
  editable?: boolean;
  onChangeCode?: (nextCode: string) => void;
  onInspectInAnalyzer?: (code: string) => void;
  isStreaming?: boolean;
  maxHeightClass?: string;
}

const TOKEN_STYLE_MAP: Record<TokenKind, string> = {
  comment: "text-emerald-400 italic",
  xmlDoc: "text-teal-300",
  attribute: "text-amber-300",
  preprocessor: "text-fuchsia-300",
  string: "text-amber-200",
  keyword: "text-sky-400 font-medium",
  unityType: "text-cyan-200",
  number: "text-orange-300",
  plain: "text-slate-100",
};

export const CodeViewer: React.FC<CodeViewerProps> = ({
  fileName,
  code,
  editable = false,
  onChangeCode,
  onInspectInAnalyzer,
  isStreaming = false,
  maxHeightClass = "max-h-[640px]",
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const lines = useMemo(() => code.split(/\r?\n/), [code]);
  const tokenizedLines = useMemo(
    () => lines.map((line) => tokenizeCSharpLine(line)),
    [lines]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored silently in restricted frames
    }
  };

  const displayFileName = /\.(cs|sln|shader|hlsl|txt)$/i.test(fileName)
    ? fileName
    : `${fileName}.cs`;

  const handleDownload = () => {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = displayFileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-950 text-slate-100">
      {/* Code Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileCode2 className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
          <span className="font-mono text-xs font-medium text-slate-100 truncate">
            {displayFileName}
          </span>
          <span className="text-slate-600 text-xs" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap shrink-0">
            {lines.length} dòng
          </span>
          {isStreaming && (
            <>
              <span className="text-slate-600 text-xs" aria-hidden="true">
                ·
              </span>
              <span className="text-xs text-sky-400 whitespace-nowrap shrink-0">
                Đang sinh mã C#...
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {editable && onChangeCode && (
            <button
              type="button"
              onClick={() => setIsEditMode((prev) => !prev)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                isEditMode
                  ? "bg-sky-600 text-white"
                  : "bg-slate-800 text-slate-200 hover:bg-slate-700"
              }`}
            >
              {isEditMode ? "Xem mã C#" : "Sửa mã"}
            </button>
          )}

          {onInspectInAnalyzer && (
            <button
              type="button"
              onClick={() => onInspectInAnalyzer(code)}
              disabled={!code.trim() || isStreaming}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Kiểm định</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            disabled={!code.trim()}
            aria-label={`Sao chép mã nguồn ${fileName}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sao chép</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!code.trim() || isStreaming}
            aria-label={`Tải tệp ${displayFileName}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-sky-600 text-white hover:bg-sky-500 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Tải {displayFileName.slice(displayFileName.lastIndexOf("."))}
            </span>
          </button>
        </div>
      </div>

      {/* Code Body */}
      {editable && isEditMode && onChangeCode ? (
        <div className="p-0">
          <label htmlFor={`editor-${fileName}`} className="sr-only">
            Trình soạn thảo mã C# {fileName}
          </label>
          <textarea
            id={`editor-${fileName}`}
            value={code}
            onChange={(e) => onChangeCode(e.target.value)}
            spellCheck={false}
            rows={22}
            className="w-full p-4 bg-slate-950 text-slate-100 font-mono text-[13px] leading-6 focus:outline-none resize-y"
          />
        </div>
      ) : (
        <div className={`overflow-auto ${maxHeightClass}`}>
          <pre className="py-3 text-[13px] leading-6 font-mono tabular-nums">
            <code>
              {tokenizedLines.map((tokens, idx) => (
                <div
                  key={idx}
                  className="flex hover:bg-slate-900/70 px-4 transition-colors"
                >
                  <span
                    aria-hidden="true"
                    className="select-none w-10 pr-4 text-right text-slate-500 shrink-0 tabular-nums"
                  >
                    {idx + 1}
                  </span>
                  <span className="whitespace-pre flex-1">
                    {tokens.length === 0 ? (
                      "\u00A0"
                    ) : (
                      tokens.map((tok, tIdx) => (
                        <span key={tIdx} className={TOKEN_STYLE_MAP[tok.kind]}>
                          {tok.value}
                        </span>
                      ))
                    )}
                  </span>
                </div>
              ))}
            </code>
          </pre>
        </div>
      )}
    </div>
  );
};
