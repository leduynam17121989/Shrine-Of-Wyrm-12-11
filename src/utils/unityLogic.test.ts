import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeUnityCSharp,
  extractClassName,
  extractCodeAndNotes,
  parseUnitySolutionFile,
} from "./unityAnalyzer";
import {
  calculateUrpBudget,
  generateUrpBootstrapScript,
} from "./urpCalculator";
import { tokenizeCSharpLine } from "./csharpHighlighter";
import { IssueSeverity } from "../types/unity";
import {
  SHRINE_BOMBER_SETUP_GUIDE,
  SHRINE_BOMBER_TEMPLATES,
  SHRINE_MAZE_SETUP_GUIDE,
  SHRINE_MAZE_TEMPLATES,
  UNITY_TEMPLATES,
  UNOPTIMIZED_SAMPLE_CODE,
} from "../data/unityTemplates";
import { buildZipArchive, computeCrc32 } from "./zipBuilder";

test("all 25 built-in UNITY_TEMPLATES have 0 issues, Zero-GC loops, URP compliance, and Vietnamese comments", () => {
  assert.equal(UNITY_TEMPLATES.length, 25);
  assert.equal(SHRINE_MAZE_TEMPLATES.length, 9);
  assert.equal(SHRINE_BOMBER_TEMPLATES.length, 10);
  for (const tpl of UNITY_TEMPLATES) {
    const report = analyzeUnityCSharp(tpl.code);
    assert.equal(
      report.issues.length,
      0,
      `Template ${tpl.fileName} should have 0 issues, found: ${JSON.stringify(report.issues)}`
    );
    assert.equal(report.isZeroGcLoop, true, `${tpl.fileName} should be Zero-GC`);
    assert.equal(
      report.isSrpBatcherFriendly,
      true,
      `${tpl.fileName} should be SRP Batcher friendly`
    );
    assert.equal(report.hasVietnameseComments, true);
    assert.ok(
      report.vietnameseCommentLines >= 5,
      `${tpl.fileName} has ${report.vietnameseCommentLines} Vietnamese comments (<5)`
    );

    // Ensure no C# string literal spans an actual newline (Newline in constant compiler error)
    // and that curly braces are balanced across every template.
    if (tpl.fileName.endsWith(".cs")) {
      const lines = tpl.code.split(/\r?\n/);
      let braceBalance = 0;
      for (let li = 0; li < lines.length; li++) {
        const line = lines[li];
        let inStr = false;
        let inChar = false;
        for (let ci = 0; ci < line.length; ci++) {
          const ch = line[ci];
          const next = line[ci + 1];
          if (!inStr && !inChar && ch === "/" && next === "/") break;
          if (!inChar && ch === '"' && line[ci - 1] !== "\\") {
            inStr = !inStr;
            continue;
          }
          if (!inStr && ch === "'" && line[ci - 1] !== "\\") {
            inChar = !inChar;
            continue;
          }
          if (!inStr && !inChar) {
            if (ch === "{") braceBalance++;
            if (ch === "}") braceBalance--;
          }
        }
        assert.equal(
          inStr,
          false,
          `${tpl.fileName}:${li + 1} has unclosed C# string literal ("Newline in constant")`
        );
      }
      assert.equal(braceBalance, 0, `${tpl.fileName} has unbalanced curly braces`);
    }
  }

  const badReport = analyzeUnityCSharp(UNOPTIMIZED_SAMPLE_CODE);
  assert.ok(badReport.issues.length >= 6);
});

test("buildZipArchive packages all 10 Shrine Bomberman scripts and setup guide into a valid PKZIP archive", () => {
  const entries = [
    { name: "HUONG_DAN_CAI_DAT.txt", content: SHRINE_BOMBER_SETUP_GUIDE },
    ...SHRINE_BOMBER_TEMPLATES.map((tpl) => ({
      name: `Scripts/${tpl.fileName}`,
      content: tpl.code,
    })),
  ];

  const zipBytes = buildZipArchive(entries);
  assert.ok(zipBytes.length > 5000);

  // Verify PK\x03\x04 local header at byte 0 and PK\x05\x06 EOCD near end
  const view = new DataView(zipBytes.buffer, zipBytes.byteOffset, zipBytes.byteLength);
  assert.equal(view.getUint32(0, true), 0x04034b50);
  const eocdOffset = zipBytes.length - 22;
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  assert.equal(view.getUint16(eocdOffset + 8, true), 11);
  assert.equal(view.getUint16(eocdOffset + 10, true), 11);

  // Verify CRC-32 matches for sample UTF-8 payload and every script filename appears in archive
  assert.equal(computeCrc32(new TextEncoder().encode("123456789")), 0xcbf43926);
  const asciiView = new TextDecoder().decode(zipBytes);
  assert.ok(asciiView.includes("HUONG_DAN_CAI_DAT.txt"));
  for (const tpl of SHRINE_BOMBER_TEMPLATES) {
    assert.ok(asciiView.includes(`Scripts/${tpl.fileName}`), `Missing ${tpl.fileName}`);
  }
});

