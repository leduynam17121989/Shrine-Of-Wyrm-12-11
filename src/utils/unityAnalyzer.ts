import {
  DiagnosticIssue,
  IssueCategory,
  IssueSeverity,
  StaticAnalysisReport,
  UnitySolutionProject,
  UnitySolutionReport,
} from "../types/unity";

const VIETNAMESE_CHAR_REGEX =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;

export function extractClassName(code: string): string {
  const classMatch = code.match(/\b(?:class|struct|interface)\s+([A-Za-z_][A-Za-z0-9_]*)/);
  if (classMatch?.[1]) {
    return classMatch[1];
  }
  const shaderMatch = code.match(/Shader\s+"[^"]*\/([A-Za-z0-9_]+)"/);
  if (shaderMatch?.[1]) {
    return shaderMatch[1];
  }
  return "UnityMobileScript";
}

export function extractCodeAndNotes(rawResponse: string): {
  code: string;
  notes: string;
} {
  const trimmed = rawResponse.trim();
  if (!trimmed) {
    return { code: "", notes: "" };
  }

  const fenceRegex = /```(?:csharp|cs|hlsl|shader)?\s*\n([\s\S]*?)```/i;
  const match = trimmed.match(fenceRegex);

  if (match && match[1]) {
    const code = match[1].trim();
    const notes = trimmed.replace(fenceRegex, "").trim();
    return { code, notes };
  }

  // Handle partial streaming fence when ```csharp has opened but not closed yet
  const openFenceIndex = trimmed.search(/```(?:csharp|cs|hlsl|shader)?/i);
  if (openFenceIndex !== -1) {
    const afterFence = trimmed
      .slice(openFenceIndex)
      .replace(/^```(?:csharp|cs|hlsl|shader)?\s*\n?/i, "");
    const beforeFence = trimmed.slice(0, openFenceIndex).trim();
    return { code: afterFence, notes: beforeFence };
  }

  return { code: trimmed, notes: "" };
}

interface StrippedLine {
  lineNumber: number;
  raw: string;
  codeOnly: string;
  codeNoStrings: string;
  commentOnly: string;
}

function splitCodeAndComments(source: string): StrippedLine[] {
  const rawLines = source.split(/\r?\n/);
  const result: StrippedLine[] = [];
  let inBlockComment = false;

  for (let idx = 0; idx < rawLines.length; idx++) {
    const raw = rawLines[idx];
    let codeBuf = "";
    let codeNoStringsBuf = "";
    let commentBuf = "";
    let inString = false;
    let i = 0;

    while (i < raw.length) {
      if (inBlockComment) {
        const endIdx = raw.indexOf("*/", i);
        if (endIdx === -1) {
          commentBuf += raw.slice(i);
          i = raw.length;
        } else {
          commentBuf += raw.slice(i, endIdx + 2);
          inBlockComment = false;
          i = endIdx + 2;
        }
        continue;
      }

      const ch = raw[i];
      const next = raw[i + 1];

      if (inString) {
        codeBuf += ch;
        if (ch === "\\" && i + 1 < raw.length) {
          codeBuf += raw[i + 1];
          i += 2;
          continue;
        }
        if (ch === '"') {
          codeNoStringsBuf += '"';
          inString = false;
        }
        i++;
        continue;
      }

      if (ch === '"') {
        inString = true;
        codeBuf += ch;
        codeNoStringsBuf += '"';
        i++;
        continue;
      }

      if (ch === "/" && next === "/") {
        commentBuf += raw.slice(i);
        break;
      }

      if (ch === "/" && next === "*") {
        inBlockComment = true;
        commentBuf += "/*";
        i += 2;
        continue;
      }

      codeBuf += ch;
      codeNoStringsBuf += ch;
      i++;
    }

    result.push({
      lineNumber: idx + 1,
      raw,
      codeOnly: codeBuf.trim(),
      codeNoStrings: codeNoStringsBuf.trim(),
      commentOnly: commentBuf.trim(),
    });
  }

  return result;
}

