import { UnityScriptTemplate } from "../types/unity";

export const SHRINE_BOMBER_SETUP_GUIDE = `HƯỚNG DẪN CÀI ĐẶT NHANH — GAME BOMBERMAN ĐỀN THỜ NHẬT BẢN (10 SCRIPT)
================================================================================

1. TẠO LAYER & CẤU HÌNH VA CHẠM (BẮT BUỘC ĐỂ ĐÁ BOM KHÔNG BỊ KẸT)
--------------------------------------------------------------------------------
Vào Edit -> Project Settings -> Tags and Layers, thêm 4 Layer sau:
  - Layer 6: Player
  - Layer 7: Enemy
  - Layer 8: Bomb
  - Layer 9: SolidWall

Vào Edit -> Project Settings -> Physics -> Layer Collision Matrix:
  - BỎ TICK ô giao giữa [Player] và [Bomb]  (để Cáo vừa đặt bom không bị kẹt)
  - BỎ TICK ô giao giữa [Enemy] và [Bomb]   (để Boss/Lính vừa đặt bom không bị kẹt)
  - GIỮ TICK: Player-SolidWall, Enemy-SolidWall, Bomb-SolidWall

2. CÂY ĐỐI TƯỢNG CHUẨN TRONG MAINSCENE (HIERARCHY)
--------------------------------------------------------------------------------
- MainCamera             -> Gắn ShrineFollowCamera (kéo Boomberman vào Target)
- DirectionalLight       -> Ánh sáng ban ngày tươi sáng Đền Thờ (Intensity ~1.2, Soft Shadows)
- ShrineEnvironment      -> Sân đền, Hàng rào/Tường (gắn Layer: SolidWall), Sàn (Y = 0)
- GameSystems
    ├── EndlessStageDirector -> Gắn EndlessStageDirector
    │     + Kéo Player, Boss, BombPool, AudioManager, ScoreHud, FollowCamera
    │     + Kéo object Phù Thủy vào Witch Transform & Witch Renderers (để ẩn hiện chớp đỏ)
    │     + Kéo 4 góc đền vào Shrine Corners (hoặc để trống tự dùng 4 góc quanh sân)
    │     + Kéo sẵn 4-6 Lính (Minion_1..Minion_6) vào Minion Pool
    ├── SharedBombPool       -> Gắn SharedBombPool (kéo Prefab SharedCrossBomb)
    ├── ShrineAudioManager   -> Gắn ShrineAudioManager (gán BGM & các SFX)
    └── ShrineScoreHudManager -> Gắn ShrineScoreHudManager (nối Text HUD + Wave + Timer 20-120s)
- Boomberman             -> Layer: Player | Tag: Player | Position Y = 0.05
                            CharacterController (Center Y = 1, Radius = 0.5, Height = 2)
                            Gắn BombermanPlayerUnit (kéo object con BoomerMan vào Visual Root!)
- ShrineWitch            -> Object hình Phù Thủy (tùy chọn, KHÔNG cần Collider)
                            Tự ẩn hiện nhấp nháy đỏ và đi từ từ giữa 4 góc đền trong thời gian 20-120s tùy độ khó
- Boss_OniGuardian       -> Layer: Enemy | Tag: Enemy | Position Y = 0.05
                            CharacterController (Center Y = 1, Radius = 0.5, Height = 2)
                            Gắn ShrineBossUnit (kéo object con Boss vào Visual Root)
- MinionsContainer
    └── Minion_1 .. Minion_6 -> Layer: Enemy | Tag: Enemy | Position Y = 0.05
                                CharacterController (Center Y = 1) + ShrineMinionUnit
- Canvas_MobileHUD (Screen Space - Overlay, Scale With Screen Size 1080x1920)
    (Chỉ cần gắn ShrineMobileControlsUI lên Canvas_MobileHUD — nếu chưa tự vẽ nút con,
     script sẽ TỰ ĐỘNG tạo D-Pad góc trái dưới, Nút BOM góc phải dưới, thanh HUD Timer
     và bảng Xem QC / Chơi lại ngay khi bấm Play! Nếu muốn tự thiết kế UI thì tạo
     BottomLeft_DPad + BottomRight_BombBtn + UI_HUD rồi kéo vào các ô Inspector.)

3. LUỒNG GAMEPLAY MỚI (PHÙ THỦY 4 GÓC · LÍNH CẤP 1->4 · BOSS · RANDOM 20-120 GIÂY TÙY ĐỘ KHÓ)
--------------------------------------------------------------------------------
- Mỗi đợt được random thời gian trong khoảng 20 - 120 giây tùy theo độ khó (màn/đợt đầu rộng về phía 120s, càng lên cao càng rút về phía 20s):
  + Đợt 1: Phù thủy ẩn hiện nhấp nháy đỏ di chuyển từ từ từ góc đền hiện tại
    sang góc đền gần nhất trong thời gian của đợt, triệu hồi Lính Cấp 1.
  + Nếu diệt hết Lính trước khi hết giờ -> Phù thủy đi tiếp góc gần nhất kế tiếp:
      * Đợt 2: Lính Cấp 1 + Cấp 2 cùng xuất hiện.
      * Đợt 3: Lính Cấp 1 + Cấp 2 + Cấp 3 cùng xuất hiện.
      * Đợt 4: Lính Cấp 1 + Cấp 2 + Cấp 3 + Cấp 4 cùng xuất hiện.
  + Diệt hết Đợt 4 -> Đến BOSS xuất hiện! Hạ được Boss -> Camera rung mạnh + Qua màn!
- Luật Thua (nghiêm ngặt):
  + Chỉ cần 1 lần hết thời gian random (20-120s) mà chưa tiêu diệt hết Lính trên sân (hoặc Cáo dính bom),
    game lập tức hiện bảng bắt buộc chọn: [Xem Video QC] để hồi sinh đánh tiếp đợt đó
    hoặc [Chơi lại từ đầu] về Màn 1 - Đợt 1.
`;