test("buildZipArchive packages all 9 Shrine Maze Horror scripts and guide into a valid PKZIP archive", () => {
  const entries = [
    { name: "HUONG_DAN_ME_CUNG.txt", content: SHRINE_MAZE_SETUP_GUIDE },
    ...SHRINE_MAZE_TEMPLATES.map((tpl) => ({
      name: `Scripts/${tpl.fileName}`,
      content: tpl.code,
    })),
  ];

  const zipBytes = buildZipArchive(entries);
  assert.ok(zipBytes.length > 5000);

  const view = new DataView(zipBytes.buffer, zipBytes.byteOffset, zipBytes.byteLength);
  assert.equal(view.getUint32(0, true), 0x04034b50);
  const eocdOffset = zipBytes.length - 22;
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  assert.equal(view.getUint16(eocdOffset + 8, true), 10);
  assert.equal(view.getUint16(eocdOffset + 10, true), 10);

  const asciiView = new TextDecoder().decode(zipBytes);
  assert.ok(asciiView.includes("HUONG_DAN_ME_CUNG.txt"));
  for (const tpl of SHRINE_MAZE_TEMPLATES) {
    assert.ok(asciiView.includes(`Scripts/${tpl.fileName}`), `Missing ${tpl.fileName}`);
  }
});

test("analyzeUnityCSharp passes clean URP mobile C# script with Vietnamese comments", () => {
  const cleanScript = `using UnityEngine;

/// <summary>
/// Điều khiển hiệu ứng sáng tối ưu cho thiết bị di động trên chuẩn URP.
/// </summary>
[DisallowMultipleComponent]
public sealed class CleanHitEffect : MonoBehaviour
{
    // Ánh xạ sẵn ID thuộc tính Shader để không băm lại chuỗi mỗi khung hình
    private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
    private readonly Collider[] _hitBuffer = new Collider[8];

    [SerializeField] private Renderer _targetRenderer;
    private MaterialPropertyBlock _propBlock;
    private Transform _cachedTransform;

    private void Awake()
    {
        // Lưu tham chiếu Transform và khởi tạo khối thuộc tính một lần duy nhất
        _cachedTransform = transform;
        _propBlock = new MaterialPropertyBlock();
    }

    public int ScanNearby(Vector3 center, float radius, LayerMask mask)
    {
        // Dùng NonAlloc và sqrMagnitude để không phát sinh rác bộ nhớ GC
        int count = Physics.OverlapSphereNonAlloc(center, radius, _hitBuffer, mask);
        float maxSqr = radius * radius;
        for (int i = 0; i < count; i++)
        {
            Vector3 diff = _hitBuffer[i].transform.position - _cachedTransform.position;
            if (diff.sqrMagnitude <= maxSqr)
            {
                _propBlock.SetColor(BaseColorId, Color.white);
                _targetRenderer.SetPropertyBlock(_propBlock);
            }
        }
        return count;
    }
}`;

  const report = analyzeUnityCSharp(cleanScript);
  assert.equal(report.className, "CleanHitEffect");
  assert.equal(report.issues.length, 0);
  assert.equal(report.isZeroGcLoop, true);
  assert.equal(report.isSrpBatcherFriendly, true);
  assert.equal(report.hasVietnameseComments, true);
  assert.ok(report.vietnameseCommentLines >= 3);
});

test("analyzeUnityCSharp catches mobile GC and URP anti-patterns accurately without comment false positives", () => {
  const badScript = `using UnityEngine;
using System.Linq;

public class BadMobileEnemy : MonoBehaviour
{
    // Tránh dùng Camera.main trong chú thích không được tính trùng dòng này
    void Update()
    {
        var cam = Camera.main;
        var rb = GetComponent<Rigidbody>();
        Collider[] hits = Physics.OverlapSphere(transform.position, 5f);
        float dist = Vector3.Distance(transform.position, cam.transform.position);
        GetComponent<Renderer>().material.SetColor("_Color", Color.red);
    }

    void Start() { }
}`;

  const report = analyzeUnityCSharp(badScript);
  assert.equal(report.className, "BadMobileEnemy");
  assert.equal(report.isZeroGcLoop, false);
  assert.equal(report.isSrpBatcherFriendly, false);

  const codes = new Set(report.issues.map((i) => i.ruleCode));
  assert.ok(codes.has("MEM-01"), "Should detect Camera.main in Update");
  assert.ok(codes.has("MEM-02"), "Should detect GetComponent in Update");
  assert.ok(codes.has("MEM-03"), "Should detect allocating Physics.OverlapSphere");
  assert.ok(codes.has("MEM-04"), "Should detect System.Linq");
  assert.ok(codes.has("URP-01"), "Should detect .material instance leak");
  assert.ok(codes.has("URP-02"), "Should detect string shader property");
  assert.ok(codes.has("CPU-01"), "Should detect Vector3.Distance");
  assert.ok(codes.has("LIFE-01"), "Should detect empty Start()");

  // Ensure comment line 6 did NOT trigger MEM-01
  const mem01Lines = report.issues
    .filter((i) => i.ruleCode === "MEM-01")
    .map((i) => i.line);
  assert.deepEqual(mem01Lines, [9]);
  assert.ok(
    report.issues.some((i) => i.severity === IssueSeverity.Critical)
  );
});

