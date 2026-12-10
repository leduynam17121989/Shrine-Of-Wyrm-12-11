import { UrpBudgetAssessment, UrpConfigInput } from "../types/unity";

export function calculateUrpBudget(config: UrpConfigInput): UrpBudgetAssessment {
  const frameBudgetMs = Number((1000 / config.targetFps).toFixed(2));

  // Base GPU render cost by hardware tier (at 1080p native scale 1.0)
  let baseCostMs =
    config.hardwareTier === "low"
      ? 11.8
      : config.hardwareTier === "mid"
      ? 7.4
      : 4.2;

  // Scale quadratically with renderScale (pixel fillrate scaling)
  const pixelRatio = config.renderScale * config.renderScale;
  let estimatedGpuCostMs = baseCostMs * (0.45 + 0.55 * pixelRatio);

  const warnings: string[] = [];
  const optimizations: string[] = [];
  let bandwidthPoints = 0;

  // MSAA cost on TBDR GPUs (Adreno / Mali / Apple GPU)
  // Note: On mobile TBDR, 2x/4x MSAA inside tile memory is relatively cheap UNLESS depth/opaque copy forces early resolve!
  if (config.msaa === 2) {
    estimatedGpuCostMs += config.opaqueTexture || config.depthTexture ? 1.8 : 0.6;
    bandwidthPoints += config.opaqueTexture || config.depthTexture ? 2 : 1;
  } else if (config.msaa === 4) {
    estimatedGpuCostMs += config.opaqueTexture || config.depthTexture ? 3.4 : 1.3;
    bandwidthPoints += config.opaqueTexture || config.depthTexture ? 4 : 2;
    if (config.hardwareTier === "low") {
      warnings.push(
        "MSAA 4x trên thiết bị cấu hình thấp làm tràn bộ nhớ Tile trên GPU Mali/Adreno đời cũ."
      );
    }
  } else {
    optimizations.push("Tắt MSAA giúp tiết kiệm tối đa dung lượng Tile Memory cho các lớp hình học dày.");
  }

  // HDR buffer bandwidth (64-bit vs 32-bit LDR)
  if (config.hdrEnabled) {
    estimatedGpuCostMs += config.hardwareTier === "low" ? 2.2 : 1.1;
    bandwidthPoints += 2;
    if (config.hardwareTier !== "high") {
      warnings.push(
        "Bật HDR tăng gấp đôi băng thông bộ nhớ đệm màu nếu không ép chuẩn 32-bit R11G11B10 trên URP Asset."
      );
    }
  } else {
    optimizations.push("Chế độ LDR 32-bit giữ băng thông ghi khung hình ở mức tối thiểu trên di động.");
  }

  // Main Light Shadows + Cascades
  if (config.mainLightShadowResolution > 0) {
    const resFactor = config.mainLightShadowResolution / 1024;
    const cascadeFactor =
      config.shadowCascades === 1 ? 1.0 : config.shadowCascades === 2 ? 1.55 : 2.4;
    estimatedGpuCostMs += 1.25 * resFactor * cascadeFactor;
    bandwidthPoints += config.shadowCascades >= 2 ? 2 : 1;

    if (config.shadowCascades === 4) {
      warnings.push(
        "4 Shadow Cascades nhân gấp nhiều lần số lượng Shadow Caster Draw Call trên CPU và băng thông Shadowmap."
      );
    }
    if (config.mainLightShadowResolution >= 2048 && config.hardwareTier === "low") {
      warnings.push(
        "Shadowmap 2048px quá nặng cho GPU tầm thấp; nên hạ xuống 1024px (1 Cascade) hoặc dùng Blob Shadow giả lập."
      );
    }
  } else {
    optimizations.push("Tắt bóng đổ thời gian thực (dùng Lightmap nướng sẵn + Blob Shadow) giải phóng hoàn toàn pass ShadowCaster.");
  }

  // Opaque & Depth Texture copies (major TBDR killers!)
  if (config.opaqueTexture) {
    estimatedGpuCostMs += config.hardwareTier === "low" ? 2.6 : 1.5;
    bandwidthPoints += 3;
    warnings.push(
      "Camera Opaque Texture (_CameraOpaqueTexture) buộc GPU di động phải ghi/đọc toàn bộ khung hình ra RAM hệ thống, phá vỡ tối ưu On-Chip Tile Memory (TBDR)."
    );
  }
  if (config.depthTexture) {
    estimatedGpuCostMs += config.hardwareTier === "low" ? 1.9 : 1.0;
    bandwidthPoints += 2;
    warnings.push(
      "Camera Depth Texture tạo thêm bước Depth Prepass hoặc CopyDepth tốn băng thông pin và gây nóng máy."
    );
  }

  // Additional lights
  if (config.additionalLightsMode === "per-pixel") {
    estimatedGpuCostMs += 1.4;
    bandwidthPoints += 1;
    if (config.hardwareTier === "low") {
      warnings.push(
        "Additional Lights ở chế độ Per-Pixel làm nặng Fragment Shader trên màn hình mật độ điểm ảnh cao."
      );
    }
  } else if (config.additionalLightsMode === "per-vertex") {
    estimatedGpuCostMs += 0.35;
    optimizations.push("Đèn phụ tính theo đỉnh (Per-Vertex) giảm tải đáng kể phép tính ánh sáng trên từng điểm ảnh.");
  }

  // SRP Batcher impact on CPU render thread / frame time
  if (!config.srpBatcher) {
    estimatedGpuCostMs += 2.1;
    warnings.push(
      "Tắt SRP Batcher khiến CPU phải thiết lập lại trạng thái Shader (SetPass Call) liên tục, gây nghẽn cổ chai Render Thread."
    );
  } else {
    optimizations.push("Bật SRP Batcher giúp gom trạng thái Constant Buffer trên GPU, giảm mạnh chi phí CPU Render Thread.");
  }

  estimatedGpuCostMs = Number(estimatedGpuCostMs.toFixed(2));
  const headroomMs = Number((frameBudgetMs - estimatedGpuCostMs).toFixed(2));

  const bandwidthRisk: "Thấp" | "Trung bình" | "Cao" =
    bandwidthPoints >= 6 ? "Cao" : bandwidthPoints >= 3 ? "Trung bình" : "Thấp";

  const baseDrawCalls =
    config.hardwareTier === "low" ? 120 : config.hardwareTier === "mid" ? 250 : 450;
  const recommendedMaxDrawCalls = config.srpBatcher
    ? baseDrawCalls
    : Math.round(baseDrawCalls * 0.55);

  const recommendedMaxTrianglesK =
    config.hardwareTier === "low" ? 150 : config.hardwareTier === "mid" ? 350 : 750;

  const nativeHeight = 1080;
  const nativeWidth = 2400;
  const effW = Math.round(nativeWidth * config.renderScale);
  const effH = Math.round(nativeHeight * config.renderScale);
  const effectiveResolutionLabel = `${effW} × ${effH} px (${Math.round(
    config.renderScale * 100
  )}%)`;

  return {
    frameBudgetMs,
    estimatedGpuCostMs,
    headroomMs,
    bandwidthRisk,
    recommendedMaxDrawCalls,
    recommendedMaxTrianglesK,
    effectiveResolutionLabel,
    warnings,
    optimizations,
  };
}

