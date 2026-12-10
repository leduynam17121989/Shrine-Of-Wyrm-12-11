export type TokenKind =
  | "comment"
  | "xmlDoc"
  | "attribute"
  | "preprocessor"
  | "string"
  | "keyword"
  | "unityType"
  | "number"
  | "plain";

export interface CodeToken {
  kind: TokenKind;
  value: string;
}

const CSHARP_KEYWORDS = new Set([
  "using",
  "namespace",
  "public",
  "private",
  "protected",
  "internal",
  "static",
  "readonly",
  "const",
  "sealed",
  "abstract",
  "virtual",
  "override",
  "class",
  "struct",
  "interface",
  "enum",
  "void",
  "int",
  "float",
  "double",
  "bool",
  "string",
  "byte",
  "short",
  "long",
  "uint",
  "var",
  "new",
  "return",
  "if",
  "else",
  "switch",
  "case",
  "default",
  "for",
  "foreach",
  "while",
  "do",
  "break",
  "continue",
  "in",
  "out",
  "ref",
  "is",
  "as",
  "null",
  "true",
  "false",
  "this",
  "base",
  "typeof",
  "nameof",
  "yield",
  "where",
  "get",
  "set",
  "try",
  "catch",
  "finally",
  "throw",
  "CBUFFER_START",
  "CBUFFER_END",
  "HLSLPROGRAM",
  "ENDHLSL",
]);

const UNITY_TYPES = new Set([
  "MonoBehaviour",
  "ScriptableObject",
  "GameObject",
  "Transform",
  "RectTransform",
  "Vector2",
  "Vector3",
  "Vector4",
  "Quaternion",
  "Color",
  "Color32",
  "Mathf",
  "Time",
  "Physics",
  "Camera",
  "Renderer",
  "MeshRenderer",
  "SkinnedMeshRenderer",
  "Material",
  "MaterialPropertyBlock",
  "Shader",
  "CharacterController",
  "Rigidbody",
  "Collider",
  "RaycastHit",
  "LayerMask",
  "WaitForSeconds",
  "WaitForSecondsRealtime",
  "Coroutine",
  "IEnumerator",
  "Stack",
  "Queue",
  "List",
  "Dictionary",
  "StringBuilder",
  "Application",
  "QualitySettings",
  "GraphicsSettings",
  "Screen",
  "Touch",
  "Input",
  "UniversalRenderPipelineAsset",
  "UniversalAdditionalCameraData",
  "ScriptableRendererFeature",
  "ScriptableRenderPass",
]);

export function tokenizeCSharpLine(line: string): CodeToken[] {
  const trimmedStart = line.trimStart();

  if (trimmedStart.startsWith("#")) {
    return [{ kind: "preprocessor", value: line }];
  }

  if (trimmedStart.startsWith("///")) {
    return [{ kind: "xmlDoc", value: line }];
  }

  const tokens: CodeToken[] = [];
  let i = 0;

  while (i < line.length) {
    const ch = line[i];
    const next = line[i + 1];

    // Single-line comment
    if (ch === "/" && next === "/") {
      tokens.push({ kind: "comment", value: line.slice(i) });
      break;
    }

    // Attribute at start of statement like [SerializeField], [Header(...)]
    if (
      ch === "[" &&
      tokens.every((t) => t.kind === "plain" && t.value.trim() === "")
    ) {
      const closeBracket = line.lastIndexOf("]");
      if (closeBracket > i) {
        tokens.push({
          kind: "attribute",
          value: line.slice(i, closeBracket + 1),
        });
        i = closeBracket + 1;
        continue;
      }
    }

    // String literal
    if (ch === '"' || (ch === "$" && next === '"')) {
      const start = i;
      i += ch === "$" ? 2 : 1;
      while (i < line.length) {
        if (line[i] === "\\" && i + 1 < line.length) {
          i += 2;
          continue;
        }
        if (line[i] === '"') {
          i++;
          break;
        }
        i++;
      }
      tokens.push({ kind: "string", value: line.slice(start, i) });
      continue;
    }

    // Number literal
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z_]/.test(line[i - 1]))) {
      const start = i;
      while (i < line.length && /[0-9.fFdDuUlLxXa-fA-F]/.test(line[i])) {
        i++;
      }
      tokens.push({ kind: "number", value: line.slice(start, i) });
      continue;
    }

    // Identifier / Keyword / Unity Type
    if (/[A-Za-z_]/.test(ch)) {
      const start = i;
      while (i < line.length && /[A-Za-z0-9_]/.test(line[i])) {
        i++;
      }
      const word = line.slice(start, i);
      if (CSHARP_KEYWORDS.has(word)) {
        tokens.push({ kind: "keyword", value: word });
      } else if (UNITY_TYPES.has(word)) {
        tokens.push({ kind: "unityType", value: word });
      } else {
        tokens.push({ kind: "plain", value: word });
      }
      continue;
    }

    // Other punctuation / whitespace coalescing
    const start = i;
    i++;
    while (
      i < line.length &&
      !/[A-Za-z0-9_"$[\]/]/.test(line[i])
    ) {
      i++;
    }
    tokens.push({ kind: "plain", value: line.slice(start, i) });
  }

  return tokens;
}
