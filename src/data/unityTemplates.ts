import { UnityScriptTemplate } from "../types/unity";
import {
  SHRINE_BOMBER_SETUP_GUIDE,
  SHRINE_BOMBER_TEMPLATES,
} from "./shrineBomberTemplates";
import {
  SHRINE_MAZE_SETUP_GUIDE,
  SHRINE_MAZE_TEMPLATES,
} from "./shrineMazeTemplates";

export {
  SHRINE_BOMBER_SETUP_GUIDE,
  SHRINE_BOMBER_TEMPLATES,
  SHRINE_MAZE_SETUP_GUIDE,
  SHRINE_MAZE_TEMPLATES,
};

export interface PromptPreset {
  id: string;
  label: string;
  subsystem: string;
  targetProfile: string;
  prompt: string;
}

export const ARCHITECT_PRESETS: PromptPreset[] = [
  {
    id: "preset-joystick-motor",
    label: "Điều khiển nhân vật 3D với Joystick ảo",
    subsystem: "Gameplay & Điều Khiển",
    targetProfile: "Android Tầm Trung (60 FPS · Vulkan/GLES3)",
    prompt:
      "Viết script điều khiển nhân vật 3D góc nhìn thứ 3 nhận đầu vào Vector2 từ Joystick cảm ứng, di chuyển theo hướng Camera đã cache, xử lý trọng lực mượt bằng CharacterController, kiểm tra chạm đất bằng Physics.CheckSphere hoặc NonAlloc, không phát sinh bất kỳ GC Allocation nào trong Update.",
  },
  {
    id: "preset-urp-dissolve",
    label: "Hiệu ứng tan biến (Dissolve) chuẩn URP",
    subsystem: "URP Material & Shader",
    targetProfile: "Android Tầm Trung (60 FPS · Vulkan/GLES3)",
    prompt:
      "Viết script C# điều khiển hiệu ứng tan biến (Dissolve) cho quái vật 3D khi bị hạ gục trên Universal Render Pipeline, sử dụng Shader.PropertyToID tĩnh, MaterialPropertyBlock không nhân bản Material, chạy mượt không dùng new WaitForSeconds cấp phát lặp lại và tự trả đối tượng về Object Pool khi hoàn tất.",
  },
  {
    id: "preset-projectile-pool",
    label: "Hệ thống đạn 3D dùng RaycastNonAlloc & Pool",
    subsystem: "Vật Lý & Va Chạm",
    targetProfile: "Thiết Bị Cấu Hình Thấp (30 FPS · 2GB RAM)",
    prompt:
      "Viết hệ thống quản lý hàng trăm viên đạn bay tốc độ cao trong không gian 3D mà không gắn Rigidbody cho từng viên. Dùng mảng cấu trúc dữ liệu phẳng và Physics.RaycastNonAlloc kiểm tra xuyên vật thể (anti-tunneling) theo từng bước dịch chuyển mỗi khung hình, tích hợp Object Pool cho tia lửa va chạm.",
  },
  {
    id: "preset-lod-culling",
    label: "Quản lý ẩn/hiện AI theo khoảng cách (AI Culling)",
    subsystem: "Object Pool & Bộ Nhớ",
    targetProfile: "iOS Metal (60/120 FPS · ProMotion)",
    prompt:
      "Viết bộ điều phối trung tâm (Manager) cập nhật danh sách AI quái vật theo kỹ thuật chia nhịp khung hình (Time-Slicing / Frame Staggering), dùng bình phương khoảng cách sqrMagnitude tới người chơi để giảm tần suất tính toán AI ở xa và tắt Animator/Shadow khi ngoài tầm nhìn Camera.",
  },
];

export const UNOPTIMIZED_SAMPLE_CODE = `using UnityEngine;
using System.Linq;

// Script mẫu CHƯA TỐI ƯU dùng để kiểm thử Trình Kiểm Định Tĩnh & AI Refactor
public class UnoptimizedEnemyAI : MonoBehaviour
{
    public float detectRange = 12f;
    public float attackRange = 2.5f;

    void Start()
    {
    }

    void Update()
    {
        // Lỗi 1: Gọi Camera.main trực tiếp mỗi khung hình
        Transform cam = Camera.main.transform;

        // Lỗi 2: OverlapSphere cấp phát mảng Collider[] mới liên tục trên Heap + dùng LINQ
        Collider[] targets = Physics.OverlapSphere(transform.position, detectRange)
            .Where(c => c.CompareTag("Player"))
            .ToArray();

        if (targets.Length > 0)
        {
            // Lỗi 3: Tính căn bậc hai qua Vector3.Distance trong Update
            float dist = Vector3.Distance(transform.position, targets[0].transform.position);

            // Lỗi 4: GetComponent lặp lại + truy cập .material tạo bản sao rò rỉ RAM & vỡ URP Batcher
            if (dist < attackRange)
            {
                GetComponent<MeshRenderer>().material.SetColor("_BaseColor", Color.red);
            }
        }

        // Lỗi 5: Nối chuỗi trực tiếp mỗi khung hình
        gameObject.name = "Enemy_Dist_" + cam.position.x;
    }

    void OnGUI()
    {
        GUI.Label(new Rect(10, 10, 200, 30), "Debug Enemy Active");
    }
}`;