export function generateUrpBootstrapScript(config: UrpConfigInput): string {
  const tierName =
    config.hardwareTier === "low"
      ? "Thiết bị cấu hình thấp (Low-End Android)"
      : config.hardwareTier === "mid"
      ? "Thiết bị tầm trung (Mid-Range Android / iOS)"
      : "Thiết bị cao cấp (Flagship Android / iOS ProMotion)";

  return `using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

/// <summary>
/// Trình khởi tạo cấu hình Universal Render Pipeline (URP) tối ưu cho: ${tierName}.
/// Gắn script này vào GameObject khởi động đầu tiên (Bootstrap Scene) để khóa ngân sách hiệu năng.
/// </summary>
[DisallowMultipleComponent]
public sealed class UrpMobileBootstrap : MonoBehaviour
{
    [Header("Mục tiêu khung hình & Độ phân giải")]
    [Tooltip("Số khung hình mục tiêu trên giây (30/60/120 FPS)")]
    [SerializeField] private int _targetFrameRate = ${config.targetFps};

    [Tooltip("Tỷ lệ dựng hình nội bộ của URP (0.65 - 1.0) giúp giảm tải Fillrate trên GPU di động")]
    [Range(0.5f, 1.0f)]
    [SerializeField] private float _renderScale = ${config.renderScale.toFixed(2)}f;

    [Header("Khử răng cưa & Băng thông Tile Memory (TBDR)")]
    [Tooltip("Mức MSAA trên bộ nhớ Tile của GPU ARM/Apple (1 = Tắt, 2 = 2x, 4 = 4x)")]
    [SerializeField] private int _msaaSampleCount = ${config.msaa};

    [Tooltip("Bật/tắt HDR (nên dùng 32-bit R11G11B10 trong URP Asset nếu bật trên di động)")]
    [SerializeField] private bool _supportsHdr = ${config.hdrEnabled ? "true" : "false"};

    [Tooltip("Tắt Opaque Texture trừ khi thực sự cần khúc xạ nước/kính để tránh tràn băng thông RAM")]
    [SerializeField] private bool _supportsCameraOpaqueTexture = ${config.opaqueTexture ? "true" : "false"};

    [Tooltip("Tắt Depth Texture nếu không dùng hiệu ứng hạt mềm (Soft Particles) hoặc sương mù chiều sâu")]
    [SerializeField] private bool _supportsCameraDepthTexture = ${config.depthTexture ? "true" : "false"};

    [Tooltip("Luôn bật SRP Batcher để giảm chi phí SetPass Call trên CPU Render Thread")]
    [SerializeField] private bool _enableSrpBatcher = ${config.srpBatcher ? "true" : "false"};

    private void Awake()
    {
        // Không hủy đối tượng nếu chuyển cảnh trong phiên khởi tạo
        ApplyMobileRuntimeSettings();
    }

    /// <summary>
    /// Áp dụng đồng bộ giới hạn FPS hệ thống và các cờ băng thông của UniversalRenderPipelineAsset.
    /// </summary>
    public void ApplyMobileRuntimeSettings()
    {
        // Tắt VSync cấp hệ điều hành di động để Application.targetFrameRate kiểm soát nhịp khung hình chính xác
        QualitySettings.vSyncCount = 0;
        Application.targetFrameRate = _targetFrameRate;

        // Ngăn màn hình tự tắt khi người chơi đang điều khiển bằng cảm ứng hoặc con quay hồi chuyển
        Screen.sleepTimeout = SleepTimeout.NeverSleep;

        // Bật/tắt SRP Batcher trực tiếp trên Scriptable Render Pipeline hiện hành
        GraphicsSettings.useScriptableRenderPipelineBatching = _enableSrpBatcher;

        // Lấy tài nguyên cấu hình URP đang hoạt động mà không cấp phát bộ nhớ thừa
        if (QualitySettings.renderPipeline is UniversalRenderPipelineAsset urpAsset ||
            GraphicsSettings.currentRenderPipeline is UniversalRenderPipelineAsset fallbackAsset && (urpAsset = fallbackAsset) != null)
        {
            urpAsset.renderScale = Mathf.Clamp(_renderScale, 0.5f, 1.0f);
            urpAsset.msaaSampleCount = _msaaSampleCount;
            urpAsset.supportsHDR = _supportsHdr;
            urpAsset.supportsCameraOpaqueTexture = _supportsCameraOpaqueTexture;
            urpAsset.supportsCameraDepthTexture = _supportsCameraDepthTexture;
            urpAsset.shadowCascadeCount = ${config.mainLightShadowResolution === 0 ? 1 : config.shadowCascades};
        }
    }
}`;
}