export const SHRINE_BOMBER_TEMPLATES: UnityScriptTemplate[] = [
  {
    id: "tpl-shrine-mobile-controls",
    fileName: "ShrineMobileControlsUI.cs",
    title: "1. Điều khiển 4 hướng góc trái dưới & Nút đặt bom góc phải dưới",
    category: "shrine-bomber",
    categoryLabel: "Bomberman Đền Thờ",
    targetDevices: "Android / iOS · Multi-Touch uGUI",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Quản lý vùng chạm D-Pad 4 hướng ở góc dưới bên trái và nút đặt bom tức thì ở góc dưới bên phải màn hình. Hỗ trợ đa điểm độc lập (vừa chạy vừa đặt bom), không dùng IPointerCancelHandler gây lỗi biên dịch và hoàn toàn Zero-GC.",
    highlights: [
      "Hỗ trợ đa chạm (Multi-Touch) bằng pointerId riêng cho D-Pad và nút Bom",
      "Chuẩn hóa hướng về 4 trục (Lên/Xuống/Trái/Phải) với vùng chết chống trượt tay",
      "Tự giải phóng trạng thái phím khi OnDisable để tránh kẹt nút lúc chuyển cảnh",
    ],
    code: `using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

/// <summary>
/// Bộ điều khiển cảm ứng di động cho game Bomberman Đền Thờ Nhật Bản:
/// - Góc dưới bên trái: D-Pad ảo 4 hướng mượt mà với vùng chết chống rung tay.
/// - Góc dưới bên phải: Nút đặt bom tức thì phản hồi ngay ở khung hình chạm (OnPointerDown).
/// - Tự động tạo sẵn giao diện D-Pad & Nút Bom trên Canvas nếu người dùng chưa kéo thủ công.
/// </summary>
[DisallowMultipleComponent]
public sealed class ShrineMobileControlsUI : MonoBehaviour
{
    [Header("Vùng chạm UI (Để trống sẽ tự động tạo nút khi vào game)")]
    [Tooltip("Vùng D-Pad Neo ở góc dưới bên trái màn hình")]
    [SerializeField] private RectTransform _dpadHitbox;

    [Tooltip("Núm tròn di chuyển bên trong D-Pad (tùy chọn)")]
    [SerializeField] private RectTransform _dpadKnob;

    [Tooltip("Nút Đặt Bom Neo ở góc dưới bên phải màn hình")]
    [SerializeField] private RectTransform _bombButtonRect;

    [Header("Thông số cảm ứng")]
    [Tooltip("Bán kính di chuyển tối đa của núm D-Pad (pixel UI)")]
    [SerializeField] private float _knobMaxOffset = 64f;

    [Tooltip("Ngưỡng vùng chết để tránh nhân vật tự quay khi chạm nhẹ")]
    [Range(0.1f, 0.5f)]
    [SerializeField] private float _deadZone = 0.22f;

    [Tooltip("Tắt để xoay 360 độ mượt hoàn toàn; bật để khóa gọn 4 hướng mượt mà")]
    [SerializeField] private bool _lockToFourDirections = true;

    [Tooltip("Tự động sinh nút D-Pad và nút Bom nếu chưa gắn sẵn trong Inspector")]
    [SerializeField] private bool _autoCreateMissingUi = true;

    // Hướng di chuyển mượt (-1..1) để nhân vật đọc trực tiếp mỗi khung hình
    public Vector2 MoveDirection { get; private set; }

    // Cờ đặt bom kích hoạt một lần mỗi lượt bấm
    private bool _bombQueued;

    private FourWayPadHandler _padHandler;
    private BombTouchHandler _bombHandler;
    private Sprite _autoCircleSprite;

    private void Awake()
    {
        if (_autoCreateMissingUi && (_dpadHitbox == null || _bombButtonRect == null))
        {
            EnsureAutoControlsUi();
        }

        // Gắn bộ bắt sự kiện cảm ứng vào đúng hai vùng UI mà không cần tạo file rời
        if (_dpadHitbox != null)
        {
            _padHandler = _dpadHitbox.gameObject.GetComponent<FourWayPadHandler>();
            if (_padHandler == null)
            {
                _padHandler = _dpadHitbox.gameObject.AddComponent<FourWayPadHandler>();
            }
            _padHandler.Bind(this, _dpadHitbox, _dpadKnob, _knobMaxOffset, _deadZone, _lockToFourDirections);
        }

        if (_bombButtonRect != null)
        {
            _bombHandler = _bombButtonRect.gameObject.GetComponent<BombTouchHandler>();
            if (_bombHandler == null)
            {
                _bombHandler = _bombButtonRect.gameObject.AddComponent<BombTouchHandler>();
            }
            _bombHandler.Bind(this, _bombButtonRect);
        }
    }

    private void EnsureAutoControlsUi()
    {
        Canvas targetCanvas = GetComponent<Canvas>();
        if (targetCanvas == null) targetCanvas = GetComponentInParent<Canvas>();
        if (targetCanvas == null) targetCanvas = FindFirstObjectByType<Canvas>();
        if (targetCanvas == null)
        {
            GameObject canvasObj = new GameObject("Auto_MobileCanvas");
            targetCanvas = canvasObj.AddComponent<Canvas>();
            targetCanvas.renderMode = RenderMode.ScreenSpaceOverlay;
            CanvasScaler scaler = canvasObj.AddComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(1080f, 1920f);
            scaler.matchWidthOrHeight = 0.5f;
            canvasObj.AddComponent<GraphicRaycaster>();
        }

        if (_autoCircleSprite == null)
        {
            _autoCircleSprite = CreateCircleSprite();
        }

        Transform root = targetCanvas.transform;

        if (_dpadHitbox == null)
        {
            // Tạo D-Pad hình tròn ở góc dưới bên trái màn hình
            GameObject padObj = new GameObject("Auto_BottomLeft_DPad", typeof(RectTransform), typeof(Image));
            padObj.transform.SetParent(root, false);
            _dpadHitbox = padObj.GetComponent<RectTransform>();
            _dpadHitbox.anchorMin = Vector2.zero;
            _dpadHitbox.anchorMax = Vector2.zero;
            _dpadHitbox.pivot = new Vector2(0.5f, 0.5f);
            _dpadHitbox.anchoredPosition = new Vector2(180f, 180f);
            _dpadHitbox.sizeDelta = new Vector2(260f, 260f);

            Image padImg = padObj.GetComponent<Image>();
            padImg.sprite = _autoCircleSprite;
            padImg.color = new Color(0.08f, 0.12f, 0.18f, 0.48f);
            padImg.raycastTarget = true;

            // Tạo núm tròn bên trong D-Pad (tắt Raycast Target để không cản kéo tay)
            GameObject knobObj = new GameObject("Auto_DpadKnob", typeof(RectTransform), typeof(Image));
            knobObj.transform.SetParent(_dpadHitbox, false);
            _dpadKnob = knobObj.GetComponent<RectTransform>();
            _dpadKnob.anchorMin = new Vector2(0.5f, 0.5f);
            _dpadKnob.anchorMax = new Vector2(0.5f, 0.5f);
            _dpadKnob.pivot = new Vector2(0.5f, 0.5f);
            _dpadKnob.anchoredPosition = Vector2.zero;
            _dpadKnob.sizeDelta = new Vector2(104f, 104f);

            Image knobImg = knobObj.GetComponent<Image>();
            knobImg.sprite = _autoCircleSprite;
            knobImg.color = new Color(1f, 0.96f, 0.85f, 0.88f);
            knobImg.raycastTarget = false;
        }

        if (_bombButtonRect == null)
        {
            // Tạo nút Đặt Bom đỏ nổi bật ở góc dưới bên phải màn hình
            GameObject bombObj = new GameObject("Auto_BottomRight_BombBtn", typeof(RectTransform), typeof(Image));
            bombObj.transform.SetParent(root, false);
            _bombButtonRect = bombObj.GetComponent<RectTransform>();
            _bombButtonRect.anchorMin = new Vector2(1f, 0f);
            _bombButtonRect.anchorMax = new Vector2(1f, 0f);
            _bombButtonRect.pivot = new Vector2(0.5f, 0.5f);
            _bombButtonRect.anchoredPosition = new Vector2(-165f, 175f);
            _bombButtonRect.sizeDelta = new Vector2(176f, 176f);

            Image bombImg = bombObj.GetComponent<Image>();
            bombImg.sprite = _autoCircleSprite;
            bombImg.color = new Color(0.92f, 0.24f, 0.16f, 0.90f);
            bombImg.raycastTarget = true;

            GameObject labelObj = new GameObject("Auto_BombLabel", typeof(RectTransform), typeof(Text));
            labelObj.transform.SetParent(_bombButtonRect, false);
            RectTransform labelRect = labelObj.GetComponent<RectTransform>();
            labelRect.anchorMin = Vector2.zero;
            labelRect.anchorMax = Vector2.one;
            labelRect.offsetMin = Vector2.zero;
            labelRect.offsetMax = Vector2.zero;

            Text label = labelObj.GetComponent<Text>();
            label.text = "BOM";
            label.alignment = TextAnchor.MiddleCenter;
            label.fontSize = 38;
            label.fontStyle = FontStyle.Bold;
            label.color = Color.white;
            label.raycastTarget = false;
            Font uiFont = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            if (uiFont != null) label.font = uiFont;
        }
    }

    private static Sprite CreateCircleSprite()
    {
        const int size = 64;
        Texture2D tex = new Texture2D(size, size, TextureFormat.RGBA32, false);
        tex.wrapMode = TextureWrapMode.Clamp;
        Color32[] pixels = new Color32[size * size];
        float center = (size - 1) * 0.5f;
        float radius = center - 1f;

        for (int y = 0; y < size; y++)
        {
            for (int x = 0; x < size; x++)
            {
                float dx = x - center;
                float dy = y - center;
                float dist = Mathf.Sqrt(dx * dx + dy * dy);
                float alpha = Mathf.Clamp01(radius - dist + 1f);
                byte a = (byte)Mathf.RoundToInt(alpha * 255f);
                pixels[y * size + x] = new Color32(255, 255, 255, a);
            }
        }

        tex.SetPixels32(pixels);
        tex.Apply(false, true);
        return Sprite.Create(tex, new Rect(0f, 0f, size, size), new Vector2(0.5f, 0.5f), 100f);
    }

    private void OnDisable()
    {
        // Xóa sạch trạng thái ngón tay nếu UI bị ẩn giữa chừng (hết màn hoặc mở bảng thua)
        MoveDirection = Vector2.zero;
        _bombQueued = false;
        if (_padHandler != null) _padHandler.ResetPadVisual();
        if (_bombHandler != null) _bombHandler.ResetButtonVisual();
    }

    /// <summary>
    /// Tiêu thụ tín hiệu bấm nút đặt bom một lần duy nhất trong khung hình.
    /// </summary>
    public bool ConsumeBombPress()
    {
        if (!_bombQueued) return false;
        _bombQueued = false;
        return true;
    }

    internal void SetMoveDirection(Vector2 dir)
    {
        MoveDirection = dir;
    }

    internal void TriggerBombPress()
    {
        _bombQueued = true;
    }

    /// <summary>
    /// Lớp con nội bộ xử lý chạm & kéo cho D-Pad góc trái dưới.
    /// </summary>
    private sealed class FourWayPadHandler : MonoBehaviour, IPointerDownHandler, IDragHandler, IPointerUpHandler
    {
        private ShrineMobileControlsUI _owner;
        private RectTransform _padRect;
        private RectTransform _knobRect;
        private float _maxOffset;
        private float _deadZoneThreshold;
        private bool _fourWayOnly;
        private int _activePointerId = int.MinValue;

        public void Bind(
            ShrineMobileControlsUI owner,
            RectTransform padRect,
            RectTransform knobRect,
            float maxOffset,
            float deadZone,
            bool fourWayOnly)
        {
            _owner = owner;
            _padRect = padRect;
            _knobRect = knobRect;
            _maxOffset = maxOffset;
            _deadZoneThreshold = deadZone;
            _fourWayOnly = fourWayOnly;
        }

        public void OnPointerDown(PointerEventData eventData)
        {
            if (_activePointerId != int.MinValue) return;
            _activePointerId = eventData.pointerId;
            UpdateDirection(eventData);
        }

        public void OnDrag(PointerEventData eventData)
        {
            if (eventData.pointerId != _activePointerId) return;
            UpdateDirection(eventData);
        }

        public void OnPointerUp(PointerEventData eventData)
        {
            if (eventData.pointerId != _activePointerId) return;
            ResetPadVisual();
        }

        public void ResetPadVisual()
        {
            _activePointerId = int.MinValue;
            if (_owner != null) _owner.SetMoveDirection(Vector2.zero);
            if (_knobRect != null) _knobRect.anchoredPosition = Vector2.zero;
        }

        private void UpdateDirection(PointerEventData eventData)
        {
            if (_padRect == null || _owner == null) return;

            if (!RectTransformUtility.ScreenPointToLocalPointInRectangle(
                _padRect, eventData.position, eventData.pressEventCamera, out Vector2 localPoint))
            {
                return;
            }

            Vector2 clamped = Vector2.ClampMagnitude(localPoint, _maxOffset);
            if (_knobRect != null)
            {
                _knobRect.anchoredPosition = clamped;
            }

            Vector2 normalized = clamped / Mathf.Max(1f, _maxOffset);
            if (normalized.sqrMagnitude < _deadZoneThreshold * _deadZoneThreshold)
            {
                _owner.SetMoveDirection(Vector2.zero);
                return;
            }

            if (_fourWayOnly)
            {
                // Chỉ khóa hướng đi về 4 trục, vẫn chạy liên tục không giật theo ô vuông
                if (Mathf.Abs(normalized.x) >= Mathf.Abs(normalized.y))
                {
                    _owner.SetMoveDirection(new Vector2(Mathf.Sign(normalized.x), 0f));
                }
                else
                {
                    _owner.SetMoveDirection(new Vector2(0f, Mathf.Sign(normalized.y)));
                }
            }
            else
            {
                _owner.SetMoveDirection(normalized.normalized);
            }
        }
    }

    /// <summary>
    /// Lớp con nội bộ xử lý chạm tức thì nút Đặt Bom góc phải dưới.
    /// </summary>
    private sealed class BombTouchHandler : MonoBehaviour, IPointerDownHandler, IPointerUpHandler
    {
        private ShrineMobileControlsUI _owner;
        private RectTransform _btnRect;
        private int _activePointerId = int.MinValue;
        private Vector3 _restScale = Vector3.one;

        public void Bind(ShrineMobileControlsUI owner, RectTransform btnRect)
        {
            _owner = owner;
            _btnRect = btnRect;
            if (_btnRect != null) _restScale = _btnRect.localScale;
        }

        public void OnPointerDown(PointerEventData eventData)
        {
            if (_activePointerId != int.MinValue) return;
            _activePointerId = eventData.pointerId;
            if (_btnRect != null) _btnRect.localScale = _restScale * 0.90f;
            if (_owner != null) _owner.TriggerBombPress();
        }

        public void OnPointerUp(PointerEventData eventData)
        {
            if (eventData.pointerId != _activePointerId) return;
            ResetButtonVisual();
        }

        public void ResetButtonVisual()
        {
            _activePointerId = int.MinValue;
            if (_btnRect != null) _btnRect.localScale = _restScale;
        }
    }
}`,
  },
  {
    id: "tpl-shrine-player",
    fileName: "BombermanPlayerUnit.cs",
    title: "2. Nhân vật chính Cáo Thần Chibi (Chạy mượt liên tục, lắc lư, đặt & đá bom)",
    category: "shrine-bomber",
    categoryLabel: "Bomberman Đền Thờ",
    targetDevices: "Android / iOS · URP SRP Batcher",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Điều khiển nhân vật Cáo Thần Chibi di chuyển mượt mà liên tục theo gia tốc (tuyệt đối không giật từng ô vuông), chạy lúc lắc vui nhộn, chỉ căn ô khi đặt bom và hỗ trợ đá bom + Fever 5 giây rực sáng bằng MaterialPropertyBlock.",
    highlights: [
      "Di chuyển liên tục với Vector3.MoveTowards êm ái, không bị khựng hay nhảy từng ô vuông",
      "Phát hiện bom phía trước bằng Physics.OverlapSphereNonAlloc không phát sinh GC Alloc",
      "Nhấp nháy sáng khi Fever hoặc hồi sinh bằng MaterialPropertyBlock + _BaseColor",
    ],
    code: `using UnityEngine;

/// <summary>
/// Nhân vật chính Cáo Thần Chibi trong game Bomberman Đền Thờ Nhật Bản:
/// - Di chuyển mượt mà liên tục từng khung hình qua CharacterController (không giật từng ô vuông).
/// - Hiệu ứng chạy lúc lắc và nhún nhẹ chỉ áp dụng lên VisualRoot để thân & Camera không bị rung.
/// - Húc văng bom chưa nổ theo hướng chạy; kích hoạt rực sáng khi vào trạng thái Fever.
/// </summary>
[DisallowMultipleComponent]
[RequireComponent(typeof(CharacterController))]
public sealed class BombermanPlayerUnit : MonoBehaviour
{
    private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");

    [Header("Tham chiếu hệ thống")]
    [SerializeField] private ShrineMobileControlsUI _mobileControls;
    [SerializeField] private SharedBombPool _bombPool;
    [SerializeField] private EndlessStageDirector _stageDirector;
    [SerializeField] private ShrineAudioManager _audioManager;

    [Header("Thân hình & Hiệu ứng URP")]
    [SerializeField] private Transform _visualRoot;
    [SerializeField] private Renderer _foxRenderer;
    [SerializeField] private Color _normalColor = Color.white;
    [SerializeField] private Color _feverColor = new Color(1f, 0.85f, 0.25f, 1f);

    [Header("Thông số di chuyển mượt & Bom")]
    [SerializeField] private float _moveSpeed = 6.2f;
    [SerializeField] private float _moveAcceleration = 42f;
    [SerializeField] private float _feverSpeedBonus = 1.6f;
    [SerializeField] private float _turnSpeed = 16f;
    [SerializeField] private float _waddleFrequency = 14f;
    [SerializeField] private float _waddleTiltAngle = 11f;
    [SerializeField] private float _visualHopHeight = 0.12f;
    [SerializeField] private float _bombGridCellSize = 2f;
    [SerializeField] private float _bombDropCooldown = 0.25f;
    [SerializeField] private float _kickProbeDistance = 0.75f;
    [SerializeField] private float _kickProbeRadius = 0.45f;
    [SerializeField] private LayerMask _bombLayerMask;

    private CharacterController _controller;
    private Transform _cachedTransform;
    private MaterialPropertyBlock _propBlock;
    private readonly Collider[] _bombProbeBuffer = new Collider[4];

    private Vector3 _facingDirection = Vector3.forward;
    private Vector3 _currentHorizontalVel;
    private Vector3 _visualRestLocalPos;
    private float _waddleTimer;
    private float _dropCooldownTimer;
    private float _invincibleTimer;
    private float _feverTimer;
    private bool _isAlive = true;

    public bool IsAlive => _isAlive;
    public bool IsFeverActive => _feverTimer > 0f;

    private void Awake()
    {
        // Lưu cache toàn bộ Component ngay lúc khởi tạo để Update đạt 0 GC Alloc
        _controller = GetComponent<CharacterController>();
        _cachedTransform = transform;
        if (_visualRoot != null) _visualRestLocalPos = _visualRoot.localPosition;
        if (_mobileControls == null) _mobileControls = FindFirstObjectByType<ShrineMobileControlsUI>();
        if (_bombPool == null) _bombPool = FindFirstObjectByType<SharedBombPool>();
        if (_stageDirector == null) _stageDirector = FindFirstObjectByType<EndlessStageDirector>();
        if (_audioManager == null) _audioManager = FindFirstObjectByType<ShrineAudioManager>();
        _propBlock = new MaterialPropertyBlock();
        ApplyVisualColor(_normalColor);
    }

    private void Update()
    {
        if (!_isAlive) return;

        float dt = Time.deltaTime;
        if (_dropCooldownTimer > 0f) _dropCooldownTimer -= dt;
        if (_invincibleTimer > 0f) _invincibleTimer -= dt;
        if (_feverTimer > 0f) _feverTimer -= dt;

        Vector2 moveInput = ReadCombinedInput();
        HandleSmoothMovementAndWaddle(moveInput, dt);
        CheckAndKickAheadBomb();

        if (ShouldDropBomb() && _dropCooldownTimer <= 0f)
        {
            DropBombAtFeet();
        }

        UpdateFeverAndShieldVisual();
    }

    /// <summary>
    /// Đặt lại vị trí Cáo Thần khi bắt đầu màn mới hoặc khi được hồi sinh bằng Quảng cáo.
    /// </summary>
    public void ResetForStage(Vector3 spawnPosition, float invincibilitySeconds)
    {
        _controller.enabled = false;
        _cachedTransform.position = spawnPosition;
        _controller.enabled = true;

        _currentHorizontalVel = Vector3.zero;
        _isAlive = true;
        _invincibleTimer = invincibilitySeconds;
        _feverTimer = 0f;
        _dropCooldownTimer = 0f;
        ApplyVisualColor(_normalColor);
    }

    /// <summary>
    /// Kích hoạt 5 giây Fever rực sáng tăng tốc chạy cho Cáo Thần.
    /// </summary>
    public void ActivateFever(float durationSeconds)
    {
        _feverTimer = Mathf.Max(_feverTimer, durationSeconds);
    }

    /// <summary>
    /// Xử lý khi bị sóng nổ trúng phải.
    /// </summary>
    public void OnHitByExplosion()
    {
        if (!_isAlive || _invincibleTimer > 0f) return;

        _isAlive = false;
        _currentHorizontalVel = Vector3.zero;
        if (_visualRoot != null)
        {
            _visualRoot.localRotation = Quaternion.identity;
            _visualRoot.localPosition = _visualRestLocalPos;
        }
        if (_audioManager != null) _audioManager.PlayPlayerHit();
        if (_stageDirector != null) _stageDirector.NotifyPlayerDefeated();
    }

    private Vector2 ReadCombinedInput()
    {
        if (_mobileControls != null && _mobileControls.MoveDirection.sqrMagnitude > 0.01f)
        {
            return _mobileControls.MoveDirection;
        }

#if ENABLE_LEGACY_INPUT_MANAGER
        float h = Input.GetAxisRaw("Horizontal");
        float v = Input.GetAxisRaw("Vertical");
        if (Mathf.Abs(h) > 0.1f || Mathf.Abs(v) > 0.1f)
        {
            return new Vector2(h, v).normalized;
        }
#endif
        return Vector2.zero;
    }

    private bool ShouldDropBomb()
    {
        if (_mobileControls != null && _mobileControls.ConsumeBombPress())
        {
            return true;
        }
#if ENABLE_LEGACY_INPUT_MANAGER
        return Input.GetKeyDown(KeyCode.Space);
#else
        return false;
#endif
    }

    private void HandleSmoothMovementAndWaddle(Vector2 moveInput, float dt)
    {
        Vector3 inputDir = new Vector3(moveInput.x, 0f, moveInput.y);
        float maxSpeed = _moveSpeed + (_feverTimer > 0f ? _feverSpeedBonus : 0f);
        Vector3 targetVel = inputDir.sqrMagnitude > 0.01f
            ? inputDir.normalized * maxSpeed
            : Vector3.zero;

        // Tăng/giảm tốc mượt mà bằng MoveTowards, tuyệt đối không giật khựng theo ô lưới
        _currentHorizontalVel = Vector3.MoveTowards(_currentHorizontalVel, targetVel, _moveAcceleration * dt);

        Vector3 displacement = _currentHorizontalVel * dt;
        displacement.y = -4f * dt;
        _controller.Move(displacement);

        if (inputDir.sqrMagnitude > 0.01f)
        {
            _facingDirection = inputDir.normalized;
            Quaternion targetRot = Quaternion.LookRotation(_facingDirection, Vector3.up);
            _cachedTransform.rotation = Quaternion.Slerp(_cachedTransform.rotation, targetRot, _turnSpeed * dt);

            // Tạo dáng chạy lúc lắc và nhún nhẹ chỉ trên VisualRoot
            _waddleTimer += dt * _waddleFrequency;
            if (_visualRoot != null)
            {
                float tilt = Mathf.Sin(_waddleTimer) * _waddleTiltAngle;
                float hop = Mathf.Abs(Mathf.Sin(_waddleTimer)) * _visualHopHeight;
                _visualRoot.localRotation = Quaternion.Euler(0f, 0f, tilt);
                _visualRoot.localPosition = _visualRestLocalPos + new Vector3(0f, hop, 0f);
            }
        }
        else if (_visualRoot != null)
        {
            _visualRoot.localRotation = Quaternion.Slerp(_visualRoot.localRotation, Quaternion.identity, 14f * dt);
            _visualRoot.localPosition = Vector3.Lerp(_visualRoot.localPosition, _visualRestLocalPos, 14f * dt);
        }
    }

    private void DropBombAtFeet()
    {
        if (_bombPool == null) return;

        float cell = Mathf.Max(0.5f, _bombGridCellSize);
        Vector3 snappedPos = new Vector3(
            Mathf.Round(_cachedTransform.position.x / cell) * cell,
            0.5f,
            Mathf.Round(_cachedTransform.position.z / cell) * cell);

        SharedCrossBomb bomb = _bombPool.SpawnBomb(
            snappedPos,
            BombOwnerSide.Player,
            _feverTimer > 0f ? 3 : 2);

        if (bomb != null)
        {
            _dropCooldownTimer = _bombDropCooldown;
            if (_audioManager != null) _audioManager.PlayBombPlace();
        }
    }

    private void CheckAndKickAheadBomb()
    {
        Vector3 probeCenter = _cachedTransform.position + _facingDirection * _kickProbeDistance + Vector3.up * 0.4f;
        int hitCount = Physics.OverlapSphereNonAlloc(probeCenter, _kickProbeRadius, _bombProbeBuffer, _bombLayerMask);

        for (int i = 0; i < hitCount; i++)
        {
            Collider col = _bombProbeBuffer[i];
            if (col == null) continue;
            if (col.TryGetComponent(out SharedCrossBomb bomb))
            {
                if (bomb.TryKick(_facingDirection) && _audioManager != null)
                {
                    _audioManager.PlayBombKick();
                }
            }
        }
    }

    private void UpdateFeverAndShieldVisual()
    {
        if (_foxRenderer == null) return;

        if (_invincibleTimer > 0f)
        {
            bool flash = Mathf.Sin(Time.time * 24f) > 0f;
            ApplyVisualColor(flash ? _feverColor : _normalColor);
        }
        else if (_feverTimer > 0f)
        {
            float pulse = 0.5f + 0.5f * Mathf.Sin(Time.time * 12f);
            ApplyVisualColor(Color.Lerp(_normalColor, _feverColor, pulse));
        }
        else
        {
            ApplyVisualColor(_normalColor);
        }
    }

    private void ApplyVisualColor(Color color)
    {
        if (_foxRenderer == null) return;
        _propBlock.SetColor(BaseColorId, color);
        _foxRenderer.SetPropertyBlock(_propBlock);
    }
}`,
  },
  {
    id: "tpl-shrine-bomb-pool",
    fileName: "SharedBombPool.cs",
    title: "3. Hồ chứa Bom dùng chung (Object Pool Zero-GC)",
    category: "shrine-bomber",
    categoryLabel: "Bomberman Đền Thờ",
    targetDevices: "Android / iOS · Zero GC Alloc",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Quản lý hồ chứa bom tái sử dụng (Object Pool) cho cả Cáo Thần, Lính và Boss. Cấp phát sẵn toàn bộ bom ngay trong Awake để lúc giao chiến đặt và nổ bom liên tục không bao giờ gây khựng hình.",
    highlights: [
      "Tạo sẵn hàng đợi bom trong Awake(), tái sử dụng 100% không gọi Destroy",
      "Phân biệt phe đặt bom qua BombOwnerSide (Player vs Enemy) ngay trong file chuẩn",
      "Hỗ trợ thu hồi sạch toàn bộ bom đang trên sân khi chuyển màn mới",
    ],
    code: `using System.Collections.Generic;
using UnityEngine;

/// <summary>
/// Phân biệt phe nào đã đặt quả bom để tính sát thương và cộng điểm chính xác.
/// </summary>
public enum BombOwnerSide
{
    Player = 0,
    Enemy = 1,
}

/// <summary>
/// Hồ chứa Bom tái sử dụng (Object Pool) dùng chung cho Cáo Thần, Lính và Boss.
/// Cấp phát sẵn toàn bộ bom trong Awake để gameplay Android/iOS đạt 60 FPS mượt mà.
/// </summary>
[DisallowMultipleComponent]
public sealed class SharedBombPool : MonoBehaviour
{
    [Header("Cấu hình Prefab & Dung lượng Pool")]
    [SerializeField] private SharedCrossBomb _bombPrefab;
    [SerializeField] private int _prewarmCount = 18;

    private readonly Queue<SharedCrossBomb> _availableBombs = new Queue<SharedCrossBomb>(24);
    private readonly List<SharedCrossBomb> _activeBombs = new List<SharedCrossBomb>(24);

    private EndlessStageDirector _stageDirector;
    private ShrineAudioManager _audioManager;
    private ShrineFollowCamera _followCamera;

    private void Awake()
    {
        // Tìm các hệ thống hỗ trợ một lần duy nhất ngoài vòng lặp Update
        _stageDirector = FindFirstObjectByType<EndlessStageDirector>();
        _audioManager = FindFirstObjectByType<ShrineAudioManager>();
        _followCamera = FindFirstObjectByType<ShrineFollowCamera>();

        PrewarmPool();
    }

    /// <summary>
    /// Lấy một quả bom từ Pool đặt lên lưới sân chơi.
    /// </summary>
    public SharedCrossBomb SpawnBomb(Vector3 worldPos, BombOwnerSide ownerSide, int blastRange)
    {
        if (_availableBombs.Count == 0)
        {
            if (_bombPrefab == null) return null;
            CreateNewBombInstance();
        }

        SharedCrossBomb bomb = _availableBombs.Dequeue();
        _activeBombs.Add(bomb);
        bomb.Activate(worldPos, ownerSide, blastRange, this, _stageDirector, _audioManager, _followCamera);
        return bomb;
    }

    /// <summary>
    /// Đưa quả bom vừa nổ xong trở lại hàng đợi Pool để tái sử dụng.
    /// </summary>
    public void ReturnBomb(SharedCrossBomb bomb)
    {
        if (bomb == null) return;
        _activeBombs.Remove(bomb);
        bomb.gameObject.SetActive(false);
        _availableBombs.Enqueue(bomb);
    }

    /// <summary>
    /// Thu hồi toàn bộ bom đang đếm giờ trên sân khi chuyển màn hoặc chơi lại.
    /// </summary>
    public void ClearAllActiveBombs()
    {
        for (int i = _activeBombs.Count - 1; i >= 0; i--)
        {
            SharedCrossBomb bomb = _activeBombs[i];
            if (bomb != null)
            {
                bomb.gameObject.SetActive(false);
                _availableBombs.Enqueue(bomb);
            }
        }
        _activeBombs.Clear();
    }

    private void PrewarmPool()
    {
        if (_bombPrefab == null) return;
        for (int i = 0; i < _prewarmCount; i++)
        {
            CreateNewBombInstance();
        }
    }

    private void CreateNewBombInstance()
    {
        SharedCrossBomb instance = Instantiate(_bombPrefab, transform);
        instance.gameObject.SetActive(false);
        _availableBombs.Enqueue(instance);
    }
}`,
  },
  {
    id: "tpl-shrine-cross-bomb",
    fileName: "SharedCrossBomb.cs",
    title: "4. Bom Chữ Thập trượt 4 hướng & Nổ ngay khi húc trúng Địch",
    category: "shrine-bomber",
    categoryLabel: "Bomberman Đền Thờ",
    targetDevices: "Android / iOS · NonAlloc Physics",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Logic trái bom có ngòi 2.2 giây (khi bị đá sẽ giữ tối thiểu 0.7 giây hồi hộp). Trượt thẳng 4 hướng: đụng tường SolidWall dừng lại, húc trúng Enemy/Boss nổ ngay tức thì, và quét sóng nổ chữ thập không cấp phát rác bộ nhớ.",
    highlights: [
      "Ngòi 2.2 giây vừa đủ né, khi bị đá trượt còn tối thiểu 0.7 giây tăng độ kịch tính",
      "Dùng Physics.RaycastNonAlloc & OverlapSphereNonAlloc đạt chuẩn Zero GC Alloc",
      "Nhấp nháy cảnh báo đỏ theo nhịp tim bằng MaterialPropertyBlock trên URP",
    ],
    code: `using UnityEngine;

/// <summary>
/// Trái bom dùng chung trong Đền Thờ Nhật Bản:
/// - Ngòi nổ 2.2 giây; nếu bị Cáo Thần húc văng đi thì tối thiểu còn 0.7 giây mới nổ.
/// - Khi đang trượt: đụng tường SolidWall thì dừng lại; đụng Boss/Lính thì NỔ NGAY LẬP TỨC.
/// - Sóng nổ hình chữ thập 4 hướng hoàn toàn dùng Physics NonAlloc (Zero GC Alloc).
/// </summary>
[DisallowMultipleComponent]
public sealed class SharedCrossBomb : MonoBehaviour
{
    private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
    private static readonly Vector3[] CardinalDirections =
    {
        Vector3.forward,
        Vector3.back,
        Vector3.left,
        Vector3.right,
    };

    [Header("Thời gian ngòi & Tốc độ húc văng")]
    [SerializeField] private float _fuseDuration = 2.2f;
    [SerializeField] private float _minFuseAfterKick = 0.7f;
    [SerializeField] private float _slideSpeed = 11f;
    [SerializeField] private float _gridCellSize = 2f;
    [SerializeField] private float _bombRadius = 0.55f;

    [Header("Layer & Hiển thị URP")]
    [SerializeField] private LayerMask _solidWallMask;
    [SerializeField] private LayerMask _targetUnitMask;
    [SerializeField] private Renderer _bombRenderer;
    [SerializeField] private Color _normalFuseColor = new Color(0.2f, 0.2f, 0.25f, 1f);
    [SerializeField] private Color _warningPulseColor = new Color(1f, 0.25f, 0.15f, 1f);

    private Transform _cachedTransform;
    private MaterialPropertyBlock _propBlock;
    private readonly RaycastHit[] _rayBuffer = new RaycastHit[4];
    private readonly Collider[] _overlapBuffer = new Collider[12];

    private SharedBombPool _pool;
    private EndlessStageDirector _stageDirector;
    private ShrineAudioManager _audioManager;
    private ShrineFollowCamera _followCamera;

    private BombOwnerSide _ownerSide;
    private int _blastRange = 2;
    private float _fuseRemaining;
    private bool _isSliding;
    private Vector3 _slideDir;
    private bool _hasExploded;

    private void Awake()
    {
        _cachedTransform = transform;
        _propBlock = new MaterialPropertyBlock();
    }

    public void Activate(
        Vector3 spawnPos,
        BombOwnerSide ownerSide,
        int blastRange,
        SharedBombPool pool,
        EndlessStageDirector director,
        ShrineAudioManager audioManager,
        ShrineFollowCamera followCamera)
    {
        _cachedTransform.position = spawnPos;
        _ownerSide = ownerSide;
        _blastRange = Mathf.Max(1, blastRange);
        _pool = pool;
        _stageDirector = director;
        _audioManager = audioManager;
        _followCamera = followCamera;

        _fuseRemaining = _fuseDuration;
        _isSliding = false;
        _slideDir = Vector3.zero;
        _hasExploded = false;

        ApplyFuseColor(_normalFuseColor);
        gameObject.SetActive(true);
    }

    /// <summary>
    /// Được gọi khi Cáo Thần húc vào bom chưa nổ để đẩy bom trượt thẳng theo 4 hướng.
    /// </summary>
    public bool TryKick(Vector3 kickDirection)
    {
        if (_hasExploded || _isSliding) return false;

        // Chuẩn hóa hướng đẩy về đúng 1 trong 4 trục ngang/dọc
        Vector3 cardinal = Mathf.Abs(kickDirection.x) >= Mathf.Abs(kickDirection.z)
            ? new Vector3(Mathf.Sign(kickDirection.x), 0f, 0f)
            : new Vector3(0f, 0f, Mathf.Sign(kickDirection.z));

        // Kiểm tra ngay trước mặt nếu sát tường SolidWall thì không thể đẩy
        int wallHits = Physics.RaycastNonAlloc(
            _cachedTransform.position,
            cardinal,
            _rayBuffer,
            _bombRadius + 0.18f,
            _solidWallMask,
            QueryTriggerInteraction.Ignore);

        if (wallHits > 0) return false;

        _isSliding = true;
        _slideDir = cardinal;
        if (_fuseRemaining < _minFuseAfterKick)
        {
            _fuseRemaining = _minFuseAfterKick;
        }
        return true;
    }

    private void Update()
    {
        if (_hasExploded) return;

        float dt = Time.deltaTime;
        if (_isSliding)
        {
            AdvanceSlide(dt);
            if (_hasExploded) return;
        }

        _fuseRemaining -= dt;
        UpdateFusePulseVisual();

        if (_fuseRemaining <= 0f)
        {
            Explode();
        }
    }

    private void AdvanceSlide(float dt)
    {
        float step = _slideSpeed * dt;
        Vector3 pos = _cachedTransform.position;

        // 1. Nếu đụng Enemy/Boss trên đường trượt -> kích nổ ngay lập tức!
        int enemyHits = Physics.SphereCastNonAlloc(
            pos,
            _bombRadius * 0.85f,
            _slideDir,
            _rayBuffer,
            step + 0.1f,
            _targetUnitMask,
            QueryTriggerInteraction.Ignore);

        for (int i = 0; i < enemyHits; i++)
        {
            Collider col = _rayBuffer[i].collider;
            if (col == null) continue;
            if (col.TryGetComponent(out ShrineMinionUnit _) || col.TryGetComponent(out ShrineBossUnit _))
            {
                _cachedTransform.position = pos + _slideDir * _rayBuffer[i].distance;
                Explode();
                return;
            }
        }

        // 2. Nếu đụng tường SolidWall -> dừng lại gọn gàng trên ô gạch
        int wallHits = Physics.RaycastNonAlloc(
            pos,
            _slideDir,
            _rayBuffer,
            step + _bombRadius,
            _solidWallMask,
            QueryTriggerInteraction.Ignore);

        if (wallHits > 0)
        {
            _isSliding = false;
            _cachedTransform.position = new Vector3(
                Mathf.Round(pos.x),
                pos.y,
                Mathf.Round(pos.z));
            return;
        }

        _cachedTransform.position = pos + _slideDir * step;
    }

    private void Explode()
    {
        if (_hasExploded) return;
        _hasExploded = true;
        _isSliding = false;

        Vector3 center = new Vector3(
            Mathf.Round(_cachedTransform.position.x),
            0.5f,
            Mathf.Round(_cachedTransform.position.z));

        // Quét ô tâm bom và lan tỏa 4 hướng chữ thập
        DamageEntitiesInCell(center);

        for (int d = 0; d < CardinalDirections.Length; d++)
        {
            Vector3 dir = CardinalDirections[d];
            for (int r = 1; r <= _blastRange; r++)
            {
                Vector3 cellPos = center + dir * (r * _gridCellSize);

                // Sóng nổ bị chặn lại nếu gặp tường đá SolidWall
                int wallCount = Physics.OverlapSphereNonAlloc(
                    cellPos,
                    0.35f,
                    _overlapBuffer,
                    _solidWallMask,
                    QueryTriggerInteraction.Ignore);

                if (wallCount > 0) break;

                DamageEntitiesInCell(cellPos);
            }
        }

        if (_audioManager != null) _audioManager.PlayExplosion();
        if (_followCamera != null) _followCamera.AddTrauma(0.45f);
        if (_pool != null) _pool.ReturnBomb(this);
    }

    private void DamageEntitiesInCell(Vector3 cellCenter)
    {
        int count = Physics.OverlapSphereNonAlloc(
            cellCenter,
            0.95f,
            _overlapBuffer,
            _targetUnitMask,
            QueryTriggerInteraction.Ignore);

        for (int i = 0; i < count; i++)
        {
            Collider col = _overlapBuffer[i];
            if (col == null) continue;

            if (col.TryGetComponent(out BombermanPlayerUnit player))
            {
                player.OnHitByExplosion();
                continue;
            }

            if (col.TryGetComponent(out ShrineMinionUnit minion))
            {
                minion.OnHitByExplosion(_ownerSide == BombOwnerSide.Player);
                continue;
            }

            if (col.TryGetComponent(out ShrineBossUnit boss) && _ownerSide == BombOwnerSide.Player)
            {
                boss.OnHitByPlayerBomb();
            }
        }
    }

    private void UpdateFusePulseVisual()
    {
        if (_bombRenderer == null) return;
        float progress = 1f - Mathf.Clamp01(_fuseRemaining / _fuseDuration);
        float speed = Mathf.Lerp(5f, 22f, progress);
        float blink = 0.5f + 0.5f * Mathf.Sin(Time.time * speed);
        ApplyFuseColor(Color.Lerp(_normalFuseColor, _warningPulseColor, blink * (0.35f + 0.65f * progress)));
    }

    private void ApplyFuseColor(Color color)
    {
        if (_bombRenderer == null) return;
        _propBlock.SetColor(BaseColorId, color);
        _bombRenderer.SetPropertyBlock(_propBlock);
    }
}`,
  },
  {
    id: "tpl-shrine-minion",
    fileName: "ShrineMinionUnit.cs",
    title: "5. Lính Đền Thờ 4 Cấp Độ (Cấp 1 -> Cấp 4 đuổi theo & đặt bom)",
    category: "shrine-bomber",
    categoryLabel: "Bomberman Đền Thờ",
    targetDevices: "Android / iOS · Zero-GC AI",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Đơn vị Lính hỗ trợ 4 cấp sức mạnh (Cấp 1 đến Cấp 4) phân biệt rõ màu sắc URP qua MaterialPropertyBlock, tốc độ và máu tăng theo cấp, tự đặt bom khi áp sát và báo về EndlessStageDirector khi bị dọn sạch.",
    highlights: [
      "Hỗ trợ đủ 4 cấp: Cấp 1 (nhẹ), Cấp 2 (cam, đặt bom), Cấp 3 (tím, 2 HP), Cấp 4 (đỏ rực, tinh anh)",
      "Đổi màu theo cấp và chớp sáng bằng MaterialPropertyBlock + _BaseColor (SRP Batcher)",
      "Dùng sqrMagnitude so sánh khoảng cách đuổi bắt không gọi Vector3.Distance",
    ],
    code: `using UnityEngine;

/// <summary>
/// Phân cấp Lính Đền Thờ từ Cấp 1 đến Cấp 4 xuất hiện dần theo từng đợt của Phù Thủy.
/// </summary>
public enum ShrineMinionTier
{
    Tier1 = 1,
    Tier2 = 2,
    Tier3 = 3,
    Tier4 = 4,
}

/// <summary>
/// Lính Đền Thờ 4 Cấp Độ:
/// - Cấp 1: Chạy chậm (1 HP), chưa đặt bom.
/// - Cấp 2: Chạy khá nhanh (1 HP), biết đặt bom tầm ngắn.
/// - Cấp 3: Bền bỉ (2 HP), chạy nhanh và đặt bom tầm vừa.
/// - Cấp 4: Tinh anh rực đỏ (2 HP), tốc độ cao và đặt bom tầm 3.
/// </summary>
[DisallowMultipleComponent]
[RequireComponent(typeof(CharacterController))]
public sealed class ShrineMinionUnit : MonoBehaviour
{
    private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");

    [Header("Tham chiếu hệ thống")]
    [SerializeField] private Transform _visualRoot;
    [SerializeField] private Renderer _minionRenderer;
    [SerializeField] private SharedBombPool _bombPool;

    [Header("Màu phân biệt 4 Cấp Độ (URP)")]
    [SerializeField] private Color _tier1Color = new Color(0.65f, 0.95f, 0.65f, 1f);
    [SerializeField] private Color _tier2Color = new Color(1.00f, 0.72f, 0.25f, 1f);
    [SerializeField] private Color _tier3Color = new Color(0.75f, 0.45f, 1.00f, 1f);
    [SerializeField] private Color _tier4Color = new Color(1.00f, 0.22f, 0.22f, 1f);
    [SerializeField] private Color _hitFlashColor = Color.white;

    [Header("Thông số cơ bản")]
    [SerializeField] private float _bombTriggerDistance = 2.0f;
    [SerializeField] private float _bombGridCellSize = 2f;

    private CharacterController _controller;
    private Transform _cachedTransform;
    private MaterialPropertyBlock _propBlock;
    private BombermanPlayerUnit _playerTarget;
    private EndlessStageDirector _stageDirector;

    private ShrineMinionTier _tier = ShrineMinionTier.Tier1;
    private float _moveSpeed = 2.8f;
    private int _currentHp = 1;
    private bool _canDropBomb;
    private int _bombRange = 2;
    private float _bombCooldown = 3.8f;

    private float _cooldownTimer;
    private float _hitInvulnTimer;
    private float _waddleTimer;
    private bool _isAlive;

    public bool IsAlive => _isAlive;
    public ShrineMinionTier Tier => _tier;

    private void Awake()
    {
        // Lưu cache thành phần ngay lúc khởi tạo để Update đạt chuẩn 0 GC Alloc
        _controller = GetComponent<CharacterController>();
        _cachedTransform = transform;
        _propBlock = new MaterialPropertyBlock();
    }

    /// <summary>
    /// Kích hoạt Lính với cấp độ 1..4 theo đợt triệu hồi hiện tại của Phù Thủy.
    /// </summary>
    public void ActivateMinion(
        Vector3 spawnPos,
        ShrineMinionTier tier,
        float stageSpeedBonus,
        BombermanPlayerUnit playerTarget,
        SharedBombPool bombPool,
        EndlessStageDirector director)
    {
        _controller.enabled = false;
        _cachedTransform.position = spawnPos;
        _controller.enabled = true;

        _tier = tier;
        _playerTarget = playerTarget;
        if (bombPool != null) _bombPool = bombPool;
        _stageDirector = director;

        ConfigureStatsByTier(tier, stageSpeedBonus);
        _cooldownTimer = Random.Range(1.4f, _bombCooldown);
        _hitInvulnTimer = 0f;
        _isAlive = true;
        gameObject.SetActive(true);
        ApplyTierTint(GetTierColor(_tier));
    }

    public void DeactivateMinion()
    {
        _isAlive = false;
        gameObject.SetActive(false);
    }

    private void Update()
    {
        if (!_isAlive || _playerTarget == null || !_playerTarget.IsAlive) return;

        float dt = Time.deltaTime;
        if (_cooldownTimer > 0f) _cooldownTimer -= dt;

        if (_hitInvulnTimer > 0f)
        {
            _hitInvulnTimer -= dt;
            if (_hitInvulnTimer <= 0f)
            {
                ApplyTierTint(GetTierColor(_tier));
            }
        }

        Vector3 toPlayer = _playerTarget.transform.position - _cachedTransform.position;
        toPlayer.y = 0f;

        Vector3 moveDir = toPlayer.sqrMagnitude > 0.04f
            ? toPlayer.normalized
            : Vector3.zero;

        if (moveDir.sqrMagnitude > 0.01f)
        {
            _cachedTransform.rotation = Quaternion.LookRotation(moveDir, Vector3.up);
            Vector3 motion = moveDir * (_moveSpeed * dt);
            motion.y = -4f * dt;
            _controller.Move(motion);

            // Tạo dáng chạy lắc lư nhẹ chỉ trên VisualRoot
            _waddleTimer += dt * 11f;
            if (_visualRoot != null)
            {
                _visualRoot.localRotation = Quaternion.Euler(0f, 0f, Mathf.Sin(_waddleTimer) * 9f);
            }
        }

        // Kiểm tra khoảng cách bằng sqrMagnitude (không dùng Vector3.Distance)
        float triggerSqr = _bombTriggerDistance * _bombTriggerDistance;
        if (_canDropBomb && _cooldownTimer <= 0f && toPlayer.sqrMagnitude <= triggerSqr && _bombPool != null)
        {
            float cell = Mathf.Max(0.5f, _bombGridCellSize);
            Vector3 snapPos = new Vector3(
                Mathf.Round(_cachedTransform.position.x / cell) * cell,
                0.5f,
                Mathf.Round(_cachedTransform.position.z / cell) * cell);

            _bombPool.SpawnBomb(snapPos, BombOwnerSide.Enemy, _bombRange);
            _cooldownTimer = _bombCooldown;
        }
    }

    /// <summary>
    /// Nhận sát thương từ sóng nổ bom. Lính Cấp 3-4 có 2 máu sẽ chớp trắng rồi tiếp tục đuổi.
    /// </summary>
    public void OnHitByExplosion(bool killedByPlayer)
    {
        if (!_isAlive || _hitInvulnTimer > 0f) return;

        _currentHp = Mathf.Max(0, _currentHp - 1);
        if (_currentHp > 0)
        {
            _hitInvulnTimer = 0.65f;
            ApplyTierTint(_hitFlashColor);
            return;
        }

        _isAlive = false;
        gameObject.SetActive(false);

        if (_stageDirector != null)
        {
            _stageDirector.NotifyMinionDefeated(this, killedByPlayer);
        }
    }

    private void ConfigureStatsByTier(ShrineMinionTier tier, float stageSpeedBonus)
    {
        switch (tier)
        {
            case ShrineMinionTier.Tier1:
                _moveSpeed = 2.7f + stageSpeedBonus;
                _currentHp = 1;
                _canDropBomb = false;
                _bombRange = 1;
                _bombCooldown = 4.5f;
                break;
            case ShrineMinionTier.Tier2:
                _moveSpeed = 3.3f + stageSpeedBonus;
                _currentHp = 1;
                _canDropBomb = true;
                _bombRange = 1;
                _bombCooldown = 4.0f;
                break;
            case ShrineMinionTier.Tier3:
                _moveSpeed = 3.8f + stageSpeedBonus;
                _currentHp = 2;
                _canDropBomb = true;
                _bombRange = 2;
                _bombCooldown = 3.3f;
                break;
            default:
                _moveSpeed = 4.3f + stageSpeedBonus;
                _currentHp = 2;
                _canDropBomb = true;
                _bombRange = 3;
                _bombCooldown = 2.6f;
                break;
        }
    }

    private Color GetTierColor(ShrineMinionTier tier)
    {
        switch (tier)
        {
            case ShrineMinionTier.Tier1: return _tier1Color;
            case ShrineMinionTier.Tier2: return _tier2Color;
            case ShrineMinionTier.Tier3: return _tier3Color;
            default: return _tier4Color;
        }
    }

    private void ApplyTierTint(Color color)
    {
        if (_minionRenderer == null) return;
        _propBlock.SetColor(BaseColorId, color);
        _minionRenderer.SetPropertyBlock(_propBlock);
    }
}`,
  },
  {
    id: "tpl-shrine-boss",
    fileName: "ShrineBossUnit.cs",
    title: "6. Boss Đền Thờ cuối màn (Xuất hiện sau Đợt 4, hạ Boss rung Camera qua màn)",
    category: "shrine-bomber",
    categoryLabel: "Bomberman Đền Thờ",
    targetDevices: "Android / iOS · URP SRP Batcher",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Boss Đền Thờ chỉ xuất hiện sau khi Cáo Thần vượt qua đủ 4 đợt Lính của Phù Thủy. Boss di chuyển mượt, thả bom chữ thập tầm lớn và báo ngay cho EndlessStageDirector kích hoạt rung Camera qua màn khi bị hạ gục.",
    highlights: [
      "Chỉ kích hoạt khi hoàn thành đủ 4 đợt Lính Cấp 1 -> Cấp 4",
      "Chớp sáng URP bằng MaterialPropertyBlock khi trúng bom của Cáo Thần",
      "Khi hạ gục thành công sẽ rung Camera mạnh và mở màn chơi kế tiếp",
    ],
    code: `using UnityEngine;

/// <summary>
/// Boss Đền Thờ xuất hiện sau khi người chơi dọn sạch cả 4 đợt Lính (Cấp 1 -> Cấp 4):
/// - Truy đuổi Cáo Thần và thả bom chữ thập tầm 3 ô.
/// - Khi HP về 0 sẽ báo EndlessStageDirector rung Camera mạnh và chuyển sang màn kế tiếp.
/// </summary>
[DisallowMultipleComponent]
[RequireComponent(typeof(CharacterController))]
public sealed class ShrineBossUnit : MonoBehaviour
{
    private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");

    [Header("Tham chiếu thành phần")]
    [SerializeField] private Renderer _bossRenderer;
    [SerializeField] private Transform _visualRoot;
    [SerializeField] private SharedBombPool _bombPool;

    [Header("Màu phản hồi URP")]
    [SerializeField] private Color _normalTint = Color.white;
    [SerializeField] private Color _hitFlashTint = new Color(1f, 0.30f, 0.22f, 1f);

    [Header("Thông số Boss")]
    [SerializeField] private float _baseSpeed = 3.1f;
    [SerializeField] private float _bombCooldown = 2.6f;
    [SerializeField] private float _bombTriggerDistance = 2.8f;
    [SerializeField] private float _bombGridCellSize = 2f;

    private CharacterController _controller;
    private Transform _cachedTransform;
    private MaterialPropertyBlock _propBlock;

    private BombermanPlayerUnit _playerTarget;
    private EndlessStageDirector _stageDirector;
    private ShrineAudioManager _audioManager;

    private int _currentHp;
    private float _moveSpeed;
    private float _cooldownTimer;
    private float _hitFlashTimer;
    private float _hitInvulnTimer;
    private float _waddleTimer;
    private bool _isActive;

    public int CurrentHp => _currentHp;
    public bool IsActive => _isActive;

    private void Awake()
    {
        // Lưu cache Controller & Transform trong Awake để vòng lặp Update không tạo GC
        _controller = GetComponent<CharacterController>();
        _cachedTransform = transform;
        _propBlock = new MaterialPropertyBlock();
    }

    /// <summary>
    /// Xuất hiện Boss sau khi Cáo Thần vượt qua Đợt 4 Lính trong thời gian quy định (20-120 giây tùy độ khó).
    /// </summary>
    public void ActivateBossWave(
        Vector3 bossSpawnPos,
        int stageNumber,
        BombermanPlayerUnit playerTarget,
        SharedBombPool bombPool,
        EndlessStageDirector director,
        ShrineAudioManager audioManager)
    {
        _controller.enabled = false;
        _cachedTransform.position = bossSpawnPos;
        _controller.enabled = true;

        _playerTarget = playerTarget;
        if (bombPool != null) _bombPool = bombPool;
        _stageDirector = director;
        _audioManager = audioManager;

        _currentHp = 3 + (stageNumber - 1);
        _moveSpeed = _baseSpeed + Mathf.Min(1.5f, (stageNumber - 1) * 0.2f);
        _isActive = true;
        _hitFlashTimer = 0f;
        _hitInvulnTimer = 0f;
        _cooldownTimer = 1.4f;
        gameObject.SetActive(true);
        ApplyTint(_normalTint);
    }

    public void DeactivateBoss()
    {
        _isActive = false;
        gameObject.SetActive(false);
    }

    private void Update()
    {
        if (!_isActive) return;

        float dt = Time.deltaTime;
        if (_hitInvulnTimer > 0f) _hitInvulnTimer -= dt;

        if (_hitFlashTimer > 0f)
        {
            _hitFlashTimer -= dt;
            if (_hitFlashTimer <= 0f)
            {
                ApplyTint(_normalTint);
            }
        }

        if (_playerTarget == null || !_playerTarget.IsAlive) return;
        if (_cooldownTimer > 0f) _cooldownTimer -= dt;

        Vector3 toPlayer = _playerTarget.transform.position - _cachedTransform.position;
        toPlayer.y = 0f;

        Vector3 moveDir = toPlayer.sqrMagnitude > 0.04f
            ? toPlayer.normalized
            : Vector3.zero;

        if (moveDir.sqrMagnitude > 0.01f)
        {
            _cachedTransform.rotation = Quaternion.LookRotation(moveDir, Vector3.up);
            Vector3 motion = moveDir * (_moveSpeed * dt);
            motion.y = -4f * dt;
            _controller.Move(motion);

            _waddleTimer += dt * 8f;
            if (_visualRoot != null)
            {
                _visualRoot.localRotation = Quaternion.Euler(0f, 0f, Mathf.Sin(_waddleTimer) * 6f);
            }
        }

        float triggerSqr = _bombTriggerDistance * _bombTriggerDistance;
        if (_cooldownTimer <= 0f && toPlayer.sqrMagnitude <= triggerSqr && _bombPool != null)
        {
            float cell = Mathf.Max(0.5f, _bombGridCellSize);
            Vector3 snapPos = new Vector3(
                Mathf.Round(_cachedTransform.position.x / cell) * cell,
                0.5f,
                Mathf.Round(_cachedTransform.position.z / cell) * cell);

            _bombPool.SpawnBomb(snapPos, BombOwnerSide.Enemy, 3);
            _cooldownTimer = _bombCooldown;
        }
    }

    /// <summary>
    /// Nhận sát thương từ bom của Cáo Thần.
    /// </summary>
    public void OnHitByPlayerBomb()
    {
        if (!_isActive || _hitInvulnTimer > 0f) return;

        _currentHp = Mathf.Max(0, _currentHp - 1);
        _hitFlashTimer = 0.25f;
        _hitInvulnTimer = 0.55f;
        ApplyTint(_hitFlashTint);
        if (_audioManager != null) _audioManager.PlayBossHit();

        if (_currentHp <= 0)
        {
            _isActive = false;
            gameObject.SetActive(false);
            if (_stageDirector != null) _stageDirector.NotifyBossDefeated();
        }
    }

    private void ApplyTint(Color color)
    {
        if (_bossRenderer == null) return;
        _propBlock.SetColor(BaseColorId, color);
        _bossRenderer.SetPropertyBlock(_propBlock);
    }
}`,
  },
  {
    id: "tpl-shrine-stage-director",
    fileName: "EndlessStageDirector.cs",
    title: "7. Điều phối Phù Thủy 4 Góc Đền (Random 20-120s theo độ khó), Lính Cấp 1->4, Boss & Luật QC",
    category: "shrine-bomber",
    categoryLabel: "Bomberman Đền Thờ",
    targetDevices: "Android / iOS · Loop Gameplay",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Điều phối Phù Thủy ẩn hiện nhấp nháy đỏ di chuyển từ từ đến góc đền gần nhất trong thời gian random 20-120 giây tùy độ khó, mở khóa lần lượt Lính Cấp 1 -> Cấp 1+2 -> Cấp 1+2+3 -> Cấp 1+2+3+4 -> Boss -> Rung Camera qua màn. Chỉ cần 1 lần hết giờ chưa diệt hết lính sẽ phải xem video QC hoặc chơi lại từ đầu.",
    highlights: [
      "Phù Thủy ẩn hiện nhấp nháy đỏ bằng MaterialPropertyBlock, đi từ góc hiện tại tới góc gần nhất",
      "Chuỗi 4 đợt tăng dần (Cấp 1 -> Cấp 1..4) -> Boss; hạ Boss rung Camera mạnh rồi qua màn",
      "Thời gian mỗi đợt random 20-120s tùy độ khó; hết giờ còn sót lính -> Hiện Xem Video QC hoặc Chơi lại từ đầu",
    ],
    code: `using UnityEngine;
using UnityEngine.Events;

/// <summary>
/// Nhạc trưởng điều phối toàn bộ vòng chơi Bomberman Đền Thờ:
/// - Phù Thủy ẩn hiện nhấp nháy đỏ di chuyển từ từ từ góc đền hiện tại sang góc gần nhất (20-120 giây random tùy độ khó).
/// - Đợt 1: Lính Cấp 1 | Đợt 2: Cấp 1+2 | Đợt 3: Cấp 1+2+3 | Đợt 4: Cấp 1+2+3+4 | Đợt 5: Boss.
/// - Qua được Boss -> Rung Camera mạnh và chuyển qua màn tiếp theo.
/// - Chỉ 1 lần hết giờ (20-120s) mà chưa tiêu diệt hết lính trên sân -> Phải Xem Video QC hoặc Chơi lại từ đầu.
/// </summary>
[DisallowMultipleComponent]
public sealed class EndlessStageDirector : MonoBehaviour
{
    private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");

    [Header("Tham chiếu thực thể & Quản lý")]
    [SerializeField] private BombermanPlayerUnit _player;
    [SerializeField] private ShrineBossUnit _boss;
    [SerializeField] private ShrineMinionUnit[] _minionPool;
    [SerializeField] private SharedBombPool _bombPool;
    [SerializeField] private ShrineAudioManager _audioManager;
    [SerializeField] private ShrineScoreHudManager _scoreHud;
    [SerializeField] private ShrineFollowCamera _followCamera;

    [Header("Phù Thủy Đền Thờ (Ẩn hiện nhấp nháy đỏ qua 4 góc)")]
    [SerializeField] private Transform _witchTransform;
    [SerializeField] private Renderer[] _witchRenderers;
    [SerializeField] private Transform[] _shrineCorners;
    [SerializeField] private float _arenaCornerRadius = 9f;
    [SerializeField] private float _witchBlinkSpeed = 12f;
    [SerializeField] private float _witchBlinkCycle = 2.2f;
    [SerializeField] private float _witchHideDuration = 0.55f;
    [SerializeField] private Color _witchNormalRed = new Color(0.95f, 0.12f, 0.12f, 1f);
    [SerializeField] private Color _witchBrightRed = new Color(1.00f, 0.45f, 0.25f, 1f);

    [Header("Thời gian mỗi đợt (Random 20-120s tùy độ khó)")]
    [SerializeField] private float _minWaveTimeSeconds = 20f;
    [SerializeField] private float _maxWaveTimeSeconds = 120f;

    [Header("Vị trí xuất phát & Rung Camera qua màn")]
    [SerializeField] private Vector3 _playerSpawnPos = new Vector3(0f, 0.05f, -7f);
    [SerializeField] private Vector3 _bossSpawnPos = new Vector3(0f, 0.05f, 6f);
    [SerializeField] private Vector3[] _minionSpawnPoints =
    {
        new Vector3(-6f, 0.05f, 5f),
        new Vector3(6f, 0.05f, 5f),
        new Vector3(-6f, 0.05f, 0f),
        new Vector3(6f, 0.05f, 0f),
        new Vector3(-3f, 0.05f, 6f),
        new Vector3(3f, 0.05f, 6f),
    };
    [SerializeField] private float _stageClearShakeTrauma = 0.90f;

    [Header("Combo & Fever")]
    [SerializeField] private float _comboWindowSeconds = 4.0f;
    [SerializeField] private int _comboForFever = 3;
    [SerializeField] private float _feverDurationSeconds = 5.0f;

    [Header("Sự kiện UI Thắng/Thua (Hiện bảng Xem QC hoặc Chơi lại)")]
    [SerializeField] private UnityEvent<bool> _onGameOverPanelChanged;

    private MaterialPropertyBlock _witchPropBlock;
    private readonly Vector3[] _fallbackCorners = new Vector3[4];
    private readonly bool[] _visitedCorners = new bool[8];
    private readonly ShrineMinionTier[] _plannedTiers = new ShrineMinionTier[8];

    private int _currentStage = 1;
    private int _currentWave = 1; // 1..4 = Lính Cấp 1..4, 5 = Boss
    private int _aliveMinionsCount;
    private float _currentWaveDuration = 60f;
    private float _waveTimerRemaining;
    private bool _isPlayingWave;
    private bool _isStageTransition;
    private float _stageTransitionTimer;

    private int _currentCornerIndex;
    private int _targetCornerIndex;
    private Vector3 _witchFromPos;
    private Vector3 _witchTargetPos;
    private float _witchBlinkTimer;

    private int _comboCount;
    private float _comboTimer;
    private float _feverRemaining;
    private bool _usedAdReviveThisRun;

    private void Awake()
    {
        // Tự động tìm các hệ thống còn thiếu nếu người dùng chưa kéo đủ trong Inspector
        if (_player == null) _player = FindFirstObjectByType<BombermanPlayerUnit>();
        if (_boss == null) _boss = FindFirstObjectByType<ShrineBossUnit>();
        if (_bombPool == null) _bombPool = FindFirstObjectByType<SharedBombPool>();
        if (_audioManager == null) _audioManager = FindFirstObjectByType<ShrineAudioManager>();
        if (_scoreHud == null) _scoreHud = FindFirstObjectByType<ShrineScoreHudManager>();
        if (_followCamera == null) _followCamera = FindFirstObjectByType<ShrineFollowCamera>();
        if (_minionPool == null || _minionPool.Length == 0)
        {
            _minionPool = FindObjectsByType<ShrineMinionUnit>(FindObjectsSortMode.None);
        }

        _witchPropBlock = new MaterialPropertyBlock();
        float r = Mathf.Max(4f, _arenaCornerRadius);
        _fallbackCorners[0] = new Vector3(-r, 0.05f, -r);
        _fallbackCorners[1] = new Vector3(r, 0.05f, -r);
        _fallbackCorners[2] = new Vector3(r, 0.05f, r);
        _fallbackCorners[3] = new Vector3(-r, 0.05f, r);
    }

    private void Start()
    {
        // Bắt đầu từ Màn 1 - Đợt 1 ngay khi vào MainScene
        RestartFromStageOne();
    }

    private void Update()
    {
        float dt = Time.deltaTime;

        UpdateComboAndFever(dt);

        if (_isStageTransition)
        {
            _stageTransitionTimer -= dt;
            if (_stageTransitionTimer <= 0f)
            {
                _isStageTransition = false;
                _currentStage++;
                BeginCurrentStage();
            }
            return;
        }

        if (!_isPlayingWave) return;

        // Cập nhật Phù Thủy ẩn hiện nhấp nháy đỏ và đi từ từ giữa các góc đền
        UpdateWitchPatrolAndBlink(dt);

        // Đếm ngược thời gian random (20 - 120 giây tùy độ khó) của đợt hiện tại
        _waveTimerRemaining = Mathf.Max(0f, _waveTimerRemaining - dt);
        if (_scoreHud != null) _scoreHud.UpdateWaveTimer(_waveTimerRemaining);

        if (_waveTimerRemaining <= 0f)
        {
            // Hết giờ mà vẫn còn Lính hoặc Boss chưa tiêu diệt hết -> Thua ngay!
            TriggerRunFailed();
        }
    }

    /// <summary>
    /// Chơi lại từ đầu ở Màn 1 - Đợt 1 (xóa điểm tạm, giữ nguyên BestScore).
    /// </summary>
    public void RestartFromStageOne()
    {
        _currentStage = 1;
        _comboCount = 0;
        _comboTimer = 0f;
        _feverRemaining = 0f;
        _usedAdReviveThisRun = false;
        _isStageTransition = false;

        _onGameOverPanelChanged?.Invoke(false);
        if (_scoreHud != null)
        {
            _scoreHud.SetGameOverVisible(false);
            _scoreHud.ResetRunScore();
        }
        BeginCurrentStage();
    }

    /// <summary>
    /// Xem xong Video Quảng cáo thưởng: hồi sinh Cáo Thần và cấp lại thời gian mới cho Đợt đang dở.
    /// </summary>
    public void ReviveWithAdReward()
    {
        if (_usedAdReviveThisRun) return;
        _usedAdReviveThisRun = true;

        _onGameOverPanelChanged?.Invoke(false);
        if (_scoreHud != null) _scoreHud.SetGameOverVisible(false);
        if (_bombPool != null) _bombPool.ClearAllActiveBombs();
        if (_player != null) _player.ResetForStage(_playerSpawnPos, 2.5f);

        // Cấp lại thời gian mới (20-120s theo độ khó) để tiếp tục dọn nốt Lính/Boss của đợt hiện tại
        BeginWave(_currentWave);
    }

    /// <summary>
    /// Được gọi mỗi khi 1 Lính Đền Thờ bị bom tiêu diệt.
    /// </summary>
    public void NotifyMinionDefeated(ShrineMinionUnit minion, bool killedByPlayer)
    {
        _aliveMinionsCount = Mathf.Max(0, _aliveMinionsCount - 1);

        if (killedByPlayer)
        {
            int points = minion != null ? (int)minion.Tier : 1;
            if (_scoreHud != null) _scoreHud.AddScore(points);

            _comboCount++;
            _comboTimer = _comboWindowSeconds;
            if (_scoreHud != null) _scoreHud.UpdateCombo(_comboCount);
            if (_audioManager != null) _audioManager.PlayMinionDefeat(_comboCount);

            if (_comboCount >= _comboForFever)
            {
                _feverRemaining = _feverDurationSeconds;
                if (_player != null) _player.ActivateFever(_feverDurationSeconds);
                if (_audioManager != null) _audioManager.PlayFeverStart();
                if (_scoreHud != null) _scoreHud.UpdateFeverState(true, _feverRemaining);
            }
        }

        // Nếu đã dọn sạch hết Lính trước khi hết giờ -> Phù Thủy đi tiếp góc gần nhất và mở đợt mới!
        if (_isPlayingWave && _currentWave <= 4 && _aliveMinionsCount <= 0)
        {
            if (_audioManager != null) _audioManager.PlayStageClear();
            _currentCornerIndex = _targetCornerIndex;
            BeginWave(_currentWave + 1);
        }
    }

    /// <summary>
    /// Được Boss gọi khi HP Boss về 0 -> Rung Camera mạnh và chuyển qua màn mới!
    /// </summary>
    public void NotifyBossDefeated()
    {
        if (!_isPlayingWave) return;

        _isPlayingWave = false;
        SetWitchVisible(false);

        if (_scoreHud != null) _scoreHud.AddScore(5);
        if (_audioManager != null) _audioManager.PlayStageClear();
        if (_followCamera != null) _followCamera.AddTrauma(_stageClearShakeTrauma);

        _isStageTransition = true;
        _stageTransitionTimer = 1.6f;
    }

    /// <summary>
    /// Được Cáo Thần gọi khi bị trúng sóng nổ bom -> Hiện bảng Xem QC hoặc Chơi lại từ đầu.
    /// </summary>
    public void NotifyPlayerDefeated()
    {
        TriggerRunFailed();
    }

    private void BeginCurrentStage()
    {
        if (_bombPool != null) _bombPool.ClearAllActiveBombs();
        if (_player != null) _player.ResetForStage(_playerSpawnPos, 1.5f);
        if (_scoreHud != null) _scoreHud.UpdateStage(_currentStage);

        DeactivateAllEnemies();
        ResetVisitedCorners();
        _currentCornerIndex = 0;
        if (_witchTransform != null)
        {
            _witchTransform.position = GetCornerPosition(0);
        }

        BeginWave(1);
        if (_audioManager != null) _audioManager.EnsureBackgroundMusic();
    }

    private void BeginWave(int waveIndex)
    {
        _currentWave = Mathf.Clamp(waveIndex, 1, 5);
        _currentWaveDuration = RollWaveDurationByDifficulty(_currentStage, _currentWave);
        _waveTimerRemaining = _currentWaveDuration;
        _isPlayingWave = true;

        if (_bombPool != null) _bombPool.ClearAllActiveBombs();
        DeactivateAllEnemies();

        if (_scoreHud != null)
        {
            _scoreHud.UpdateWave(_currentWave);
            _scoreHud.UpdateWaveTimer(_waveTimerRemaining);
        }

        if (_currentWave <= 4)
        {
            // Phù Thủy chọn góc đền gần nhất tiếp theo để di chuyển từ từ trong thời gian random 20-120s
            _targetCornerIndex = PickNearestNextCorner(_currentCornerIndex);
            _visitedCorners[_targetCornerIndex] = true;
            _witchFromPos = _witchTransform != null ? _witchTransform.position : GetCornerPosition(_currentCornerIndex);
            _witchTargetPos = GetCornerPosition(_targetCornerIndex);
            SetWitchVisible(true);

            SpawnMinionWave(_currentWave);
        }
        else
        {
            // Đợt 5: Boss Đền Thờ xuất hiện!
            SetWitchVisible(false);
            if (_boss != null)
            {
                _boss.ActivateBossWave(_bossSpawnPos, _currentStage, _player, _bombPool, this, _audioManager);
            }
        }
    }

    private void SpawnMinionWave(int wave)
    {
        _aliveMinionsCount = 0;
        if (_minionPool == null || _minionPool.Length == 0) return;

        int plannedCount = BuildWaveLineup(wave);
        int spawnCount = Mathf.Min(plannedCount, _minionPool.Length);
        float speedBonus = Mathf.Min(1.4f, (_currentStage - 1) * 0.15f);

        for (int i = 0; i < _minionPool.Length; i++)
        {
            ShrineMinionUnit minion = _minionPool[i];
            if (minion == null) continue;

            if (i < spawnCount)
            {
                Vector3 spawnPos = (_minionSpawnPoints != null && _minionSpawnPoints.Length > 0)
                    ? _minionSpawnPoints[i % _minionSpawnPoints.Length]
                    : new Vector3((i - 2) * 2.5f, 0.05f, 5f);

                minion.ActivateMinion(spawnPos, _plannedTiers[i], speedBonus, _player, _bombPool, this);
                _aliveMinionsCount++;
            }
            else
            {
                minion.DeactivateMinion();
            }
        }
    }

    private int BuildWaveLineup(int wave)
    {
        // Đảm bảo ngay cả khi Pool chỉ có 4 con vẫn xuất hiện đủ các cấp 1..wave
        if (wave == 1)
        {
            _plannedTiers[0] = ShrineMinionTier.Tier1;
            _plannedTiers[1] = ShrineMinionTier.Tier1;
            _plannedTiers[2] = ShrineMinionTier.Tier1;
            return 3;
        }
        if (wave == 2)
        {
            _plannedTiers[0] = ShrineMinionTier.Tier1;
            _plannedTiers[1] = ShrineMinionTier.Tier2;
            _plannedTiers[2] = ShrineMinionTier.Tier1;
            _plannedTiers[3] = ShrineMinionTier.Tier2;
            return 4;
        }
        if (wave == 3)
        {
            _plannedTiers[0] = ShrineMinionTier.Tier1;
            _plannedTiers[1] = ShrineMinionTier.Tier2;
            _plannedTiers[2] = ShrineMinionTier.Tier3;
            _plannedTiers[3] = ShrineMinionTier.Tier2;
            _plannedTiers[4] = ShrineMinionTier.Tier3;
            return 5;
        }

        _plannedTiers[0] = ShrineMinionTier.Tier1;
        _plannedTiers[1] = ShrineMinionTier.Tier2;
        _plannedTiers[2] = ShrineMinionTier.Tier3;
        _plannedTiers[3] = ShrineMinionTier.Tier4;
        _plannedTiers[4] = ShrineMinionTier.Tier3;
        _plannedTiers[5] = ShrineMinionTier.Tier4;
        return 6;
    }

    private float RollWaveDurationByDifficulty(int stageNumber, int waveIndex)
    {
        // Giữ thời gian luôn nằm trong khoảng 20 - 120 giây theo luật game
        float hardMin = Mathf.Clamp(Mathf.Min(_minWaveTimeSeconds, _maxWaveTimeSeconds), 20f, 120f);
        float hardMax = Mathf.Clamp(Mathf.Max(_minWaveTimeSeconds, _maxWaveTimeSeconds), hardMin, 120f);

        // Độ khó tăng theo Màn (stageNumber) và Đợt (waveIndex): 0 = dễ nhất, 1 = khó nhất
        float difficulty = Mathf.Clamp01(((stageNumber - 1) * 0.14f) + ((waveIndex - 1) * 0.16f));

        // Dễ: random rộng ở nửa trên (tới 120s); Khó dần: thu hẹp dần về ngưỡng ngắn (20s - 50s)
        float rollMin = Mathf.Lerp(Mathf.Lerp(hardMin, hardMax, 0.45f), hardMin, difficulty);
        float rollMax = Mathf.Lerp(hardMax, Mathf.Lerp(hardMin, hardMax, 0.30f), difficulty);

        float low = Mathf.Min(rollMin, rollMax);
        float high = Mathf.Max(rollMin, rollMax);
        return Mathf.Clamp(Mathf.Round(Random.Range(low, high)), hardMin, hardMax);
    }

    private void UpdateWitchPatrolAndBlink(float dt)
    {
        if (_currentWave > 4) return;

        // Di chuyển Phù Thủy từ từ từ góc đền hiện tại sang góc gần nhất đúng bằng thời gian đợt đã random
        float duration = Mathf.Max(1f, _currentWaveDuration);
        float progress = Mathf.Clamp01(1f - (_waveTimerRemaining / duration));

        if (_witchTransform != null)
        {
            Vector3 nextPos = Vector3.Lerp(_witchFromPos, _witchTargetPos, progress);
            _witchTransform.position = nextPos;

            Vector3 dir = _witchTargetPos - _witchFromPos;
            dir.y = 0f;
            if (dir.sqrMagnitude > 0.01f)
            {
                _witchTransform.rotation = Quaternion.LookRotation(dir.normalized, Vector3.up);
            }
        }

        // Hiệu ứng ẩn hiện và nhấp nháy đỏ rực bằng MaterialPropertyBlock (Zero-GC)
        _witchBlinkTimer += dt;
        float cyclePos = Mathf.Repeat(_witchBlinkTimer, Mathf.Max(0.5f, _witchBlinkCycle));
        bool visibleNow = cyclePos >= _witchHideDuration;
        SetWitchVisible(visibleNow);

        if (visibleNow && _witchRenderers != null)
        {
            float pulse = 0.5f + 0.5f * Mathf.Sin(Time.time * _witchBlinkSpeed);
            Color glowRed = Color.Lerp(_witchNormalRed, _witchBrightRed, pulse);
            _witchPropBlock.SetColor(BaseColorId, glowRed);
            for (int i = 0; i < _witchRenderers.Length; i++)
            {
                Renderer r = _witchRenderers[i];
                if (r != null) r.SetPropertyBlock(_witchPropBlock);
            }
        }
    }

    private void TriggerRunFailed()
    {
        if (!_isPlayingWave || _isStageTransition) return;

        _isPlayingWave = false;
        _isStageTransition = false;
        SetWitchVisible(false);
        DeactivateAllEnemies();
        if (_bombPool != null) _bombPool.ClearAllActiveBombs();

        bool canShowAdRevive = !_usedAdReviveThisRun;
        _onGameOverPanelChanged?.Invoke(true);
        if (_scoreHud != null)
        {
            _scoreHud.SetCanReviveWithAd(canShowAdRevive);
            _scoreHud.SetGameOverVisible(true);
        }
    }

    private void UpdateComboAndFever(float dt)
    {
        if (_comboCount > 0)
        {
            _comboTimer -= dt;
            if (_comboTimer <= 0f)
            {
                _comboCount = 0;
                if (_scoreHud != null) _scoreHud.UpdateCombo(0);
            }
        }

        if (_feverRemaining > 0f)
        {
            _feverRemaining = Mathf.Max(0f, _feverRemaining - dt);
            if (_scoreHud != null) _scoreHud.UpdateFeverState(_feverRemaining > 0f, _feverRemaining);
        }
    }

    private void DeactivateAllEnemies()
    {
        if (_boss != null) _boss.DeactivateBoss();
        if (_minionPool != null)
        {
            for (int i = 0; i < _minionPool.Length; i++)
            {
                if (_minionPool[i] != null) _minionPool[i].DeactivateMinion();
            }
        }
    }

    private void SetWitchVisible(bool visible)
    {
        if (_witchRenderers == null) return;
        for (int i = 0; i < _witchRenderers.Length; i++)
        {
            if (_witchRenderers[i] != null) _witchRenderers[i].enabled = visible;
        }
    }

    private int GetCornerCount()
    {
        return (_shrineCorners != null && _shrineCorners.Length >= 2) ? _shrineCorners.Length : _fallbackCorners.Length;
    }

    private Vector3 GetCornerPosition(int index)
    {
        if (_shrineCorners != null && _shrineCorners.Length >= 2 && _shrineCorners[index] != null)
        {
            return _shrineCorners[index].position;
        }
        return _fallbackCorners[index % _fallbackCorners.Length];
    }

    private void ResetVisitedCorners()
    {
        for (int i = 0; i < _visitedCorners.Length; i++)
        {
            _visitedCorners[i] = i == 0;
        }
    }

    private int PickNearestNextCorner(int fromIndex)
    {
        int count = GetCornerCount();
        Vector3 origin = GetCornerPosition(fromIndex);
        int bestIndex = (fromIndex + 1) % count;
        float bestSqr = float.MaxValue;

        // Tìm góc đền gần nhất bằng sqrMagnitude (không dùng Vector3.Distance)
        for (int i = 0; i < count; i++)
        {
            if (i == fromIndex || (i < _visitedCorners.Length && _visitedCorners[i])) continue;
            float sqr = (GetCornerPosition(i) - origin).sqrMagnitude;
            if (sqr < bestSqr)
            {
                bestSqr = sqr;
                bestIndex = i;
            }
        }

        if (bestSqr < float.MaxValue) return bestIndex;

        ResetVisitedCorners();
        for (int i = 0; i < count; i++)
        {
            if (i == fromIndex) continue;
            float sqr = (GetCornerPosition(i) - origin).sqrMagnitude;
            if (sqr < bestSqr)
            {
                bestSqr = sqr;
                bestIndex = i;
            }
        }
        return bestIndex;
    }
}`,
  },
  {
    id: "tpl-shrine-audio",
    fileName: "ShrineAudioManager.cs",
    title: "8. Hệ thống Âm thanh Đền Thờ (BGM + SFX Pool chống rè)",
    category: "shrine-bomber",
    categoryLabel: "Bomberman Đền Thờ",
    targetDevices: "Android / iOS · Zero-GC Audio Pool",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Quản lý nhạc nền Đền Thờ và hồ chứa AudioSource phát hiệu ứng (đặt bom, đá bom, nổ, ăn Combo cao độ tăng dần, trúng đòn, thắng màn) không gọi PlayClipAtPoint gây rác bộ nhớ và hỗ trợ tắt/mở tiếng lưu vào PlayerPrefs.",
    highlights: [
      "Tạo sẵn mảng AudioSource cố định trong Awake, không dùng PlayClipAtPoint gây GC",
      "Chống phát đè quá dày trong cùng tích tắc gây rè loa điện thoại",
      "Tăng dần cao độ (Pitch) mỗi khi đạt Combo hạ Lính tạo cảm giác hưng phấn",
    ],
    code: `using UnityEngine;

/// <summary>
/// Trình quản lý âm thanh chuẩn Di động cho game Bomberman Đền Thờ:
/// - Nhạc nền BGM tươi sáng lặp lại êm ái.
/// - Hồ chứa AudioSource phát hiệu ứng (Zero-GC), tuyệt đối không tạo GameObject tạm lúc nổ bom.
/// - Chống rè loa khi nhiều bom nổ cùng lúc và hỗ trợ nút Tắt/Bật âm lưu PlayerPrefs.
/// </summary>
[DisallowMultipleComponent]
public sealed class ShrineAudioManager : MonoBehaviour
{
    private const string MutePrefKey = "ShrineBomber_Muted";

    [Header("Nhạc nền (BGM)")]
    [SerializeField] private AudioClip _bgmShrineLoop;
    [Range(0f, 1f)] [SerializeField] private float _bgmVolume = 0.45f;

    [Header("Âm thanh hiệu ứng (SFX)")]
    [SerializeField] private AudioClip _sfxBombPlace;
    [SerializeField] private AudioClip _sfxBombKick;
    [SerializeField] private AudioClip _sfxExplosion;
    [SerializeField] private AudioClip _sfxMinionDefeat;
    [SerializeField] private AudioClip _sfxBossHit;
    [SerializeField] private AudioClip _sfxFeverStart;
    [SerializeField] private AudioClip _sfxPlayerHit;
    [SerializeField] private AudioClip _sfxStageClear;

    [Header("Cấu hình Pool chống rè")]
    [SerializeField] private int _sfxPoolSize = 10;
    [SerializeField] private float _minReplayGap = 0.045f;

    private AudioSource _bgmSource;
    private AudioSource[] _sfxPool;
    private int _nextSfxIndex;
    private float _lastExplosionTime = -10f;
    private bool _isMuted;

    public bool IsMuted => _isMuted;

    private void Awake()
    {
        // Đọc trạng thái Tắt/Mở âm thanh đã lưu trên thiết bị người chơi
        _isMuted = PlayerPrefs.GetInt(MutePrefKey, 0) == 1;

        _bgmSource = gameObject.AddComponent<AudioSource>();
        _bgmSource.loop = true;
        _bgmSource.playOnAwake = false;
        _bgmSource.volume = _isMuted ? 0f : _bgmVolume;

        // Khởi tạo cố định Pool các kênh phát SFX
        _sfxPool = new AudioSource[_sfxPoolSize];
        for (int i = 0; i < _sfxPoolSize; i++)
        {
            AudioSource src = gameObject.AddComponent<AudioSource>();
            src.playOnAwake = false;
            src.spatialBlend = 0f;
            _sfxPool[i] = src;
        }
    }

    public void EnsureBackgroundMusic()
    {
        if (_bgmShrineLoop == null || _bgmSource.isPlaying) return;
        _bgmSource.clip = _bgmShrineLoop;
        _bgmSource.volume = _isMuted ? 0f : _bgmVolume;
        _bgmSource.Play();
    }

    public void ToggleMute()
    {
        _isMuted = !_isMuted;
        PlayerPrefs.SetInt(MutePrefKey, _isMuted ? 1 : 0);
        PlayerPrefs.Save();
        if (_bgmSource != null) _bgmSource.volume = _isMuted ? 0f : _bgmVolume;
    }

    public void PlayBombPlace() => PlayOneShotPooled(_sfxBombPlace, 0.75f, 1.0f);
    public void PlayBombKick() => PlayOneShotPooled(_sfxBombKick, 0.85f, 1.08f);
    public void PlayBossHit() => PlayOneShotPooled(_sfxBossHit, 0.90f, 0.95f);
    public void PlayFeverStart() => PlayOneShotPooled(_sfxFeverStart, 0.95f, 1.05f);
    public void PlayPlayerHit() => PlayOneShotPooled(_sfxPlayerHit, 0.95f, 1.0f);
    public void PlayStageClear() => PlayOneShotPooled(_sfxStageClear, 0.95f, 1.0f);

    public void PlayMinionDefeat(int comboCount)
    {
        float pitch = Mathf.Min(1.45f, 1.0f + (comboCount - 1) * 0.06f);
        PlayOneShotPooled(_sfxMinionDefeat, 0.85f, pitch);
    }

    public void PlayExplosion()
    {
        // Chống cộng hưởng rè loa nếu 2-3 quả bom cùng kích nổ một tích tắc
        if (Time.unscaledTime - _lastExplosionTime < _minReplayGap) return;
        _lastExplosionTime = Time.unscaledTime;
        PlayOneShotPooled(_sfxExplosion, 0.90f, Random.Range(0.95f, 1.06f));
    }

    private void PlayOneShotPooled(AudioClip clip, float volume, float pitch)
    {
        if (_isMuted || clip == null || _sfxPool == null || _sfxPool.Length == 0) return;

        AudioSource src = _sfxPool[_nextSfxIndex];
        _nextSfxIndex = (_nextSfxIndex + 1) % _sfxPool.Length;
        src.pitch = pitch;
        src.volume = volume;
        src.PlayOneShot(clip);
    }
}`,
  },
  {
    id: "tpl-shrine-score-hud",
    fileName: "ShrineScoreHudManager.cs",
    title: "9. Quản lý Điểm số, Kỷ lục (BestScore) & HUD Combo/Fever",
    category: "shrine-bomber",
    categoryLabel: "Bomberman Đền Thờ",
    targetDevices: "Android / iOS · Event-Driven UI",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Lưu trữ Điểm hiện tại, Điểm kỷ lục (BestScore vào PlayerPrefs), Màn chơi, Combo và bộ đếm Fever 5 giây. Chỉ cập nhật chữ UI khi giá trị thực sự thay đổi (Dirty-Check), tuyệt đối không nối chuỗi trong Update().",
    highlights: [
      "Tự động lưu kỷ lục cao nhất xuống máy bằng PlayerPrefs khi vượt mốc",
      "Chỉ cập nhật giao diện UI khi có sự kiện đổi điểm (Zero-GC UI Update)",
      "Dùng UnityEvent<string> giúp gắn được cả Text thường lẫn TextMeshPro mà không lỗi thiếu thư viện",
    ],
    code: `using UnityEngine;
using UnityEngine.Events;
using UnityEngine.UI;

/// <summary>
/// Quản lý Điểm số (+1 mỗi Lính), Điểm cao nhất (BestScore lưu bằng PlayerPrefs),
/// số Màn hiện tại, chuỗi Combo, đồng hồ Đợt (20-120s) và tự tạo HUD + bảng QC nếu chưa kéo UI tay.
/// </summary>
[DisallowMultipleComponent]
public sealed class ShrineScoreHudManager : MonoBehaviour
{
    private const string BestScorePrefKey = "ShrineBomber_BestScore";

    [Header("Tự động tạo HUD trên Canvas nếu chưa nối UnityEvent")]
    [SerializeField] private bool _autoBuildHudIfUnwired = true;

    [Header("Sự kiện cập nhật chữ HUD (Nối vào Text/TMP qua Inspector)")]
    [SerializeField] private UnityEvent<string> _onScoreTextChanged;
    [SerializeField] private UnityEvent<string> _onBestScoreTextChanged;
    [SerializeField] private UnityEvent<string> _onStageTextChanged;
    [SerializeField] private UnityEvent<string> _onWaveTextChanged;
    [SerializeField] private UnityEvent<string> _onWaveTimerTextChanged;
    [SerializeField] private UnityEvent<string> _onComboTextChanged;
    [SerializeField] private UnityEvent<bool> _onFeverActiveChanged;
    [SerializeField] private UnityEvent<bool> _onCanAdReviveChanged;

    private EndlessStageDirector _stageDirector;
    private int _currentScore;
    private int _bestScore;
    private int _currentStageNum = 1;
    private string _currentWaveLabel = "Đợt 1/4";
    private int _lastDisplayedSecond = -1;
    private int _lastDisplayedFeverTenths = -1;
    private bool _lastFeverActive;

    private Text _autoStageWaveText;
    private Text _autoTimerText;
    private Text _autoScoreText;
    private Text _autoStatusText;
    private GameObject _autoGameOverPanel;
    private Button _autoAdReviveButton;

    public int CurrentScore => _currentScore;
    public int BestScore => _bestScore;

    private void Awake()
    {
        // Đọc điểm kỷ lục đã lưu sẵn trên điện thoại ngay lúc khởi động
        _bestScore = PlayerPrefs.GetInt(BestScorePrefKey, 0);
        _stageDirector = FindFirstObjectByType<EndlessStageDirector>();

        bool hasCustomHud =
            (_onScoreTextChanged != null && _onScoreTextChanged.GetPersistentEventCount() > 0) ||
            (_onWaveTimerTextChanged != null && _onWaveTimerTextChanged.GetPersistentEventCount() > 0);

        if (_autoBuildHudIfUnwired && !hasCustomHud)
        {
            BuildFallbackHud();
        }
    }

    private void Start()
    {
        PushScoreToHud();
        _onBestScoreTextChanged?.Invoke(_bestScore.ToString());
        _onComboTextChanged?.Invoke(string.Empty);
        _onFeverActiveChanged?.Invoke(false);
    }

    /// <summary>
    /// Xóa điểm tạm khi người chơi bắt đầu lượt mới từ Màn 1.
    /// </summary>
    public void ResetRunScore()
    {
        _currentScore = 0;
        _lastDisplayedSecond = -1;
        PushScoreToHud();
        UpdateCombo(0);
        UpdateFeverState(false, 0f);
    }

    /// <summary>
    /// Cộng điểm và tự động lưu kỷ lục mới nếu vượt BestScore.
    /// </summary>
    public void AddScore(int points)
    {
        if (points <= 0) return;
        _currentScore += points;
        PushScoreToHud();

        if (_currentScore > _bestScore)
        {
            _bestScore = _currentScore;
            PlayerPrefs.SetInt(BestScorePrefKey, _bestScore);
            PlayerPrefs.Save();
            _onBestScoreTextChanged?.Invoke(_bestScore.ToString());
            PushScoreToHud();
        }
    }

    public void UpdateStage(int stageNumber)
    {
        _currentStageNum = stageNumber;
        _onStageTextChanged?.Invoke(string.Concat("Màn ", stageNumber.ToString()));
        RefreshAutoStageWaveLabel();
    }

    public void UpdateWave(int waveIndex)
    {
        string label = waveIndex <= 4
            ? string.Concat("Đợt ", waveIndex.ToString(), "/4")
            : "ĐẤU BOSS!";
        _currentWaveLabel = label;
        _onWaveTextChanged?.Invoke(label);
        RefreshAutoStageWaveLabel();
    }

    public void UpdateWaveTimer(float secondsRemaining)
    {
        // Dirty-check từng giây nguyên để không phát sinh rác chuỗi mỗi khung hình
        int wholeSeconds = Mathf.Clamp(Mathf.CeilToInt(secondsRemaining), 0, 999);
        if (wholeSeconds == _lastDisplayedSecond) return;
        _lastDisplayedSecond = wholeSeconds;
        string timerText = string.Concat(wholeSeconds.ToString(), "s");
        _onWaveTimerTextChanged?.Invoke(timerText);
        if (_autoTimerText != null) _autoTimerText.text = timerText;
    }

    public void UpdateCombo(int comboCount)
    {
        if (comboCount <= 1)
        {
            _onComboTextChanged?.Invoke(string.Empty);
            if (_autoStatusText != null && !_lastFeverActive) _autoStatusText.text = string.Empty;
            return;
        }
        string comboStr = string.Concat("Combo x", comboCount.ToString());
        _onComboTextChanged?.Invoke(comboStr);
        if (_autoStatusText != null && !_lastFeverActive) _autoStatusText.text = comboStr;
    }

    public void UpdateFeverState(bool isActive, float remainingSeconds)
    {
        // Chỉ phát sự kiện UI khi trạng thái hoặc phần mười giây thực sự đổi
        int tenths = Mathf.CeilToInt(remainingSeconds * 10f);
        if (isActive == _lastFeverActive && tenths == _lastDisplayedFeverTenths)
        {
            return;
        }

        _lastFeverActive = isActive;
        _lastDisplayedFeverTenths = tenths;
        _onFeverActiveChanged?.Invoke(isActive);
        if (_autoStatusText != null)
        {
            _autoStatusText.text = isActive ? "FEVER RỰC SÁNG!" : string.Empty;
        }
    }

    public void SetCanReviveWithAd(bool canRevive)
    {
        _onCanAdReviveChanged?.Invoke(canRevive);
        if (_autoAdReviveButton != null)
        {
            _autoAdReviveButton.gameObject.SetActive(canRevive);
        }
    }

    public void SetGameOverVisible(bool visible)
    {
        if (_autoGameOverPanel != null)
        {
            _autoGameOverPanel.SetActive(visible);
        }
    }

    private void PushScoreToHud()
    {
        _onScoreTextChanged?.Invoke(_currentScore.ToString());
        if (_autoScoreText != null)
        {
            _autoScoreText.text = string.Concat("Điểm: ", _currentScore.ToString(), "\\nKỷ lục: ", _bestScore.ToString());
        }
    }

    private void RefreshAutoStageWaveLabel()
    {
        if (_autoStageWaveText != null)
        {
            _autoStageWaveText.text = string.Concat("Màn ", _currentStageNum.ToString(), "\\n", _currentWaveLabel);
        }
    }

    private void BuildFallbackHud()
    {
        Canvas canvas = GetComponent<Canvas>();
        if (canvas == null) canvas = GetComponentInParent<Canvas>();
        if (canvas == null) canvas = FindFirstObjectByType<Canvas>();
        if (canvas == null) return;

        Font uiFont = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");

        // Thanh HUD trên cùng hiển thị Màn/Đợt, Đồng hồ 20-120s và Điểm số
        GameObject topBar = new GameObject("Auto_TopHudBar", typeof(RectTransform), typeof(Image));
        topBar.transform.SetParent(canvas.transform, false);
        RectTransform barRect = topBar.GetComponent<RectTransform>();
        barRect.anchorMin = new Vector2(0f, 1f);
        barRect.anchorMax = new Vector2(1f, 1f);
        barRect.pivot = new Vector2(0.5f, 1f);
        barRect.anchoredPosition = Vector2.zero;
        barRect.sizeDelta = new Vector2(0f, 120f);

        Image barBg = topBar.GetComponent<Image>();
        barBg.color = new Color(0.05f, 0.08f, 0.14f, 0.65f);
        barBg.raycastTarget = false;

        _autoStageWaveText = CreateHudText("Auto_StageWave", barRect, uiFont, 28, TextAnchor.MiddleLeft, Color.white, new Vector2(0f, 0f), new Vector2(0.36f, 1f), new Vector2(24f, 0f));
        _autoTimerText = CreateHudText("Auto_WaveTimer", barRect, uiFont, 44, TextAnchor.MiddleCenter, new Color(1f, 0.85f, 0.25f, 1f), new Vector2(0.36f, 0f), new Vector2(0.64f, 1f), Vector2.zero);
        _autoScoreText = CreateHudText("Auto_Score", barRect, uiFont, 26, TextAnchor.MiddleRight, Color.white, new Vector2(0.64f, 0f), new Vector2(1f, 1f), new Vector2(-24f, 0f));
        _autoStatusText = CreateHudText("Auto_Status", canvas.transform, uiFont, 32, TextAnchor.UpperCenter, new Color(1f, 0.82f, 0.15f, 1f), new Vector2(0.2f, 1f), new Vector2(0.8f, 1f), new Vector2(0f, -130f));

        // Bảng thua màn (Xem Video QC hoặc Chơi lại từ đầu)
        _autoGameOverPanel = new GameObject("Auto_GameOverPanel", typeof(RectTransform), typeof(Image));
        _autoGameOverPanel.transform.SetParent(canvas.transform, false);
        RectTransform panelRect = _autoGameOverPanel.GetComponent<RectTransform>();
        panelRect.anchorMin = new Vector2(0.5f, 0.5f);
        panelRect.anchorMax = new Vector2(0.5f, 0.5f);
        panelRect.pivot = new Vector2(0.5f, 0.5f);
        panelRect.sizeDelta = new Vector2(680f, 440f);
        _autoGameOverPanel.GetComponent<Image>().color = new Color(0.07f, 0.09f, 0.15f, 0.94f);

        CreateHudText("Auto_FailTitle", panelRect, uiFont, 42, TextAnchor.UpperCenter, new Color(1f, 0.38f, 0.30f, 1f), new Vector2(0.05f, 0.65f), new Vector2(0.95f, 0.92f), Vector2.zero).text = "CHƯA QUA ĐỢT!";

        _autoAdReviveButton = CreateActionButton("Auto_AdReviveBtn", panelRect, uiFont, "Xem Video QC (Hồi sinh)", new Color(0.13f, 0.65f, 0.36f, 1f), new Vector2(0f, 10f));
        _autoAdReviveButton.onClick.AddListener(HandleAdReviveClick);

        Button restartBtn = CreateActionButton("Auto_RestartBtn", panelRect, uiFont, "Chơi lại từ đầu", new Color(0.80f, 0.24f, 0.20f, 1f), new Vector2(0f, -110f));
        restartBtn.onClick.AddListener(HandleRestartClick);

        _autoGameOverPanel.SetActive(false);
    }

    private void HandleAdReviveClick()
    {
        if (_stageDirector != null) _stageDirector.ReviveWithAdReward();
    }

    private void HandleRestartClick()
    {
        if (_stageDirector != null) _stageDirector.RestartFromStageOne();
    }

    private static Text CreateHudText(
        string name,
        Transform parent,
        Font font,
        int fontSize,
        TextAnchor align,
        Color color,
        Vector2 anchorMin,
        Vector2 anchorMax,
        Vector2 offsetPos)
    {
        GameObject go = new GameObject(name, typeof(RectTransform), typeof(Text));
        go.transform.SetParent(parent, false);
        RectTransform rt = go.GetComponent<RectTransform>();
        rt.anchorMin = anchorMin;
        rt.anchorMax = anchorMax;
        rt.offsetMin = new Vector2(Mathf.Max(0f, offsetPos.x), 0f);
        rt.offsetMax = new Vector2(Mathf.Min(0f, offsetPos.x), 0f);
        if (offsetPos.y != 0f)
        {
            rt.pivot = new Vector2(0.5f, 1f);
            rt.anchoredPosition = offsetPos;
            rt.sizeDelta = new Vector2(0f, 60f);
        }

        Text txt = go.GetComponent<Text>();
        if (font != null) txt.font = font;
        txt.fontSize = fontSize;
        txt.fontStyle = FontStyle.Bold;
        txt.alignment = align;
        txt.color = color;
        txt.raycastTarget = false;
        return txt;
    }

    private static Button CreateActionButton(
        string name,
        Transform parent,
        Font font,
        string labelText,
        Color bgColor,
        Vector2 anchoredPos)
    {
        GameObject btnObj = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(Button));
        btnObj.transform.SetParent(parent, false);
        RectTransform rt = btnObj.GetComponent<RectTransform>();
        rt.anchorMin = new Vector2(0.5f, 0.5f);
        rt.anchorMax = new Vector2(0.5f, 0.5f);
        rt.pivot = new Vector2(0.5f, 0.5f);
        rt.anchoredPosition = anchoredPos;
        rt.sizeDelta = new Vector2(520f, 92f);

        Image img = btnObj.GetComponent<Image>();
        img.color = bgColor;
        Button btn = btnObj.GetComponent<Button>();

        GameObject txtObj = new GameObject("Label", typeof(RectTransform), typeof(Text));
        txtObj.transform.SetParent(btnObj.transform, false);
        RectTransform txtRt = txtObj.GetComponent<RectTransform>();
        txtRt.anchorMin = Vector2.zero;
        txtRt.anchorMax = Vector2.one;
        txtRt.offsetMin = Vector2.zero;
        txtRt.offsetMax = Vector2.zero;

        Text txt = txtObj.GetComponent<Text>();
        if (font != null) txt.font = font;
        txt.text = labelText;
        txt.fontSize = 30;
        txt.fontStyle = FontStyle.Bold;
        txt.alignment = TextAnchor.MiddleCenter;
        txt.color = Color.white;
        txt.raycastTarget = false;
        return btn;
    }
}`,
  },
  {
    id: "tpl-shrine-follow-camera",
    fileName: "ShrineFollowCamera.cs",
    title: "10. Camera bám Cáo Thần mượt mà & Rung chấn khi nổ bom",
    category: "shrine-bomber",
    categoryLabel: "Bomberman Đền Thờ",
    targetDevices: "Android / iOS · SmoothDamp Camera",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Camera góc nhìn trên cao (Top-Down/2.5D) bám theo Cáo Thần êm dịu bằng SmoothDamp và rung lắc có kiểm soát khi bom nổ hoặc trúng Boss mà không bao giờ dùng Camera.main hay cấp phát bộ nhớ.",
    highlights: [
      "Lưu sẵn Transform trong Awake, không dùng Camera.main gây chậm CPU",
      "Rung chấn dựa trên Trauma giảm dần tự nhiên bằng PerlinNoise",
      "Chạy trong LateUpdate sau khi CharacterController di chuyển xong để chống giật khung hình",
    ],
    code: `using UnityEngine;

/// <summary>
/// Camera bám theo nhân vật Cáo Thần mượt mà cho góc nhìn 2.5D Đền Thờ Nhật Bản:
/// - Dùng Vector3.SmoothDamp bám theo êm ái không bị giật cục.
/// - Tích hợp hiệu ứng rung chấn Trauma mỗi khi bom nổ trên sân.
/// - Chạy ở LateUpdate và đạt chuẩn 0 GC Alloc trên điện thoại.
/// </summary>
[DisallowMultipleComponent]
public sealed class ShrineFollowCamera : MonoBehaviour
{
    [Header("Mục tiêu bám theo")]
    [SerializeField] private Transform _followTarget;
    [SerializeField] private Vector3 _cameraOffset = new Vector3(0f, 12.5f, -7.5f);
    [SerializeField] private float _followSmoothTime = 0.16f;

    [Header("Rung chấn nổ bom")]
    [SerializeField] private float _maxShakeOffset = 0.45f;
    [SerializeField] private float _traumaDecaySpeed = 1.6f;

    private Transform _cachedTransform;
    private Vector3 _smoothVelocity;
    private float _trauma;

    private void Awake()
    {
        // Lưu tham chiếu Transform một lần duy nhất để tránh truy cập lặp lại
        _cachedTransform = transform;
    }

    /// <summary>
    /// Cộng thêm độ rung mỗi khi có vụ nổ xảy ra trên sân chơi.
    /// </summary>
    public void AddTrauma(float amount)
    {
        _trauma = Mathf.Clamp01(_trauma + amount);
    }

    private void LateUpdate()
    {
        if (_followTarget == null) return;

        float dt = Time.deltaTime;
        Vector3 desiredPos = _followTarget.position + _cameraOffset;
        Vector3 smoothedPos = Vector3.SmoothDamp(
            _cachedTransform.position,
            desiredPos,
            ref _smoothVelocity,
            _followSmoothTime);

        if (_trauma > 0f)
        {
            float shakePower = _trauma * _trauma;
            float timeSeed = Time.time * 28f;
            float offsetX = (Mathf.PerlinNoise(timeSeed, 0f) * 2f - 1f) * _maxShakeOffset * shakePower;
            float offsetZ = (Mathf.PerlinNoise(0f, timeSeed) * 2f - 1f) * _maxShakeOffset * shakePower;
            smoothedPos.x += offsetX;
            smoothedPos.z += offsetZ;

            _trauma = Mathf.Max(0f, _trauma - _traumaDecaySpeed * dt);
        }

        _cachedTransform.position = smoothedPos;
    }
}`,
  },
];