export const UNITY_TEMPLATES: UnityScriptTemplate[] = [
  {
    id: "tpl-third-person-motor",
    fileName: "MobileThirdPersonMotor.cs",
    title: "Bộ điều khiển nhân vật 3D góc nhìn thứ ba (Zero-GC)",
    category: "gameplay",
    categoryLabel: "Gameplay & Điều khiển",
    targetDevices: "Android / iOS · 60 FPS",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Điều khiển di chuyển nhân vật 3D theo hướng nhìn Camera dành cho Joystick cảm ứng, dùng CharacterController đã cache, nội suy góc quay mượt bằng SmoothDampAngle và ánh xạ sẵn tham số Animator.",
    highlights: [
      "Cache hoàn toàn Transform, CharacterController và Camera Transform trong Awake()",
      "Ánh xạ trước mã băm Animator.StringToHash tránh truyền chuỗi mỗi khung hình",
      "Sử dụng sqrMagnitude để lọc vùng chết (Deadzone) của cần điều khiển cảm ứng",
    ],
    code: `using UnityEngine;

/// <summary>
/// Bộ điều khiển di chuyển nhân vật 3D góc nhìn thứ ba tối ưu cho thiết bị di động (Android/iOS).
/// Không phát sinh cấp phát bộ nhớ rác (Zero GC Allocation) trong suốt vòng đời khung hình.
/// </summary>
[DisallowMultipleComponent]
[RequireComponent(typeof(CharacterController))]
public sealed class MobileThirdPersonMotor : MonoBehaviour
{
    // Ánh xạ sẵn mã băm tham số Animator một lần duy nhất khi nạp lớp để tránh chi phí băm chuỗi
    private static readonly int MoveSpeedHash = Animator.StringToHash("MoveSpeed");
    private static readonly int IsGroundedHash = Animator.StringToHash("IsGrounded");

    [Header("Thông số di chuyển")]
    [Tooltip("Tốc độ chạy tối đa của nhân vật (mét/giây)")]
    [SerializeField] private float _moveSpeed = 5.5f;

    [Tooltip("Thời gian làm mượt góc xoay thân nhân vật theo hướng di chuyển")]
    [SerializeField] private float _rotationSmoothTime = 0.08f;

    [Tooltip("Ngưỡng vùng chết bình phương để khử nhiễu cảm ứng từ Joystick ảo")]
    [SerializeField] private float _inputDeadzoneSqr = 0.01f;

    [Header("Trọng lực & Kiểm tra mặt đất")]
    [SerializeField] private float _gravity = -19.62f;
    [SerializeField] private float _groundCheckRadius = 0.28f;
    [SerializeField] private Vector3 _groundCheckOffset = new Vector3(0f, 0.15f, 0f);
    [SerializeField] private LayerMask _groundLayerMask = ~0;

    [Header("Tham chiếu bên ngoài (Gán từ Inspector)")]
    [Tooltip("Transform của Camera chính trong cảnh URP; tuyệt đối không gọi Camera.main trong Update")]
    [SerializeField] private Transform _cameraTransform;
    [SerializeField] private Animator _animator;

    // Bộ đệm tĩnh nhỏ phục vụ kiểm tra chạm đất bằng NonAlloc, không tạo mảng rác trên Heap
    private readonly Collider[] _groundHits = new Collider[2];

    // Các tham chiếu nội bộ được cache cố định trong Awake
    private Transform _cachedTransform;
    private CharacterController _controller;

    // Biến trạng thái khung hình
    private Vector2 _moveInput;
    private float _verticalVelocity;
    private float _turnSmoothVelocity;
    private bool _isGrounded;

    private void Awake()
    {
        // Lưu tham chiếu Component ngay khi khởi tạo để truy xuất trực tiếp bằng con trỏ bộ nhớ
        _cachedTransform = transform;
        _controller = GetComponent<CharacterController>();
    }

    /// <summary>
    /// Nhận giá trị đầu vào chuẩn hóa [-1, 1] từ Joystick cảm ứng trên giao diện người dùng.
    /// </summary>
    public void SetMoveInput(Vector2 joystickInput)
    {
        _moveInput = joystickInput;
    }

    /// <summary>
    /// Kích hoạt nhảy nếu nhân vật đang đứng vững trên bề mặt hợp lệ.
    /// </summary>
    public void TryJump(float jumpHeight)
    {
        if (!_isGrounded) return;

        // Công thức vật lý v = sqrt(2 * g * h) chỉ chạy khi người chơi bấm nút nhảy
        _verticalVelocity = Mathf.Sqrt(jumpHeight * -2f * _gravity);
    }

    private void Update()
    {
        float deltaTime = Time.deltaTime;
        UpdateGroundState();
        UpdateHorizontalAndVerticalMotion(deltaTime);
    }

    private void UpdateGroundState()
    {
        Vector3 sphereCenter = _cachedTransform.position + _groundCheckOffset;

        // Dùng OverlapSphereNonAlloc thay vì OverlapSphere để giữ mức 0 byte GC Alloc
        int hitCount = Physics.OverlapSphereNonAlloc(
            sphereCenter,
            _groundCheckRadius,
            _groundHits,
            _groundLayerMask,
            QueryTriggerInteraction.Ignore
        );

        _isGrounded = hitCount > 0;

        if (_isGrounded && _verticalVelocity < 0f)
        {
            // Giữ lực ép nhẹ xuống mặt đất để nhân vật bám dốc ổn định
            _verticalVelocity = -2f;
        }
    }

    private void UpdateHorizontalAndVerticalMotion(float deltaTime)
    {
        float inputSqrMag = _moveInput.sqrMagnitude;
        Vector3 horizontalVelocity = Vector3.zero;
        float normalizedSpeed = 0f;

        // Dùng sqrMagnitude thay cho magnitude để tránh phép khai căn bậc hai khi đứng yên
        if (inputSqrMag >= _inputDeadzoneSqr && _cameraTransform != null)
        {
            // Chiếu hướng nhìn của Camera lên mặt phẳng ngang XZ mà không tạo cấp phát mới
            Vector3 camForward = _cameraTransform.forward;
            Vector3 camRight = _cameraTransform.right;
            camForward.y = 0f;
            camRight.y = 0f;
            camForward.Normalize();
            camRight.Normalize();

            Vector3 moveDir = camForward * _moveInput.y + camRight * _moveInput.x;
            if (moveDir.sqrMagnitude > 1f)
            {
                moveDir.Normalize();
            }

            float targetAngle = Mathf.Atan2(moveDir.x, moveDir.z) * Mathf.Rad2Deg;
            float smoothAngle = Mathf.SmoothDampAngle(
                _cachedTransform.eulerAngles.y,
                targetAngle,
                ref _turnSmoothVelocity,
                _rotationSmoothTime
            );

            _cachedTransform.rotation = Quaternion.Euler(0f, smoothAngle, 0f);

            normalizedSpeed = Mathf.Clamp01(Mathf.Sqrt(inputSqrMag));
            horizontalVelocity = moveDir * (_moveSpeed * normalizedSpeed);
        }

        // Cộng dồn gia tốc trọng lực và thực hiện một lệnh Move duy nhất mỗi khung hình
        _verticalVelocity += _gravity * deltaTime;
        Vector3 finalDisplacement = horizontalVelocity;
        finalDisplacement.y = _verticalVelocity;

        _controller.Move(finalDisplacement * deltaTime);

        // Cập nhật trạng thái hoạt ảnh thông qua ID băm đã cache
        if (_animator != null)
        {
            _animator.SetFloat(MoveSpeedHash, normalizedSpeed, 0.1f, deltaTime);
            _animator.SetBool(IsGroundedHash, _isGrounded);
        }
    }
}`,
  },
  {
    id: "tpl-generic-object-pool",
    fileName: "GenericObjectPool.cs",
    title: "Hệ thống Object Pool tổng quát chống giật khung hình",
    category: "memory-pool",
    categoryLabel: "Object Pool & Bộ nhớ",
    targetDevices: "Android / iOS · Mọi cấu hình",
    unityVersion: "Unity 2021+ · URP",
    summary:
      "Quản lý vòng đời đạn, hiệu ứng hạt (VFX) và quái vật bằng Stack<T> cấp phát sẵn dung lượng (Pre-warm), triệt tiêu hiện tượng khựng hình do Instantiate/Destroy và phân mảnh RAM.",
    highlights: [
      "Cấp phát trước (Pre-warm) ngay lúc tải màn chơi để tránh spike CPU giữa trận đấu",
      "Sử dụng Stack<T> giúp thao tác lấy/trả đạt độ phức tạp O(1) liền kề trong bộ nhớ đệm",
      "Hỗ trợ giao diện IPoolable để đặt lại trạng thái sạch mà không cần khởi tạo lại Component",
    ],
    code: `using System.Collections.Generic;
using UnityEngine;

/// <summary>
/// Giao diện chuẩn cho các thành phần có thể tái sử dụng trong Object Pool.
/// Giúp đặt lại vận tốc, máu hoặc hiệu ứng URP mà không cần gọi lại GetComponent.
/// </summary>
public interface IPoolable
{
    void OnSpawnedFromPool();
    void OnReturnedToPool();
}

/// <summary>
/// Bộ quản lý Object Pool hiệu năng cao cho thiết bị di động.
/// Loại bỏ hoàn toàn lệnh Instantiate/Destroy lúc chiến đấu để ngăn chặn Garbage Collector gây khựng hình.
/// </summary>
[DisallowMultipleComponent]
public sealed class GenericObjectPool : MonoBehaviour
{
    [Header("Cấu hình mẫu vật thể (Prefab)")]
    [Tooltip("Prefab gốc cần tái sử dụng (đạn, tia lửa va chạm, quái vật...)")]
    [SerializeField] private GameObject _prefab;

    [Tooltip("Số lượng khởi tạo sẵn trong RAM ngay khi nạp cảnh")]
    [SerializeField] private int _initialCapacity = 24;

    [Tooltip("Giới hạn trần mở rộng tối đa để bảo vệ RAM trên máy Android 2GB-3GB")]
    [SerializeField] private int _maxCapacity = 96;

    // Ngăn xếp lưu trữ các thực thể đang rỗi; truy xuất O(1) thân thiện bộ nhớ đệm CPU
    private Stack<GameObject> _inactiveStack;

    // Bảng ánh xạ nhanh tới IPoolable đã cache để không gọi GetComponent mỗi lần Spawn
    private Dictionary<int, IPoolable> _poolableLookup;

    private Transform _poolRootTransform;
    private int _totalCreatedCount;

    private void Awake()
    {
        _poolRootTransform = transform;
        _inactiveStack = new Stack<GameObject>(_initialCapacity);
        _poolableLookup = new Dictionary<int, IPoolable>(_initialCapacity);

        PrewarmPool();
    }

    /// <summary>
    /// Tạo sẵn toàn bộ số lượng đối tượng ban đầu ngay trong màn hình chờ (Loading).
    /// </summary>
    private void PrewarmPool()
    {
        if (_prefab == null) return;

        for (int i = 0; i < _initialCapacity; i++)
        {
            GameObject instance = CreateNewInstance();
            instance.SetActive(false);
            _inactiveStack.Push(instance);
        }
    }

    private GameObject CreateNewInstance()
    {
        GameObject instance = Instantiate(_prefab, _poolRootTransform);
        _totalCreatedCount++;

        // Chỉ gọi TryGetComponent đúng một lần duy nhất lúc tạo đối tượng lần đầu
        if (instance.TryGetComponent<IPoolable>(out IPoolable poolable))
        {
            _poolableLookup[instance.GetInstanceID()] = poolable;
        }

        return instance;
    }

    /// <summary>
    /// Lấy một đối tượng từ Pool và đặt ngay vị trí, góc xoay trong không gian 3D.
    /// </summary>
    public GameObject Spawn(Vector3 position, Quaternion rotation)
    {
        GameObject instance = null;

        while (_inactiveStack.Count > 0 && instance == null)
        {
            instance = _inactiveStack.Pop();
        }

        if (instance == null)
        {
            if (_totalCreatedCount >= _maxCapacity)
            {
                // Khi chạm trần bộ nhớ an toàn trên di động, từ chối tạo thêm để tránh tràn RAM
                return null;
            }
            instance = CreateNewInstance();
        }

        Transform instanceTransform = instance.transform;
        instanceTransform.SetPositionAndRotation(position, rotation);
        instance.SetActive(true);

        if (_poolableLookup.TryGetValue(instance.GetInstanceID(), out IPoolable poolable))
        {
            poolable.OnSpawnedFromPool();
        }

        return instance;
    }

    /// <summary>
    /// Thu hồi đối tượng về lại Pool thay vì gọi Destroy().
    /// </summary>
    public void Despawn(GameObject instance)
    {
        if (instance == null) return;

        if (_poolableLookup.TryGetValue(instance.GetInstanceID(), out IPoolable poolable))
        {
            poolable.OnReturnedToPool();
        }

        instance.SetActive(false);
        instance.transform.SetParent(_poolRootTransform, false);
        _inactiveStack.Push(instance);
    }
}`,
  },
  {
    id: "tpl-urp-srp-flash",
    fileName: "UrpSrpBatcherFlash.cs",
    title: "Hiệu ứng nháy sáng sát thương chuẩn URP & GPU Instancing",
    category: "urp-rendering",
    categoryLabel: "URP Material & Shader",
    targetDevices: "Android Vulkan / iOS Metal",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Thay đổi màu phát sáng (_EmissionColor / _BaseColor) khi trúng đòn mà không bao giờ gọi renderer.material. Hỗ trợ chuyển đổi linh hoạt giữa Shared Material Pool (giữ SRP Batcher) và MaterialPropertyBlock (cho GPU Instancing).",
    highlights: [
      "Tuyệt đối không nhân bản Material ngầm gây rò rỉ bộ nhớ VRAM trên di động",
      "Sử dụng Shader.PropertyToID tĩnh cho chuẩn thuộc tính _BaseColor và _EmissionColor của URP/Lit",
      "Tự tắt cờ enabled khi hết thời gian nháy để không tốn chi phí gọi Update() nhàn rỗi",
    ],
    code: `using UnityEngine;

/// <summary>
/// Điều khiển hiệu ứng nháy sáng khi nhận sát thương tối ưu riêng cho Universal Render Pipeline (URP).
/// Lưu ý kỹ thuật quan trọng trên URP:
/// - Chế độ SharedMaterialSwap: Giữ nguyên 100% tính tương thích với URP SRP Batcher cho MeshRenderer/SkinnedMeshRenderer.
/// - Chế độ PropertyBlockInstanced: Phù hợp khi dùng GPU Instancing số lượng lớn có độ sáng biến thiên liên tục.
/// </summary>
[DisallowMultipleComponent]
public sealed class UrpSrpBatcherFlash : MonoBehaviour
{
    // Chuẩn tên thuộc tính của Shader "Universal Render Pipeline/Lit" và "Simple Lit"
    private static readonly int BaseColorPropertyId = Shader.PropertyToID("_BaseColor");
    private static readonly int EmissionColorPropertyId = Shader.PropertyToID("_EmissionColor");

    [Header("Chế độ tối ưu gom nhóm vẽ URP")]
    [Tooltip("Bật để hoán đổi sang Shared Material nháy sáng dùng chung (giữ nguyên SRP Batcher)")]
    [SerializeField] private bool _preferSrpBatcherSwap = true;

    [Tooltip("Material nháy sáng dùng chung cho toàn bộ quái vật (chỉ cần 1 bản trong dự án)")]
    [SerializeField] private Material _sharedFlashMaterial;

    [Header("Cấu hình màu & Thời lượng")]
    [SerializeField] private Renderer[] _targetRenderers;
    [SerializeField] private Color _flashColor = new Color(1f, 0.35f, 0.25f, 1f);
    [SerializeField] private float _flashDuration = 0.12f;

    // Lưu trữ Material gốc để khôi phục nhanh mà không tạo rác bộ nhớ
    private Material[] _originalSharedMaterials;
    private MaterialPropertyBlock _propertyBlock;
    private Color _defaultColor = Color.white;
    private float _remainingTimer;

    private void Awake()
    {
        int count = _targetRenderers != null ? _targetRenderers.Length : 0;
        _originalSharedMaterials = new Material[count];

        for (int i = 0; i < count; i++)
        {
            if (_targetRenderers[i] != null)
            {
                // Đọc sharedMaterial thay vì .material để KHÔNG tạo bản sao Material mới
                _originalSharedMaterials[i] = _targetRenderers[i].sharedMaterial;
            }
        }

        _propertyBlock = new MaterialPropertyBlock();

        // Mặc định tắt Update() khi chưa có hiệu ứng để giảm tải vòng lặp MonoBehaviour
        enabled = false;
    }

    /// <summary>
    /// Kích hoạt nháy sáng sát thương; hàm này an toàn để gọi liên tục khi trúng nhiều đòn.
    /// </summary>
    public void TriggerHitFlash()
    {
        _remainingTimer = _flashDuration;
        ApplyFlashVisual(1f);
        enabled = true;
    }

    private void Update()
    {
        _remainingTimer -= Time.deltaTime;

        if (_remainingTimer <= 0f)
        {
            RestoreOriginalVisual();
            // Tắt ngay MonoBehaviour để Unity không phải gọi Update() ở các khung hình kế tiếp
            enabled = false;
            return;
        }

        if (!_preferSrpBatcherSwap)
        {
            float normalizedRatio = Mathf.Clamp01(_remainingTimer / _flashDuration);
            ApplyFlashVisual(normalizedRatio);
        }
    }

    private void ApplyFlashVisual(float intensity)
    {
        int count = _targetRenderers.Length;

        if (_preferSrpBatcherSwap && _sharedFlashMaterial != null)
        {
            // Cách 1: Gán trực tiếp tham chiếu sharedMaterial dùng chung -> giữ trọn vẹn SRP Batcher
            for (int i = 0; i < count; i++)
            {
                if (_targetRenderers[i] != null)
                {
                    _targetRenderers[i].sharedMaterial = _sharedFlashMaterial;
                }
            }
            return;
        }

        // Cách 2: Nội suy mượt qua MaterialPropertyBlock cho các vật thể bật GPU Instancing
        Color currentColor = Color.Lerp(_defaultColor, _flashColor, intensity);
        _propertyBlock.SetColor(BaseColorPropertyId, currentColor);
        _propertyBlock.SetColor(EmissionColorPropertyId, currentColor * intensity);

        for (int i = 0; i < count; i++)
        {
            if (_targetRenderers[i] != null)
            {
                _targetRenderers[i].SetPropertyBlock(_propertyBlock);
            }
        }
    }

    private void RestoreOriginalVisual()
    {
        int count = _targetRenderers.Length;

        if (_preferSrpBatcherSwap)
        {
            for (int i = 0; i < count; i++)
            {
                if (_targetRenderers[i] != null && _originalSharedMaterials[i] != null)
                {
                    _targetRenderers[i].sharedMaterial = _originalSharedMaterials[i];
                }
            }
            return;
        }

        // Xóa ghi đè PropertyBlock để đối tượng quay lại luồng SRP Batcher ngay lập tức
        for (int i = 0; i < count; i++)
        {
            if (_targetRenderers[i] != null)
            {
                _targetRenderers[i].SetPropertyBlock(null);
            }
        }
    }
}`,
  },
  {
    id: "tpl-nonalloc-radar",
    fileName: "MobileNonAllocRadar.cs",
    title: "Radar quét mục tiêu 3D bằng NonAlloc & Chia nhịp khung hình",
    category: "physics",
    categoryLabel: "Vật lý & CPU ARM",
    targetDevices: "Android Tầm Thấp & Trung · 60 FPS",
    unityVersion: "Unity 2021+ · URP",
    summary:
      "Tìm kiếm mục tiêu gần nhất cho tháp pháo hoặc nhân vật tự động ngắm bắn bằng Physics.OverlapSphereNonAlloc kết hợp giãn cách tần suất quét và kiểm tra bình phương khoảng cách sqrMagnitude.",
    highlights: [
      "Dùng bộ đệm Collider[] cố định, cam kết 0 byte cấp phát bộ nhớ khi quét vật lý",
      "Giãn nhịp quét theo chu kỳ cấu hình (ví dụ 10 lần/giây thay vì 60 lần/giây)",
      "Hỗ trợ kiểm tra che khuất tầm nhìn (Line-of-Sight) bằng Physics.Linecast nhẹ",
    ],
    code: `using UnityEngine;

/// <summary>
/// Hệ thống cảm biến quét mục tiêu gần nhất trong không gian 3D tối ưu cho CPU di động (ARM).
/// Kết hợp Physics.OverlapSphereNonAlloc và chia nhịp thời gian để tiết kiệm pin và nhiệt độ.
/// </summary>
[DisallowMultipleComponent]
public sealed class MobileNonAllocRadar : MonoBehaviour
{
    [Header("Phạm vi & Tần suất quét")]
    [Tooltip("Bán kính quét mục tiêu tính bằng mét")]
    [SerializeField] private float _scanRadius = 14f;

    [Tooltip("Khoảng thời gian nghỉ giữa hai lần quét vật lý (0.1s = 10 lần/giây)")]
    [SerializeField] private float _scanInterval = 0.1f;

    [Tooltip("Số lượng Collider tối đa đọc vào bộ đệm tĩnh mỗi lần quét")]
    [SerializeField] private int _maxTargetsInBuffer = 16;

    [Header("Bộ lọc lớp vật lý (LayerMask)")]
    [Tooltip("Chỉ quét đúng Layer của mục tiêu để giảm tải cây không gian vật lý")]
    [SerializeField] private LayerMask _targetLayerMask;

    [Tooltip("Layer vật cản địa hình phục vụ kiểm tra khuất tầm nhìn")]
    [SerializeField] private LayerMask _obstacleLayerMask;
    [SerializeField] private bool _requireLineOfSight = true;
    [SerializeField] private Vector3 _eyeOffset = new Vector3(0f, 1.1f, 0f);

    // Bộ đệm cấp phát một lần duy nhất trong Awake, tái sử dụng suốt vòng đời đối tượng
    private Collider[] _overlapBuffer;
    private Transform _cachedTransform;
    private Transform _nearestTarget;
    private float _nextScanTime;

    /// <summary>
    /// Mục tiêu hợp lệ gần nhất hiện tại (có thể là null nếu không có mục tiêu trong tầm).
    /// </summary>
    public Transform NearestTarget => _nearestTarget;

    private void Awake()
    {
        _cachedTransform = transform;
        int safeCapacity = Mathf.Clamp(_maxTargetsInBuffer, 4, 64);
        _overlapBuffer = new Collider[safeCapacity];

        // Lệch pha ngẫu nhiên thời điểm quét đầu tiên để hàng chục AI không quét cùng một khung hình
        _nextScanTime = Time.time + Random.Range(0f, _scanInterval);
    }

    private void Update()
    {
        if (Time.time < _nextScanTime) return;

        _nextScanTime = Time.time + _scanInterval;
        PerformTargetScan();
    }

    /// <summary>
    /// Quét không cấp phát bộ nhớ và tìm mục tiêu gần nhất theo bình phương khoảng cách.
    /// </summary>
    public void PerformTargetScan()
    {
        Vector3 origin = _cachedTransform.position;

        int hitCount = Physics.OverlapSphereNonAlloc(
            origin,
            _scanRadius,
            _overlapBuffer,
            _targetLayerMask,
            QueryTriggerInteraction.Ignore
        );

        Transform bestCandidate = null;
        float closestSqrDistance = _scanRadius * _scanRadius;
        Vector3 eyeOrigin = origin + _eyeOffset;

        for (int i = 0; i < hitCount; i++)
        {
            Collider col = _overlapBuffer[i];
            if (col == null || !col.gameObject.activeInHierarchy) continue;

            Transform candidateTransform = col.transform;
            if (candidateTransform == _cachedTransform) continue;

            // So sánh bình phương độ dài vector để bỏ qua hàm căn bậc hai tốn kém
            Vector3 offset = candidateTransform.position - origin;
            float sqrDist = offset.sqrMagnitude;

            if (sqrDist >= closestSqrDistance) continue;

            if (_requireLineOfSight)
            {
                Vector3 targetCenter = candidateTransform.position + _eyeOffset;
                if (Physics.Linecast(eyeOrigin, targetCenter, _obstacleLayerMask, QueryTriggerInteraction.Ignore))
                {
                    continue;
                }
            }

            closestSqrDistance = sqrDist;
            bestCandidate = candidateTransform;
        }

        _nearestTarget = bestCandidate;
    }
}`,
  },
  {
    id: "tpl-touch-camera-rig",
    fileName: "MobileTouchCameraRig.cs",
    title: "Camera quỹ đạo 3D vuốt đa điểm mượt cho màn hình cảm ứng",
    category: "gameplay",
    categoryLabel: "Gameplay & Điều khiển",
    targetDevices: "Android / iOS · 60–120 FPS",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Hệ thống xoay Camera góc nhìn thứ ba theo ngón tay vuốt ở nửa phải màn hình (tách biệt hoàn toàn với ngón cái điều khiển Joystick bên trái), chống xuyên tường bằng SphereCast nhẹ trong LateUpdate.",
    highlights: [
      "Theo dõi chính xác fingerId riêng biệt để không bị nhảy góc nhìn khi thao tác 2 ngón tay cùng lúc",
      "Chạy trong LateUpdate() đảm bảo nhân vật đã cập nhật xong vị trí trước khi đặt Camera",
      "Chống xuyên địa hình mượt bằng một lệnh Physics.SphereCast duy nhất không tạo rác bộ nhớ",
    ],
    code: `using UnityEngine;

/// <summary>
/// Bộ điều khiển Camera quỹ đạo 3D chuyên dụng cho cảm ứng đa điểm trên Android & iOS.
/// Chỉ bắt ngón tay chạm vào nửa bên phải màn hình để không xung đột với Joystick bên trái.
/// </summary>
[DisallowMultipleComponent]
public sealed class MobileTouchCameraRig : MonoBehaviour
{
    [Header("Mục tiêu bám theo")]
    [SerializeField] private Transform _followTarget;
    [SerializeField] private Vector3 _targetPivotOffset = new Vector3(0f, 1.5f, 0f);

    [Header("Độ nhạy xoay & Giới hạn góc nhìn")]
    [Tooltip("Độ nhạy xoay ngang/dọc theo độ phân giải điểm ảnh màn hình")]
    [SerializeField] private Vector2 _touchSensitivity = new Vector2(0.16f, 0.12f);
    [SerializeField] private float _minPitchAngle = -20f;
    [SerializeField] private float _maxPitchAngle = 65f;
    [SerializeField] private float _rotationLerpSpeed = 18f;

    [Header("Khoảng cách & Chống xuyên tường")]
    [SerializeField] private float _defaultDistance = 4.8f;
    [SerializeField] private float _minWallDistance = 0.85f;
    [SerializeField] private float _collisionSphereRadius = 0.22f;
    [SerializeField] private LayerMask _collisionLayers;

    private Transform _cachedTransform;
    private int _activeCameraFingerId = -1;
    private float _targetYaw;
    private float _targetPitch = 18f;
    private float _currentYaw;
    private float _currentPitch = 18f;
    private float _currentDistance;

    private void Awake()
    {
        _cachedTransform = transform;
        Vector3 initialAngles = _cachedTransform.eulerAngles;
        _targetYaw = _currentYaw = initialAngles.y;
        _currentDistance = _defaultDistance;
    }

    private void LateUpdate()
    {
        if (_followTarget == null) return;

        ReadRightHalfTouchInput();
        UpdateCameraTransform(Time.deltaTime);
    }

    /// <summary>
    /// Đọc dữ liệu cảm ứng trực tiếp không qua cấp phát mảng sự kiện trung gian.
    /// </summary>
    private void ReadRightHalfTouchInput()
    {
        int touchCount = Input.touchCount;
        if (touchCount == 0)
        {
            _activeCameraFingerId = -1;
            return;
        }

        float halfScreenWidth = Screen.width * 0.5f;

        for (int i = 0; i < touchCount; i++)
        {
            Touch touch = Input.GetTouch(i);

            // Nhận ngón tay bắt đầu chạm ở nửa bên phải màn hình
            if (touch.phase == TouchPhase.Began && _activeCameraFingerId == -1 && touch.position.x >= halfScreenWidth)
            {
                _activeCameraFingerId = touch.fingerId;
            }

            if (touch.fingerId != _activeCameraFingerId) continue;

            if (touch.phase == TouchPhase.Moved)
            {
                Vector2 delta = touch.deltaPosition;
                _targetYaw += delta.x * _touchSensitivity.x;
                _targetPitch = Mathf.Clamp(
                    _targetPitch - delta.y * _touchSensitivity.y,
                    _minPitchAngle,
                    _maxPitchAngle
                );
            }
            else if (touch.phase == TouchPhase.Ended || touch.phase == TouchPhase.Canceled)
            {
                _activeCameraFingerId = -1;
            }
        }
    }

    private void UpdateCameraTransform(float deltaTime)
    {
        // Công thức làm mượt độc lập tần số quét màn hình (tương thích cả 60Hz lẫn 120Hz ProMotion)
        float smoothFactor = 1f - Mathf.Exp(-_rotationLerpSpeed * deltaTime);
        _currentYaw = Mathf.LerpAngle(_currentYaw, _targetYaw, smoothFactor);
        _currentPitch = Mathf.Lerp(_currentPitch, _targetPitch, smoothFactor);

        Quaternion orbitRotation = Quaternion.Euler(_currentPitch, _currentYaw, 0f);
        Vector3 pivotPosition = _followTarget.position + _targetPivotOffset;
        Vector3 backwardDir = orbitRotation * Vector3.back;

        float desiredDist = _defaultDistance;

        // SphereCast đơn lẻ trả về cấu trúc RaycastHit trên Stack (không phát sinh GC Alloc)
        if (Physics.SphereCast(
            pivotPosition,
            _collisionSphereRadius,
            backwardDir,
            out RaycastHit wallHit,
            _defaultDistance,
            _collisionLayers,
            QueryTriggerInteraction.Ignore))
        {
            desiredDist = Mathf.Max(_minWallDistance, wallHit.distance - 0.08f);
        }

        _currentDistance = Mathf.Lerp(_currentDistance, desiredDist, smoothFactor);
        Vector3 finalCameraPos = pivotPosition + backwardDir * _currentDistance;

        _cachedTransform.SetPositionAndRotation(finalCameraPos, orbitRotation);
    }
}`,
  },
  {
    id: "tpl-urp-dynamic-scaler",
    fileName: "UrpDynamicQualityScaler.cs",
    title: "Tự động điều chỉnh Render Scale URP chống tụt FPS & nóng máy",
    category: "adaptive-perf",
    categoryLabel: "Thích ứng nhiệt & URP",
    targetDevices: "Android / iOS · Tự thích ứng",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Theo dõi thời gian khung hình trung bình trượt (Rolling Frame Time) không cấp phát bộ nhớ và tự động hạ/nâng UniversalRenderPipelineAsset.renderScale để giữ vững tốc độ 60 FPS khi cảnh chiến đấu đông hiệu ứng.",
    highlights: [
      "Giảm tải Fillrate GPU tức thì trên màn hình độ phân giải cao (QHD+/Retina) mà giữ nguyên độ nét UI",
      "Sử dụng cơ chế trễ (Cooldown/Hysteresis) tránh thay đổi RenderTexture liên tục gây giật",
      "Không dùng chuỗi hay danh sách động trong bộ đo thời gian khung hình",
    ],
    code: `using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

/// <summary>
/// Bộ điều phối độ phân giải động (Dynamic Render Scale) dành riêng cho Universal Render Pipeline.
/// Giữ cho giao diện Canvas uGUI luôn sắc nét ở độ phân giải gốc trong khi hạ nhẹ độ phân giải dựng cảnh 3D
/// khi GPU di động bị quá tải bởi hiệu ứng hạt hoặc ánh sáng.
/// </summary>
[DisallowMultipleComponent]
public sealed class UrpDynamicQualityScaler : MonoBehaviour
{
    [Header("Ngân sách FPS mục tiêu")]
    [SerializeField] private int _targetFps = 60;

    [Tooltip("Tỷ lệ dựng hình tối thiểu cho phép hạ xuống khi cảnh quá nặng")]
    [Range(0.55f, 1.0f)]
    [SerializeField] private float _minRenderScale = 0.70f;

    [Tooltip("Tỷ lệ dựng hình tối đa khi máy mát và dư hiệu năng")]
    [Range(0.75f, 1.0f)]
    [SerializeField] private float _maxRenderScale = 1.0f;

    [Tooltip("Bước nhảy mỗi lần điều chỉnh tỷ lệ dựng hình")]
    [SerializeField] private float _scaleStep = 0.05f;

    [Tooltip("Thời gian chờ tối thiểu giữa hai lần đổi Render Scale để tránh tạo lại RenderTexture liên tục")]
    [SerializeField] private float _adjustCooldownSeconds = 2.5f;

    private UniversalRenderPipelineAsset _cachedUrpAsset;
    private float _accumulatedUnscaledTime;
    private int _sampledFrames;
    private float _cooldownTimer;
    private float _currentScale = 1.0f;

    private void Awake()
    {
        QualitySettings.vSyncCount = 0;
        Application.targetFrameRate = _targetFps;

        // Lấy và lưu cố định tham chiếu tới URP Asset đang hoạt động
        _cachedUrpAsset = QualitySettings.renderPipeline as UniversalRenderPipelineAsset;
        if (_cachedUrpAsset == null)
        {
            _cachedUrpAsset = GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset;
        }

        if (_cachedUrpAsset != null)
        {
            _currentScale = Mathf.Clamp(_cachedUrpAsset.renderScale, _minRenderScale, _maxRenderScale);
            _cachedUrpAsset.renderScale = _currentScale;
        }
    }

    private void Update()
    {
        if (_cachedUrpAsset == null) return;

        float unscaledDt = Time.unscaledDeltaTime;
        _accumulatedUnscaledTime += unscaledDt;
        _sampledFrames++;

        if (_cooldownTimer > 0f)
        {
            _cooldownTimer -= unscaledDt;
            return;
        }

        // Đánh giá trung bình sau mỗi cửa sổ 45 khung hình để bỏ qua các nhiễu ngắn hạn
        if (_sampledFrames < 45) return;

        float averageFps = _sampledFrames / Mathf.Max(0.0001f, _accumulatedUnscaledTime);
        _sampledFrames = 0;
        _accumulatedUnscaledTime = 0f;

        // Nếu FPS thực tế tụt xuống dưới 90% mục tiêu (ví dụ < 54 FPS khi khóa 60 FPS) -> hạ Render Scale
        if (averageFps < _targetFps * 0.90f && _currentScale > _minRenderScale)
        {
            _currentScale = Mathf.Max(_minRenderScale, _currentScale - _scaleStep);
            _cachedUrpAsset.renderScale = _currentScale;
            _cooldownTimer = _adjustCooldownSeconds;
        }
        // Nếu FPS ổn định trên 98% mục tiêu -> nâng dần chất lượng hình ảnh trở lại
        else if (averageFps >= _targetFps * 0.98f && _currentScale < _maxRenderScale)
        {
            _currentScale = Mathf.Min(_maxRenderScale, _currentScale + _scaleStep);
            _cachedUrpAsset.renderScale = _currentScale;
            _cooldownTimer = _adjustCooldownSeconds * 1.5f;
        }
    }
}`,
  },
  ...SHRINE_MAZE_TEMPLATES,
  ...SHRINE_BOMBER_TEMPLATES,
];