export function analyzeUnityCSharp(sourceCode: string): StaticAnalysisReport {
  const lines = splitCodeAndComments(sourceCode);
  const issues: DiagnosticIssue[] = [];
  const passedChecks: string[] = [];

  let codeLines = 0;
  let commentLines = 0;
  let vietnameseCommentLines = 0;

  // Track frame-loop method scopes (Update, LateUpdate, FixedUpdate)
  let inHotLoop = false;
  let hotLoopBraceDepth = 0;
  let pendingHotLoopOpen = false;
  let braceDepth = 0;

  let hasPropertyToId = false;
  let hasNonAllocPhysics = false;
  let hasSqrMagnitude = false;
  let hasAwakeCaching = false;

  const pushIssue = (issue: Omit<DiagnosticIssue, "id">) => {
    issues.push({
      ...issue,
      id: `${issue.ruleCode}-L${issue.line}-${issues.length + 1}`,
    });
  };

  for (let i = 0; i < lines.length; i++) {
    const { lineNumber, raw, codeOnly, codeNoStrings, commentOnly } = lines[i];

    if (codeOnly.length > 0) {
      codeLines++;
    }
    if (commentOnly.length > 0) {
      commentLines++;
      if (VIETNAMESE_CHAR_REGEX.test(commentOnly)) {
        vietnameseCommentLines++;
      }
    }

    if (!codeOnly) {
      continue;
    }

    // Detect hot-loop method signature
    if (/\bvoid\s+(Update|FixedUpdate|LateUpdate)\s*\(/.test(codeNoStrings)) {
      pendingHotLoopOpen = true;
    }

    if (/\bvoid\s+Awake\s*\(/.test(codeNoStrings)) {
      hasAwakeCaching = true;
    }

    // Count braces on this line (ignoring braces inside string literals)
    let openBraces = 0;
    let closeBraces = 0;
    for (const ch of codeNoStrings) {
      if (ch === "{") openBraces++;
      if (ch === "}") closeBraces++;
    }

    const prevDepth = braceDepth;
    braceDepth += openBraces - closeBraces;

    if (pendingHotLoopOpen && openBraces > 0) {
      inHotLoop = true;
      hotLoopBraceDepth = prevDepth + 1;
      pendingHotLoopOpen = false;
      if (braceDepth < hotLoopBraceDepth) {
        inHotLoop = false;
      }
    } else if (inHotLoop && braceDepth < hotLoopBraceDepth) {
      inHotLoop = false;
    }

    // Positive pattern tracking
    if (/\bShader\.PropertyToID\s*\(/.test(codeNoStrings)) {
      hasPropertyToId = true;
    }
    if (/\bPhysics\.\w+NonAlloc\s*\(/.test(codeNoStrings)) {
      hasNonAllocPhysics = true;
    }
    if (/\bsqrMagnitude\b/.test(codeNoStrings)) {
      hasSqrMagnitude = true;
    }

    // Rule MEM-01: Camera.main inside hot loop (or warn outside Awake/Start)
    if (/\bCamera\.main\b/.test(codeNoStrings)) {
      pushIssue({
        ruleCode: "MEM-01",
        title: inHotLoop
          ? "Gọi Camera.main trực tiếp trong vòng lặp khung hình"
          : "Truy cập Camera.main chưa cache cố định",
        severity: inHotLoop ? IssueSeverity.Critical : IssueSeverity.Warning,
        category: IssueCategory.MemoryGC,
        line: lineNumber,
        snippet: raw.trim(),
        explanation:
          "Truy vấn Camera.main lặp lại mỗi khung hình gây chi phí tra cứu nội bộ C++ sang C# không cần thiết trên CPU di động.",
        recommendation:
          "Lưu tham chiếu Camera vào biến private Transform hoặc Camera trong Awake() và tái sử dụng.",
      });
    }

    // Rule MEM-02: GetComponent / Find / FindObjectOfType inside hot loop
    if (
      inHotLoop &&
      /\b(GetComponent|GetComponentsInChildren|GetComponentInParent|FindObjectOfType|FindObjectsOfType|GameObject\.Find|FindWithTag)\b/.test(
        codeNoStrings
      )
    ) {
      pushIssue({
        ruleCode: "MEM-02",
        title: "Tra cứu Component / GameObject trong Update()",
        severity: IssueSeverity.Critical,
        category: IssueCategory.MemoryGC,
        line: lineNumber,
        snippet: raw.trim(),
        explanation:
          "Gọi GetComponent hoặc Find mỗi khung hình tiêu tốn chu kỳ CPU lớn và dễ cấp phát mảng tạm gây giật khung hình trên Android/iOS.",
        recommendation:
          "Cache toàn bộ tham chiếu Component trong Awake() hoặc truyền qua [SerializeField] từ Inspector.",
      });
    }

    // Rule MEM-03: Allocating Physics queries instead of NonAlloc
    if (
      /\bPhysics\.(RaycastAll|OverlapSphere|SphereCastAll|BoxCastAll|OverlapBox|CapsuleCastAll|OverlapCapsule)\s*\(/.test(
        codeNoStrings
      )
    ) {
      pushIssue({
        ruleCode: "MEM-03",
        title: "Truy vấn vật lý cấp phát mảng mới trên Heap (GC Alloc)",
        severity: IssueSeverity.Critical,
        category: IssueCategory.PhysicsCpu,
        line: lineNumber,
        snippet: raw.trim(),
        explanation:
          "Các hàm OverlapSphere / RaycastAll luôn tạo mới mảng Collider[] hoặc RaycastHit[] mỗi lần gọi, kích hoạt Garbage Collector gây khựng hình.",
        recommendation:
          "Chuyển sang Physics.OverlapSphereNonAlloc / Physics.RaycastNonAlloc với mảng cấp phát sẵn một lần duy nhất.",
      });
    }

    // Rule MEM-04: LINQ usage on mobile
    if (
      /\busing\s+System\.Linq\b/.test(codeNoStrings) ||
      /\.(Where|Select|OrderBy|OrderByDescending|ToList|ToArray|FirstOrDefault)\s*\(/.test(
        codeNoStrings
      )
    ) {
      pushIssue({
        ruleCode: "MEM-04",
        title: "Sử dụng LINQ gây cấp phát bộ nhớ ngầm trên IL2CPP",
        severity: IssueSeverity.Warning,
        category: IssueCategory.MemoryGC,
        line: lineNumber,
        snippet: raw.trim(),
        explanation:
          "LINQ tạo đối tượng Enumerator và Closure trên Heap, đồng thời làm tăng kích thước nhị phân AOT/IL2CPP trên iOS và Android.",
        recommendation:
          "Thay thế bằng vòng lặp for chuẩn với danh sách List<T> hoặc mảng cố định đã cấp phát trước.",
      });
    }

    // Rule MEM-05: Instantiate / Destroy inside hot loop
    if (inHotLoop && /\b(Instantiate|Destroy)\s*\(/.test(codeNoStrings)) {
      pushIssue({
        ruleCode: "MEM-05",
        title: "Khởi tạo hoặc hủy GameObject trực tiếp trong vòng lặp nóng",
        severity: IssueSeverity.Critical,
        category: IssueCategory.MemoryGC,
        line: lineNumber,
        snippet: raw.trim(),
        explanation:
          "Gọi Instantiate/Destroy liên tục làm phân mảnh bộ nhớ và gây spike CPU/GC rõ rệt trên thiết bị di động tầm trung.",
        recommendation:
          "Áp dụng mẫu thiết kế Object Pool (Pre-warm trong cảnh tải) và bật/tắt trạng thái bằng SetActive.",
      });
    }

    // Rule MEM-06: new WaitForSeconds allocation
    if (/\byield\s+return\s+new\s+WaitForSeconds(Realtime)?\s*\(/.test(codeNoStrings)) {
      pushIssue({
        ruleCode: "MEM-06",
        title: "Khởi tạo mới đối tượng WaitForSeconds mỗi chu kỳ Coroutine",
        severity: IssueSeverity.Warning,
        category: IssueCategory.MemoryGC,
        line: lineNumber,
        snippet: raw.trim(),
        explanation:
          "Mỗi lệnh 'new WaitForSeconds' trong vòng lặp Coroutine tạo rác bộ nhớ không cần thiết.",
        recommendation:
          "Khai báo static readonly hoặc trường cache sẵn đối tượng WaitForSeconds ở cấp lớp.",
      });
    }

    // Rule URP-01: Accessing renderer.material instead of sharedMaterial / MaterialPropertyBlock
    if (/(?<!shared)\.material\b\s*(\.|=)/.test(codeNoStrings)) {
      pushIssue({
        ruleCode: "URP-01",
        title: "Truy cập .material trực tiếp gây nhân bản Material & vỡ Batching",
        severity: IssueSeverity.Critical,
        category: IssueCategory.UrpBatching,
        line: lineNumber,
        snippet: raw.trim(),
        explanation:
          "Gọi renderer.material tự động nhân bản một bản sao Material mới trong RAM (dễ rò rỉ bộ nhớ nếu không hủy) và làm tăng SetPass Call trên URP.",
        recommendation:
          "Sử dụng sharedMaterial cho thay đổi dùng chung hoặc MaterialPropertyBlock kết hợp Shader.PropertyToID cho hiệu ứng từng đối tượng.",
      });
    }

    // Rule URP-02: String-based Shader property setter
    if (
      /\.(SetFloat|SetColor|SetVector|SetInt|SetTexture|GetFloat|GetColor)\s*\(\s*"[^"]+"/.test(
        codeOnly
      )
    ) {
      pushIssue({
        ruleCode: "URP-02",
        title: "Truyền chuỗi tên thuộc tính Shader trực tiếp thay vì ID băm",
        severity: IssueSeverity.Warning,
        category: IssueCategory.UrpBatching,
        line: lineNumber,
        snippet: raw.trim(),
        explanation:
          "Truyền chuỗi như \"_BaseColor\" bắt Unity phải băm lại chuỗi sang số nguyên mỗi lần gọi.",
        recommendation:
          "Khai báo static readonly int BaseColorId = Shader.PropertyToID(\"_BaseColor\"); và truyền ID số nguyên.",
      });
    }

    // Rule URP-03: Legacy Built-in RP APIs
    if (
      /\bvoid\s+OnRenderImage\s*\(/.test(codeNoStrings) ||
      /Shader\.Find\s*\(\s*"Standard"\s*\)/.test(codeOnly)
    ) {
      pushIssue({
        ruleCode: "URP-03",
        title: "Sử dụng API của Built-in Render Pipeline cũ không tương thích URP",
        severity: IssueSeverity.Critical,
        category: IssueCategory.UrpBatching,
        line: lineNumber,
        snippet: raw.trim(),
        explanation:
          "Hàm OnRenderImage và Shader 'Standard' thuộc Built-in RP cũ, không hoạt động hoặc gây lỗi màu hồng trên Universal Render Pipeline.",
        recommendation:
          "Chuyển sang ScriptableRendererFeature / ScriptableRenderPass và sử dụng Shader 'Universal Render Pipeline/Lit' hoặc 'Simple Lit'.",
      });
    }

    // Rule CPU-01: Vector3.Distance / Vector2.Distance
    if (/\bVector[23]\.Distance\s*\(/.test(codeNoStrings)) {
      pushIssue({
        ruleCode: "CPU-01",
        title: "Tính căn bậc hai qua Vector.Distance khi so sánh khoảng cách",
        severity: inHotLoop ? IssueSeverity.Warning : IssueSeverity.Info,
        category: IssueCategory.PhysicsCpu,
        line: lineNumber,
        snippet: raw.trim(),
        explanation:
          "Vector3.Distance thực hiện phép khai căn bậc hai (sqrt) tốn chu kỳ CPU khi kiểm tra hàng chục thực thể mỗi khung hình.",
        recommendation:
          "Dùng (targetPos - currentPos).sqrMagnitude < radius * radius để so sánh bình phương khoảng cách.",
      });
    }

    // Rule CPU-02: OnGUI on mobile
    if (/\bvoid\s+OnGUI\s*\(/.test(codeNoStrings)) {
      pushIssue({
        ruleCode: "CPU-02",
        title: "Sử dụng OnGUI (IMGUI) gây tốn Draw Call và GC trên di động",
        severity: IssueSeverity.Warning,
        category: IssueCategory.Lifecycle,
        line: lineNumber,
        snippet: raw.trim(),
        explanation:
          "OnGUI chạy nhiều lần mỗi khung hình, tạo cấp phát bộ nhớ lớn và không gom nhóm vẽ hiệu quả trên Android/iOS.",
        recommendation:
          "Chỉ dùng trong #if UNITY_EDITOR hoặc thay thế bằng Canvas uGUI tối ưu (tắt Raycast Target không cần thiết).",
      });
    }

    // Rule MEM-07: String concatenation inside hot loop
    if (
      inHotLoop &&
      (/\bstring\.Format\s*\(/.test(codeNoStrings) ||
        /\.(text|name)\s*=\s*[^;]*\+/.test(codeOnly) ||
        /\.(text|name)\s*=\s*\$"/.test(codeOnly))
    ) {
      pushIssue({
        ruleCode: "MEM-07",
        title: "Nối chuỗi hoặc nội suy chuỗi trực tiếp trong Update()",
        severity: IssueSeverity.Warning,
        category: IssueCategory.MemoryGC,
        line: lineNumber,
        snippet: raw.trim(),
        explanation:
          "Chuỗi (string) trong C# là bất biến; nối chuỗi mỗi khung hình tạo đối tượng mới liên tục trên Managed Heap.",
        recommendation:
          "Chỉ cập nhật UI khi giá trị thực sự thay đổi (Dirty check) và tái sử dụng StringBuilder hoặc SetText của TextMeshPro.",
      });
    }
  }

  // Detect empty Update/Start/FixedUpdate callbacks across whole source
  const emptyCallbackRegex =
    /\bvoid\s+(Update|FixedUpdate|LateUpdate|Start|Awake)\s*\(\s*\)\s*\{\s*(?:\/\/[^\n]*\s*)*\}/g;
  let emptyMatch: RegExpExecArray | null;
  while ((emptyMatch = emptyCallbackRegex.exec(sourceCode)) !== null) {
    const upToMatch = sourceCode.slice(0, emptyMatch.index);
    const lineNum = upToMatch.split(/\r?\n/).length;
    pushIssue({
      ruleCode: "LIFE-01",
      title: `Hàm vòng đời ${emptyMatch[1]}() rỗng gây chi phí Interop C++/C#`,
      severity: IssueSeverity.Info,
      category: IssueCategory.Lifecycle,
      line: lineNum,
      snippet: emptyMatch[0].replace(/\s+/g, " "),
      explanation:
        "Ngay cả khi thân hàm rỗng, Unity Engine vẫn phải thực hiện lời gọi từ tầng Native C++ sang Managed C# cho từng MonoBehaviour.",
      recommendation: `Xóa hoàn toàn hàm ${emptyMatch[1]}() rỗng nếu lớp không sử dụng.`,
    });
  }

  // Rule DOC-01: Vietnamese comment standard check
  if (codeLines > 5 && vietnameseCommentLines === 0) {
    pushIssue({
      ruleCode: "DOC-01",
      title: "Thiếu chú thích tiếng Việt giải thích kỹ thuật",
      severity: IssueSeverity.Warning,
      category: IssueCategory.CleanCodeVi,
      line: 1,
      snippet: extractClassName(sourceCode),
      explanation:
        "Mã nguồn chưa có chú thích tiếng Việt (/// <summary> hoặc //) để giải thích luồng xử lý và chủ đích tối ưu cho đội ngũ phát triển.",
      recommendation:
        "Bổ sung chú thích tiếng Việt rõ ràng cho lớp, các trường [SerializeField] và các đoạn tối ưu bộ nhớ/URP.",
    });
  }

  const totalEffective = Math.max(1, codeLines + commentLines);
  const commentCoveragePercent = Math.round((commentLines / totalEffective) * 100);

  const hasGcIssues = issues.some(
    (item) =>
      item.category === IssueCategory.MemoryGC &&
      (item.severity === IssueSeverity.Critical || item.severity === IssueSeverity.Warning)
  );
  const hasUrpIssues = issues.some((item) => item.category === IssueCategory.UrpBatching);

  if (!hasGcIssues && codeLines > 0) {
    passedChecks.push("Không phát hiện cấp phát bộ nhớ rác (Zero GC Alloc) trong vòng lặp khung hình");
  }
  if (!hasUrpIssues && codeLines > 0) {
    passedChecks.push("Tuân thủ quy tắc quản lý Material & Shader trên Universal Render Pipeline (URP)");
  }
  if (hasPropertyToId) {
    passedChecks.push("Đã ánh xạ thuộc tính Shader tĩnh bằng Shader.PropertyToID");
  }
  if (hasNonAllocPhysics) {
    passedChecks.push("Sử dụng truy vấn vật lý NonAlloc với bộ đệm cấp phát trước");
  }
  if (hasSqrMagnitude) {
    passedChecks.push("Tối ưu toán học khoảng cách bằng sqrMagnitude cho CPU ARM");
  }
  if (hasAwakeCaching) {
    passedChecks.push("Khởi tạo và cache tham chiếu sớm trong Awake()");
  }
  if (vietnameseCommentLines >= 3) {
    passedChecks.push(`Đầy đủ chú thích tiếng Việt rõ ràng (${vietnameseCommentLines} dòng chú thích)`);
  }

  return {
    className: extractClassName(sourceCode),
    totalLines: lines.length,
    codeLines,
    commentLines,
    vietnameseCommentLines,
    commentCoveragePercent,
    hasVietnameseComments: vietnameseCommentLines > 0,
    isSrpBatcherFriendly: !hasUrpIssues,
    isZeroGcLoop: !hasGcIssues,
    issues,
    passedChecks,
  };
}

export function isUnitySolutionContent(content: string): boolean {
  return (
    content.includes("Microsoft Visual Studio Solution File") &&
    /Project\("\{[A-F0-9-]+\}"\)/i.test(content)
  );
}

export function parseUnitySolutionFile(content: string): UnitySolutionReport {
  const isValidSln = isUnitySolutionContent(content);
  const formatMatch = content.match(/Format Version\s+([0-9.]+)/i);
  const vsMatch = content.match(/^#\s*(Visual Studio\s+.+)$/im);

  const projectRegex =
    /Project\("\{([A-F0-9-]+)\}"\)\s*=\s*"([^"]+)",\s*"([^"]+)",\s*"\{([A-F0-9-]+)\}"/gi;
  const projects: UnitySolutionProject[] = [];
  let projMatch: RegExpExecArray | null;
  while ((projMatch = projectRegex.exec(content)) !== null) {
    const name = projMatch[2];
    const csprojPath = projMatch[3];
    const isEditorAssembly =
      /editor/i.test(name) || /editor/i.test(csprojPath);
    projects.push({
      typeGuid: projMatch[1],
      name,
      csprojPath,
      projectGuid: projMatch[4],
      isEditorAssembly,
    });
  }

  const configSectionMatch = content.match(
    /GlobalSection\(SolutionConfigurationPlatforms\)\s*=\s*preSolution([\s\S]*?)EndGlobalSection/i
  );
  const configurations: string[] = [];
  if (configSectionMatch?.[1]) {
    const cfgLines = configSectionMatch[1].split(/\r?\n/);
    for (const line of cfgLines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const eqIdx = trimmed.indexOf("=");
      configurations.push(
        eqIdx !== -1 ? trimmed.slice(0, eqIdx).trim() : trimmed
      );
    }
  }

  const runtimeProjects = projects.filter((p) => !p.isEditorAssembly);
  const usesMonolithicAssemblyOnly =
    runtimeProjects.length === 1 &&
    runtimeProjects[0].name === "Assembly-CSharp";

  const recommendations: string[] = [
    "Tệp .sln chỉ lưu danh sách tham chiếu dự án (.csproj) cho IDE, không chứa mã nguồn C# (.cs), Shader HLSL hay cấu hình URP Asset.",
    "Để kiểm định GC Allocation, Material URP và chú thích tiếng Việt, hãy chọn trực tiếp các tệp .cs trong thư mục Assets/Scripts/.",
  ];

  if (usesMonolithicAssemblyOnly) {
    recommendations.push(
      "Dự án đang dùng một Assembly-CSharp duy nhất; nên tách thành các Assembly Definition (.asmdef) theo phân hệ để biên dịch nhanh hơn và ép ranh giới code sạch."
    );
  }

  return {
    isValidSln,
    formatVersion: formatMatch?.[1] ?? "Không xác định",
    visualStudioVersion: vsMatch?.[1]?.trim() ?? "Không xác định",
    projects,
    configurations,
    usesMonolithicAssemblyOnly,
    recommendations,
  };
}

