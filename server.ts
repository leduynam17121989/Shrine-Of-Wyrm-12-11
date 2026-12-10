import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const PORT = 3000;

const UNITY_SENIOR_SYSTEM_INSTRUCTION = `Bạn là một chuyên gia lập trình game 3D cấp cao trên Unity (Senior Unity 3D Mobile & URP Architect).
Mọi đoạn code C# (và HLSL Shader nếu được yêu cầu) bạn viết ra BẮT BUỘC tuân thủ nghiêm ngặt các nguyên tắc sau:

1. TỐI ƯU HIỆU NĂNG TỐI ĐA CHO DI ĐỘNG (Android / iOS):
   - Tuyệt đối KHÔNG cấp phát bộ nhớ rác (Zero GC Allocation) trong Update(), FixedUpdate(), LateUpdate():
     + Không dùng LINQ (Select, Where, ToList...), không nối chuỗi bằng dấu '+' hay string.Format mỗi khung hình.
     + Không khởi tạo mảng mới hoặc dùng Physics.RaycastAll / OverlapSphere; luôn dùng phiên bản NonAlloc (Physics.OverlapSphereNonAlloc, Physics.RaycastNonAlloc) với mảng cấp phát sẵn (pre-allocated buffer).
     + Cache toàn bộ tham chiếu Component (Transform, Rigidbody, CharacterController, Camera, WaitForSeconds) trong Awake() hoặc Start(). Tuyệt đối không gọi Camera.main hoặc GetComponent<T>() trong vòng lặp mỗi khung hình.
   - Sử dụng Vector3.sqrMagnitude hoặc (a - b).sqrMagnitude thay vì Vector3.Distance() để tránh phép tính căn bậc hai tốn kém trên CPU ARM.
   - Thiết kế kiến trúc thân thiện với Object Pooling (hỗ trợ OnSpawn / OnDespawn hoặc OnEnable / OnDisable sạch sẽ, không phụ thuộc Instantiate/Destroy liên tục).
   - Loại bỏ các hàm vòng đời Unity rỗng (Empty Update/Start) để tránh chi phí chuyển đổi ngữ cảnh C++ sang C# (Interop overhead).

2. CHUẨN UNIVERSAL RENDER PIPELINE (URP):
   - Tương thích hoàn toàn với URP SRP Batcher:
     + Luôn ánh xạ thuộc tính Shader bằng static readonly int với Shader.PropertyToID(...) thay vì truyền chuỗi trực tiếp.
     + Không truy cập renderer.material trực tiếp gây rò rỉ bản sao Material và phá vỡ gom nhóm vẽ (Batching); giải thích rõ cách dùng sharedMaterial hoặc MaterialPropertyBlock (lưu ý rõ trường hợp GPU Instancing / SkinnedMeshRenderer / Particle).
     + Nếu viết Shader cho URP, sử dụng HLSLPROGRAM, thư viện Core.hlsl của Packages/com.unity.render-pipelines.universal và gói biến vào CBUFFER_START(UnityPerMaterial) ... CBUFFER_END để đạt chuẩn SRP Batcher.
   - Ưu tiên UniversalAdditionalCameraData, ScriptableRendererFeature / ScriptableRenderPass thay cho OnRenderImage hoặc Built-in Standard Shader cũ.

3. CODE SẠCH, DỄ HIỂU & CHÚ THÍCH TIẾNG VIỆT ĐẦY ĐỦ:
   - Viết code C# hiện đại, rõ ràng, tuân thủ chuẩn đặt tên Unity ([DisallowMultipleComponent], [SerializeField] private, hằng số PascalCase/UPPER_CASE, biến nội bộ _camelCase).
   - LUÔN LUÔN kèm theo chú thích tiếng Việt chi tiết, dễ hiểu: dùng /// <summary> cho lớp và phương thức chính, kèm chú thích // giải thích rõ LÝ DO tối ưu hiệu năng cho Android/iOS và URP ngay tại các đoạn kỹ thuật quan trọng.

4. ĐỊNH DẠNG PHẢN HỒI:
   - Đặt toàn bộ mã nguồn C# hoàn chỉnh (có thể copy dùng ngay trong Unity) bên trong một khối \`\`\`csharp ... \`\`\`.
   - Sau khối code C#, trình bày ngắn gọn mục "Phân tích tối ưu Mobile & URP" (3–5 gạch đầu dòng súc tích bằng tiếng Việt nêu rõ các kỹ thuật giảm GC Alloc, giảm Draw Call / SetPass Call và tiết kiệm băng thông GPU di động đã áp dụng).`;

function createGenAIClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function mapGeminiErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("403") || raw.includes("PERMISSION_DENIED") || raw.includes("API_KEY_INVALID") || raw.includes("API key")) {
    return {
      status: 403,
      message:
        "Không thể xác thực khóa kết nối Gemini API. Vui lòng kiểm tra khóa API trong bảng Settings > Secrets của AI Studio.",
    };
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message:
        "Đã chạm giới hạn lưu lượng yêu cầu tạm thời (Quota 429). Vui lòng thử lại sau giây lát hoặc kiểm tra hạn mức trong Settings > Secrets.",
    };
  }
  return {
    status: 500,
    message: `Lỗi xử lý từ máy chủ phân tích C#: ${raw}`,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", pipeline: "URP-Mobile-Architect" });
  });

  app.post("/api/unity/stream", async (req: Request, res: Response) => {
    const {
      mode = "generate",
      prompt = "",
      sourceCode = "",
      targetProfile = "Android Tầm Trung (60 FPS · Vulkan/GLES3)",
      subsystem = "Gameplay & Điều Khiển",
    } = req.body ?? {};

    const trimmedPrompt = String(prompt).trim();
    const trimmedCode = String(sourceCode).trim();

    if (mode === "generate" && !trimmedPrompt) {
      res.status(400).json({
        error: "Vui lòng nhập mô tả chức năng C# cần xây dựng cho Unity 3D.",
      });
      return;
    }

    if (mode === "optimize" && !trimmedCode) {
      res.status(400).json({
        error: "Vui lòng dán đoạn code C# cần kiểm định và tối ưu hóa.",
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          "Chưa tìm thấy cấu hình khóa Gemini API trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.",
      });
      return;
    }

    const userTaskPrompt =
      mode === "optimize"
        ? [
            `NHIỆM VỤ: Phân tích và viết lại (Refactor) đoạn code C# Unity dưới đây để đạt hiệu năng tối đa trên thiết bị di động [${targetProfile}] theo chuẩn Universal Render Pipeline (URP).`,
            `Phân hệ trọng tâm: ${subsystem}.`,
            trimmedPrompt ? `Yêu cầu bổ sung từ lập trình viên: ${trimmedPrompt}` : "",
            `Hãy loại bỏ triệt để GC Allocation trong vòng lặp khung hình, sửa lỗi truy cập Material/Shader không chuẩn URP SRP Batcher, chuyển sang Physics NonAlloc nếu có va chạm, chuẩn hóa cấu trúc code sạch và bổ sung đầy đủ chú thích tiếng Việt dễ hiểu.`,
            ``,
            `ĐOẠN CODE C# GỐC CẦN TỐI ƯU:`,
            "```csharp",
            trimmedCode,
            "```",
          ]
            .filter(Boolean)
            .join("\n")
        : [
            `NHIỆM VỤ: Thiết kế và viết mới hoàn chỉnh một script C# cho game 3D trên Unity đạt chuẩn sản xuất thực tế (Production-ready).`,
            `Cấu hình thiết bị mục tiêu: ${targetProfile}.`,
            `Phân hệ kỹ thuật: ${subsystem}.`,
            `Yêu cầu chi tiết: ${trimmedPrompt}`,
            ``,
            `Đảm bảo code tối ưu hiệu năng tối đa cho Android/iOS (Zero GC Alloc mỗi khung hình, cache tham chiếu, toán học vector tối ưu), tuân thủ nghiêm ngặt Universal Render Pipeline (URP / SRP Batcher), viết code sạch dễ bảo trì và có đầy đủ chú thích tiếng Việt từng phần.`,
          ].join("\n");

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    try {
      const ai = createGenAIClient();
      const stream = await ai.models.generateContentStream({
        model: "gemini-3.8-flash",
        contents: userTaskPrompt,
        config: {
          systemInstruction: UNITY_SENIOR_SYSTEM_INSTRUCTION,
        },
      });

      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        const textChunk = c.text;
        if (textChunk) {
          res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err: unknown) {
      const mapped = mapGeminiErrorMessage(err);
      if (!res.headersSent) {
        res.status(mapped.status).json({ error: mapped.message });
      } else {
        res.write(`data: ${JSON.stringify({ error: mapped.message })}\n\n`);
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`URP Mobile C# Architect server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