test("extractCodeAndNotes splits markdown fenced C# block and technical summary", () => {
  const markdown = [
    "```csharp",
    "public sealed class PoolManager : MonoBehaviour {}",
    "```",
    "### Phân tích tối ưu",
    "- Không dùng GC Alloc",
  ].join("\n");

  const parsed = extractCodeAndNotes(markdown);
  assert.equal(parsed.code, "public sealed class PoolManager : MonoBehaviour {}");
  assert.ok(parsed.notes.includes("Phân tích tối ưu"));
  assert.equal(extractClassName(parsed.code), "PoolManager");
});

test("calculateUrpBudget & generateUrpBootstrapScript compute TBDR risks and valid C#", () => {
  const riskyAssessment = calculateUrpBudget({
    hardwareTier: "low",
    targetFps: 60,
    renderScale: 1.0,
    msaa: 4,
    hdrEnabled: true,
    mainLightShadowResolution: 2048,
    shadowCascades: 4,
    additionalLightsMode: "per-pixel",
    opaqueTexture: true,
    depthTexture: true,
    srpBatcher: false,
  });

  assert.equal(riskyAssessment.frameBudgetMs, 16.67);
  assert.equal(riskyAssessment.bandwidthRisk, "Cao");
  assert.ok(riskyAssessment.headroomMs < 0);
  assert.ok(riskyAssessment.warnings.length >= 4);

  const safeConfig = {
    hardwareTier: "mid" as const,
    targetFps: 60 as const,
    renderScale: 0.85,
    msaa: 2 as const,
    hdrEnabled: false,
    mainLightShadowResolution: 1024 as const,
    shadowCascades: 1 as const,
    additionalLightsMode: "per-vertex" as const,
    opaqueTexture: false,
    depthTexture: false,
    srpBatcher: true,
  };

  const safeAssessment = calculateUrpBudget(safeConfig);
  assert.equal(safeAssessment.bandwidthRisk, "Thấp");
  assert.ok(safeAssessment.headroomMs > 5);

  const generatedCs = generateUrpBootstrapScript(safeConfig);
  const analysis = analyzeUnityCSharp(generatedCs);
  assert.equal(analysis.issues.length, 0);
  assert.ok(generatedCs.includes("_renderScale = 0.85f;"));
});

test("tokenizeCSharpLine preserves exact line content while categorizing tokens", () => {
  const line = '    [SerializeField] private float _moveSpeed = 6.5f; // Tốc độ di chuyển';
  const tokens = tokenizeCSharpLine(line);
  assert.equal(tokens.map((t) => t.value).join(""), line);
  assert.ok(tokens.some((t) => t.kind === "attribute"));
  assert.ok(tokens.some((t) => t.kind === "keyword" && t.value === "private"));
  assert.ok(tokens.some((t) => t.kind === "number" && t.value === "6.5f"));
  assert.ok(tokens.some((t) => t.kind === "comment" && t.value.includes("Tốc độ")));
});

test("parseUnitySolutionFile extracts Unity project assemblies and flags monolithic Assembly-CSharp", () => {
  const sampleSln = `
Microsoft Visual Studio Solution File, Format Version 12.00
# Visual Studio 15
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "Assembly-CSharp", "Assembly-CSharp.csproj", "{D2A42C95-472A-C95E-C2AA-4ED03BECCF03}"
EndProject
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "Assembly-CSharp-Editor", "Assembly-CSharp-Editor.csproj", "{233D2A8F-E6D5-26A3-D876-76A38765AF65}"
EndProject
Global
\tGlobalSection(SolutionConfigurationPlatforms) = preSolution
\t\tDebug|Any CPU = Debug|Any CPU
\t\tRelease|Any CPU = Release|Any CPU
\tEndGlobalSection
EndGlobal
`;
  const slnReport = parseUnitySolutionFile(sampleSln);
  assert.equal(slnReport.isValidSln, true);
  assert.equal(slnReport.formatVersion, "12.00");
  assert.equal(slnReport.visualStudioVersion, "Visual Studio 15");
  assert.equal(slnReport.projects.length, 2);
  assert.equal(slnReport.projects[0].name, "Assembly-CSharp");
  assert.equal(slnReport.projects[0].isEditorAssembly, false);
  assert.equal(slnReport.projects[1].name, "Assembly-CSharp-Editor");
  assert.equal(slnReport.projects[1].isEditorAssembly, true);
  assert.deepEqual(slnReport.configurations, ["Debug|Any CPU", "Release|Any CPU"]);
  assert.equal(slnReport.usesMonolithicAssemblyOnly, true);
  assert.ok(slnReport.recommendations.length >= 3);
});

