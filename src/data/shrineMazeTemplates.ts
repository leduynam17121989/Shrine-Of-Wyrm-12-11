import { UnityScriptTemplate } from "../types/unity";

export const SHRINE_MAZE_SETUP_GUIDE = `HƯỚNG DẪN CÀI ĐẶT — MÊ CUNG ĐỀN THỜ KINH DỊ (9 SCRIPT URP MOBILE)
================================================================================
Thể loại: Kinh dị sinh tồn · Trốn chạy - Lén lút - Nín thở (45–90 giây/tầng)
Điểm nổi bật:
- Tự tạo sẵn Ánh sáng (Đèn pin nón sau lưng tối đen + Sương mù + Mắt đỏ quái).
- Tự tạo sẵn Âm thanh (Tim đập, Chuông đền, Cành khô RẮC, Oni gầm, Jumpscare).
- Tự tạo sẵn Nút bấm cảm ứng (Joystick + CHẠY + NÍN THỞ) & Viền kinh dị HUD.

1. TẠO LAYER CHUẨN (EDIT -> PROJECT SETTINGS -> TAGS AND LAYERS)
--------------------------------------------------------------------------------
  - Layer 6: Player
  - Layer 7: Enemy
  - Layer 9: SolidWall   (Bắt buộc để tường mê cung chặn tia nhìn & ánh đèn AI)

2. GẮN 9 SCRIPT VÀO ĐÚNG OBJECT TRONG MAINSCENE CỦA BẠN
--------------------------------------------------------------------------------
- Main Camera           -> Gỡ script camera cũ, gắn ShrineMazeFollowCamera
- GameSystems           -> Gỡ script cũ, gắn 3 script sau lên GameSystems:
                           1) ShrineMazeGenerator       (Sinh mê cung, Đền, Phong ấn, Bẫy, Cổng thật/giả)
                           2) ShrineDarknessController  (Sương mù URP, Đèn pin nón, Hết dầu, Tắt đèn 5s)
                           3) ShrineMazeDirector        (Điều phối 2 Pha chơi, Giờ Câm Lặng, Jumpscare)
- ShrineAudioManager    -> Gỡ script âm thanh cũ, gắn ShrineMazeAudioManager
                           (Tự phát sóng âm kinh dị nếu bạn chưa kéo file .wav/.mp3 vào)
- Boomberman            -> Gỡ script player cũ, gắn ShrineMazePlayerController
                           (Gán Visual Root là con BoomerMan, gắn CharacterController)
- Boss_OniGuardian      -> Gỡ script boss cũ, gắn ShrineStalkerAI
                           (Chọn Role = OniBlindCharger: Mù ánh sáng, húc cực nhanh theo tiếng động)
- ShrineWitch (Wizard)  -> Gắn CharacterController + ShrineStalkerAI
                           (Chọn Role = WitchLightCurse: Canh Đền, soi trúng đèn sẽ nguyền tắt đèn 2.5s)
- Minion_1 .. Minion_4  -> Gỡ script minion cũ, gắn ShrineStalkerAI
                           (Chọn Role = WeepingShadow: Bị rọi đèn đứng im, quay lưng sẽ lao tới!)
- Canvas_MobileHUD      -> Gỡ script control cũ, gắn ShrineMazeMobileControlsUI
                           (Tự dựng Joystick + nút CHẠY + nút NÍN THỞ nếu chưa gán sẵn)
- ShrineScoreHudManager -> Gỡ script hud cũ, gắn ShrineMazeHudManager
                           (Tự dựng Viền tối tim đập, Thanh Dầu/Hơi thở/Thể lực, Bảng QC/Chơi lại)

3. LƯU Ý NHỎ TRONG SCENE
--------------------------------------------------------------------------------
- Trên Boss_OniGuardian, ShrineWitch và Minion_1..4: Chọn Wall Mask = Layer SolidWall
  để quái không nhìn xuyên tường mê cung.
- BorderWalls / Pillars cũ ở giữa sân: nên tắt (Uncheck) trong Inspector để không
  chắn hành lang mê cung tự sinh.
- Toàn bộ giao diện trong game (Nút RUN/HIDE, Đồng hồ đếm ngược, Nhiệm vụ, Thanh Dầu/Hơi/Thể lực,
  Bảng Hồi sinh QC) đều dùng Tiếng Anh chuẩn quốc tế cho App Store/Google Play.
- Khi up lên App Store iOS: Kéo Prefab tường đá/gỗ đền thật từ Assets vào các ô
  Prefab của ShrineMazeGenerator để hình ảnh sắc nét, tránh lỗi Spam 4.3!
`;

export const SHRINE_MAZE_TEMPLATES: UnityScriptTemplate[] = [
  {
    id: "tpl-maze-generator",
    fileName: "ShrineMazeGenerator.cs",
    title: "1. Sinh Mê Cung Đền Thờ, Phong Ấn, Nến Dầu, Bẫy Xương & Cổng Ma",
    category: "shrine-maze",
    categoryLabel: "Mê Cung Đền Thờ",
    targetDevices: "Android / iOS · Zero-GC Procedural Maze",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Sinh mê cung ngẫu nhiên theo tầng (13x13 -> 19x19) với Quảng trường Đền Thờ ở chính giữa, rải Phong Ấn giải khóa, Chân Nến hồi Dầu Đèn, Bẫy Xương phát tiếng RẮC, Bùa Thế Mạng và Cổng Thật/Cổng Ma ở rìa.",
    highlights: [
      "Tự sinh khối & đèn Point Light URP ngay nếu bạn chưa kéo Prefab thật vào Inspector",
      "Quản lý toàn bộ vật phẩm & bẫy bằng mảng tĩnh cấp phát sẵn (0 GC Alloc)",
      "Tích hợp thuật toán tìm đường lưới BFS Zero-GC cho 3 loại Kẻ Săn Đuổi",
    ],
    code: `using UnityEngine;

/// <summary>
/// Trình sinh bản đồ Mê Cung Đền Thờ Kinh Dị theo từng tầng (13x13 đến 19x19):
/// - Chính giữa luôn là Quảng trường Đền Thờ Trung Tâm (3x3) làm mốc định hướng.
/// - Rải ngẫu nhiên Phong Ấn, Nến Dầu, Bẫy Xương/Lá Khô, Bùa Thế Mạng và Cổng Thật/Cổng Ma.
/// - Cung cấp tìm đường BFS hoàn toàn Zero-GC cho AI Kẻ Săn Đuổi.
/// </summary>
[DisallowMultipleComponent]
public sealed class ShrineMazeGenerator : MonoBehaviour
{
    private const int MaxGridDim = 25;
    private const int MaxCells = MaxGridDim * MaxGridDim;
    private const int MaxPickups = 16;
    private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
    private static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");

    [Header("Kích thước lưới & Tiến hóa tầng")]
    [SerializeField] private int _baseGridWidth = 13;
    [SerializeField] private int _baseGridHeight = 13;
    [SerializeField] private float _cellSize = 3.6f;
    [SerializeField] private float _wallHeight = 1.05f;
    [Range(0f, 0.4f)] [SerializeField] private float _extraLoopChance = 0.22f;

    [Header("Prefab thật (Để trống sẽ tự tạo khối URP kèm đèn)")]
    [SerializeField] private GameObject _wallPrefab;
    [SerializeField] private GameObject _shrineAltarPrefab;
    [SerializeField] private GameObject _sealPrefab;
    [SerializeField] private GameObject _candlePrefab;
    [SerializeField] private GameObject _noiseTrapPrefab;
    [SerializeField] private GameObject _talismanPrefab;
    [SerializeField] private GameObject _exitGatePrefab;
    [SerializeField] private string _solidWallLayerName = "SolidWall";

    // Dữ liệu lưới: 0 = đường đi, 1 = tường
    private readonly int[] _grid = new int[MaxCells];
    private readonly Vector2Int[] _dfsStack = new Vector2Int[MaxCells];
    private readonly Vector2Int[] _dirBuffer = new Vector2Int[4];
    private readonly Vector2Int[] _candidateCells = new Vector2Int[MaxCells];

    // Bộ đệm BFS dùng chung cho AI săn đuổi (Zero-GC)
    private readonly int[] _bfsStampGrid = new int[MaxCells];
    private readonly int[] _bfsQueue = new int[MaxCells];
    private readonly int[] _bfsParent = new int[MaxCells];
    private int _bfsRunId = 1;

    private Transform _mazeContainer;
    private readonly GameObject[] _wallPool = new GameObject[MaxCells];
    private int _wallPoolCount;
    private int _solidWallLayer;

    // Dữ liệu tương tác trong tầng hiện tại
    private readonly Vector3[] _sealPositions = new Vector3[MaxPickups];
    private readonly bool[] _sealBroken = new bool[MaxPickups];
    private readonly GameObject[] _sealObjs = new GameObject[MaxPickups];

    private readonly Vector3[] _candlePositions = new Vector3[MaxPickups];
    private readonly bool[] _candleUsed = new bool[MaxPickups];
    private readonly GameObject[] _candleObjs = new GameObject[MaxPickups];

    private readonly Vector3[] _trapPositions = new Vector3[MaxPickups];
    private readonly float[] _trapCooldowns = new float[MaxPickups];
    private readonly GameObject[] _trapObjs = new GameObject[MaxPickups];

    private GameObject _mazeFloorObj;
    private GameObject _shrineAltarObj;
    private GameObject _trueExitObj;
    private GameObject _fakeExitObj;
    private GameObject _talismanObj;
    private Renderer _trueExitDoorRenderer;
    private Light _trueExitLight;
    private MaterialPropertyBlock _mpb;

    private int _activeW;
    private int _activeH;
    private bool _wallMetricsReady;
    private Vector3 _wallFitScale = Vector3.one;
    private Vector3 _wallFitOffset;
    private Vector3 _wallColliderCenter;
    private Vector3 _wallColliderSize = Vector3.one;

    public int ActiveSealCount { get; private set; }
    public int ActiveCandleCount { get; private set; }
    public int ActiveTrapCount { get; private set; }
    public bool HasFakeExit { get; private set; }
    public bool HasTalismanPickup { get; private set; }

    public Vector2Int CenterGridCell { get; private set; }
    public Vector2Int StartGridCell { get; private set; }
    public Vector2Int TrueExitGridCell { get; private set; }
    public Vector2Int FakeExitGridCell { get; private set; }

    public Vector3 CenterShrineWorldPos { get; private set; }
    public Vector3 StartWorldPos { get; private set; }
    public Vector3 TrueExitWorldPos { get; private set; }
    public Vector3 FakeExitWorldPos { get; private set; }
    public Vector3 TalismanWorldPos { get; private set; }

    private void Awake()
    {
        // Lưu sẵn layer tường cản tầm nhìn và tạo nhóm chứa các vật thể mê cung
        _solidWallLayer = LayerMask.NameToLayer(_solidWallLayerName);
        if (_solidWallLayer < 0) _solidWallLayer = 0;

        _mpb = new MaterialPropertyBlock();
        GameObject container = new GameObject("Generated_HorrorMazeRuntime");
        container.transform.SetParent(transform, false);
        _mazeContainer = container.transform;
    }

    /// <summary>
    /// Tạo lại toàn bộ bản đồ mê cung kinh dị ngẫu nhiên theo số tầng hiện tại.
    /// </summary>
    public void GenerateMazeFloor(int floorNumber)
    {
        int boost = floorNumber >= 6 ? 4 : (floorNumber >= 3 ? 2 : 0);
        _activeW = MakeOddClamped(_baseGridWidth + boost, 11, MaxGridDim);
        _activeH = MakeOddClamped(_baseGridHeight + boost, 11, MaxGridDim);
        CenterGridCell = new Vector2Int(_activeW / 2, _activeH / 2);

        int total = _activeW * _activeH;
        for (int i = 0; i < total; i++) _grid[i] = 1;

        // 1. Đào hành lang mê cung ngẫu nhiên trên ô lẻ (tránh cô lập vòng biên) + Quảng trường Đền
        Vector2Int dfsSeed = new Vector2Int(
            Mathf.Clamp(CenterGridCell.x | 1, 1, _activeW - 2),
            Mathf.Clamp(CenterGridCell.y | 1, 1, _activeH - 2));
        CarveMazeDfs(dfsSeed);
        CarveShrinePlaza();
        CarveBraidLoops();

        // 2. Mở Cổng Thoát Thật và Cổng Ma (từ Tầng 3 trở đi) + bảo đảm thông đường tới Đền
        int exitSide = Random.Range(0, 4);
        TrueExitGridCell = CarvePerimeterGate(exitSide);
        EnsureConnectedToCenter(TrueExitGridCell);
        HasFakeExit = floorNumber >= 3;
        if (HasFakeExit)
        {
            FakeExitGridCell = CarvePerimeterGate((exitSide + Random.Range(1, 3)) % 4);
            EnsureConnectedToCenter(FakeExitGridCell);
        }

        // 3. Đặt Điểm Xuất Phát xa Cổng Thật (đảm bảo đi được tới Đền & Cổng)
        StartGridCell = PickRandomWalkableFarFrom(TrueExitGridCell, (_activeW + _activeH) / 2);
        EnsureConnectedToCenter(StartGridCell);

        CenterShrineWorldPos = GridToWorld(CenterGridCell.x, CenterGridCell.y, 0.05f);
        StartWorldPos = GridToWorld(StartGridCell.x, StartGridCell.y, 0.05f);
        TrueExitWorldPos = GridToWorld(TrueExitGridCell.x, TrueExitGridCell.y, 0.05f);
        FakeExitWorldPos = HasFakeExit ? GridToWorld(FakeExitGridCell.x, FakeExitGridCell.y, 0.05f) : TrueExitWorldPos;

        // 4. Rải Phong Ấn, Chân Nến Dầu, Bẫy Xương/Lá Khô và Bùa Thế Mạng
        PopulateSeals(floorNumber >= 3 ? 3 : 2);
        PopulateCandles(floorNumber >= 4 ? 4 : 3);
        PopulateNoiseTraps(floorNumber >= 6 ? 7 : (floorNumber >= 3 ? 4 : 1));
        SetupTalismanPickup(floorNumber >= 2);

        RebuildVisuals(floorNumber);
    }

    public bool IsWalkable(int gx, int gz)
    {
        if (gx < 0 || gz < 0 || gx >= _activeW || gz >= _activeH) return false;
        return _grid[gz * _activeW + gx] == 0;
    }

    public Vector2Int WorldToGrid(Vector3 worldPos)
    {
        float halfW = (_activeW - 1) * 0.5f * _cellSize;
        float halfH = (_activeH - 1) * 0.5f * _cellSize;
        int gx = Mathf.RoundToInt((worldPos.x + halfW) / _cellSize);
        int gz = Mathf.RoundToInt((worldPos.z + halfH) / _cellSize);
        return new Vector2Int(
            Mathf.Clamp(gx, 0, Mathf.Max(0, _activeW - 1)),
            Mathf.Clamp(gz, 0, Mathf.Max(0, _activeH - 1)));
    }

    public Vector3 GridToWorld(int gx, int gz, float y = 0.05f)
    {
        float halfW = (_activeW - 1) * 0.5f * _cellSize;
        float halfH = (_activeH - 1) * 0.5f * _cellSize;
        return new Vector3((gx * _cellSize) - halfW, y, (gz * _cellSize) - halfH);
    }

    public bool TryGetRandomWalkableCell(Vector2Int avoidCell, int minManhattanDist, out Vector2Int result)
    {
        int count = 0;
        for (int z = 1; z < _activeH - 1; z++)
        {
            for (int x = 1; x < _activeW - 1; x++)
            {
                if (!IsWalkable(x, z)) continue;
                int dist = Mathf.Abs(x - avoidCell.x) + Mathf.Abs(z - avoidCell.y);
                if (dist >= minManhattanDist) _candidateCells[count++] = new Vector2Int(x, z);
            }
        }
        if (count == 0)
        {
            result = CenterGridCell;
            return false;
        }
        result = _candidateCells[Random.Range(0, count)];
        return true;
    }

    /// <summary>
    /// Tìm bước kế tiếp trên lưới mê cung bằng BFS (Zero-GC, không bao giờ kẹt góc).
    /// </summary>
    public bool TryGetNextStepBFS(Vector2Int fromCell, Vector2Int targetCell, out Vector2Int nextCell)
    {
        nextCell = fromCell;
        if (!IsWalkable(fromCell.x, fromCell.y) || !IsWalkable(targetCell.x, targetCell.y)) return false;
        if (fromCell == targetCell) return true;

        _bfsRunId++;
        if (_bfsRunId > 900000)
        {
            for (int i = 0; i < MaxCells; i++) _bfsStampGrid[i] = 0;
            _bfsRunId = 1;
        }

        int startIdx = fromCell.y * _activeW + fromCell.x;
        int goalIdx = targetCell.y * _activeW + targetCell.x;
        int head = 0;
        int tail = 0;

        _bfsQueue[tail++] = startIdx;
        _bfsStampGrid[startIdx] = _bfsRunId;
        _bfsParent[startIdx] = -1;

        bool found = false;
        while (head < tail)
        {
            int curr = _bfsQueue[head++];
            if (curr == goalIdx) { found = true; break; }

            int cx = curr % _activeW;
            int cz = curr / _activeW;
            TryEnqueue(cx + 1, cz, curr, ref tail);
            TryEnqueue(cx - 1, cz, curr, ref tail);
            TryEnqueue(cx, cz + 1, curr, ref tail);
            TryEnqueue(cx, cz - 1, curr, ref tail);
        }

        if (!found) return false;
        int trace = goalIdx;
        while (_bfsParent[trace] != -1 && _bfsParent[trace] != startIdx)
        {
            trace = _bfsParent[trace];
        }
        nextCell = new Vector2Int(trace % _activeW, trace / _activeW);
        return true;
    }

    public bool TryGetNearestActiveSeal(Vector3 playerPos, out Vector3 sealPos)
    {
        float bestSqr = float.MaxValue;
        bool found = false;
        sealPos = Vector3.zero;
        for (int i = 0; i < ActiveSealCount; i++)
        {
            if (_sealBroken[i]) continue;
            float sqr = (_sealPositions[i] - playerPos).sqrMagnitude;
            if (sqr < bestSqr)
            {
                bestSqr = sqr;
                sealPos = _sealPositions[i];
                found = true;
            }
        }
        return found;
    }

    public Vector3 GetSealPos(int idx) => _sealPositions[idx];
    public bool IsSealBroken(int idx) => _sealBroken[idx];
    public Vector3 GetCandlePos(int idx) => _candlePositions[idx];
    public bool IsCandleUsed(int idx) => _candleUsed[idx];
    public Vector3 GetTrapPos(int idx) => _trapPositions[idx];

    public bool TryBreakNearestSeal(Vector3 playerPos, float radius, out Vector3 sealPos)
    {
        float rSqr = radius * radius;
        for (int i = 0; i < ActiveSealCount; i++)
        {
            if (_sealBroken[i]) continue;
            Vector3 diff = _sealPositions[i] - playerPos;
            diff.y = 0f;
            if (diff.sqrMagnitude <= rSqr)
            {
                _sealBroken[i] = true;
                if (_sealObjs[i] != null) _sealObjs[i].SetActive(false);
                sealPos = _sealPositions[i];
                return true;
            }
        }
        sealPos = Vector3.zero;
        return false;
    }

    public bool TryCollectCandle(Vector3 playerPos, float radius)
    {
        float rSqr = radius * radius;
        for (int i = 0; i < ActiveCandleCount; i++)
        {
            if (_candleUsed[i]) continue;
            Vector3 diff = _candlePositions[i] - playerPos;
            diff.y = 0f;
            if (diff.sqrMagnitude <= rSqr)
            {
                _candleUsed[i] = true;
                if (_candleObjs[i] != null) _candleObjs[i].SetActive(false);
                return true;
            }
        }
        return false;
    }

    public bool TryStepOnNoiseTrap(Vector3 playerPos, float radius, float nowTime, out Vector3 trapPos)
    {
        float rSqr = radius * radius;
        for (int i = 0; i < ActiveTrapCount; i++)
        {
            if (nowTime < _trapCooldowns[i]) continue;
            Vector3 diff = _trapPositions[i] - playerPos;
            diff.y = 0f;
            if (diff.sqrMagnitude <= rSqr)
            {
                _trapCooldowns[i] = nowTime + 6f;
                trapPos = _trapPositions[i];
                return true;
            }
        }
        trapPos = Vector3.zero;
        return false;
    }

    public bool TryCollectTalisman(Vector3 playerPos, float radius)
    {
        if (!HasTalismanPickup) return false;
        Vector3 diff = TalismanWorldPos - playerPos;
        diff.y = 0f;
        if (diff.sqrMagnitude <= radius * radius)
        {
            HasTalismanPickup = false;
            if (_talismanObj != null) _talismanObj.SetActive(false);
            return true;
        }
        return false;
    }

    public void DismissFakeExit()
    {
        HasFakeExit = false;
        if (_fakeExitObj != null) _fakeExitObj.SetActive(false);
    }

    public void SetTrueExitUnlocked(bool unlocked)
    {
        if (_trueExitLight != null)
        {
            _trueExitLight.color = unlocked ? new Color(0.15f, 1.0f, 0.65f, 1f) : new Color(0.95f, 0.16f, 0.18f, 1f);
            _trueExitLight.intensity = unlocked ? 5.5f : 2.2f;
        }
        if (_trueExitDoorRenderer != null)
        {
            Color c = unlocked ? new Color(0.14f, 1.0f, 0.62f, 1f) : new Color(0.68f, 0.10f, 0.14f, 1f);
            _mpb.Clear();
            _mpb.SetColor(BaseColorId, c);
            _mpb.SetColor(EmissionColorId, c * (unlocked ? 2.4f : 1.1f));
            _trueExitDoorRenderer.SetPropertyBlock(_mpb);
        }
    }

    private void TryEnqueue(int nx, int nz, int parentIdx, ref int tail)
    {
        if (nx < 0 || nz < 0 || nx >= _activeW || nz >= _activeH) return;
        int idx = nz * _activeW + nx;
        if (_grid[idx] != 0 || _bfsStampGrid[idx] == _bfsRunId) return;
        _bfsStampGrid[idx] = _bfsRunId;
        _bfsParent[idx] = parentIdx;
        _bfsQueue[tail++] = idx;
    }

    private void CarveMazeDfs(Vector2Int seed)
    {
        int top = 0;
        SetWalkable(seed.x, seed.y);
        _dfsStack[top++] = seed;

        while (top > 0)
        {
            Vector2Int c = _dfsStack[top - 1];
            int avail = 0;
            if (c.x + 2 < _activeW - 1 && !IsWalkable(c.x + 2, c.y)) _dirBuffer[avail++] = new Vector2Int(2, 0);
            if (c.x - 2 >= 1 && !IsWalkable(c.x - 2, c.y)) _dirBuffer[avail++] = new Vector2Int(-2, 0);
            if (c.y + 2 < _activeH - 1 && !IsWalkable(c.x, c.y + 2)) _dirBuffer[avail++] = new Vector2Int(0, 2);
            if (c.y - 2 >= 1 && !IsWalkable(c.x, c.y - 2)) _dirBuffer[avail++] = new Vector2Int(0, -2);

            if (avail == 0) { top--; continue; }

            Vector2Int step = _dirBuffer[Random.Range(0, avail)];
            SetWalkable(c.x + step.x / 2, c.y + step.y / 2);
            Vector2Int next = new Vector2Int(c.x + step.x, c.y + step.y);
            SetWalkable(next.x, next.y);
            _dfsStack[top++] = next;
        }
    }

    private void CarveShrinePlaza()
    {
        for (int dz = -1; dz <= 1; dz++)
        {
            for (int dx = -1; dx <= 1; dx++)
            {
                SetWalkable(CenterGridCell.x + dx, CenterGridCell.y + dz);
            }
        }
        SetWalkable(CenterGridCell.x + 2, CenterGridCell.y);
        SetWalkable(CenterGridCell.x - 2, CenterGridCell.y);
        SetWalkable(CenterGridCell.x, CenterGridCell.y + 2);
        SetWalkable(CenterGridCell.x, CenterGridCell.y - 2);
    }

    private void CarveBraidLoops()
    {
        for (int z = 2; z < _activeH - 2; z++)
        {
            for (int x = 2; x < _activeW - 2; x++)
            {
                if (IsWalkable(x, z)) continue;
                bool h = IsWalkable(x - 1, z) && IsWalkable(x + 1, z) && !IsWalkable(x, z - 1) && !IsWalkable(x, z + 1);
                bool v = IsWalkable(x, z - 1) && IsWalkable(x, z + 1) && !IsWalkable(x - 1, z) && !IsWalkable(x + 1, z);
                if ((h || v) && Random.value < _extraLoopChance) SetWalkable(x, z);
            }
        }
    }

    private Vector2Int CarvePerimeterGate(int side)
    {
        int oddX = (Random.Range(0, (_activeW - 2) / 2) * 2) + 1;
        int oddZ = (Random.Range(0, (_activeH - 2) / 2) * 2) + 1;
        if (side == 0) { SetWalkable(oddX, _activeH - 2); SetWalkable(oddX, _activeH - 1); return new Vector2Int(oddX, _activeH - 1); }
        if (side == 1) { SetWalkable(oddX, 1); SetWalkable(oddX, 0); return new Vector2Int(oddX, 0); }
        if (side == 2) { SetWalkable(_activeW - 2, oddZ); SetWalkable(_activeW - 1, oddZ); return new Vector2Int(_activeW - 1, oddZ); }
        SetWalkable(1, oddZ); SetWalkable(0, oddZ);
        return new Vector2Int(0, oddZ);
    }

    private Vector2Int PickRandomWalkableFarFrom(Vector2Int avoid, int minDist)
    {
        return TryGetRandomWalkableCell(avoid, minDist, out Vector2Int c) ? c : CenterGridCell;
    }

    private void EnsureConnectedToCenter(Vector2Int cell)
    {
        if (TryGetNextStepBFS(cell, CenterGridCell, out _)) return;
        int cx = cell.x;
        int cz = cell.y;
        while (cx != CenterGridCell.x || cz != CenterGridCell.y)
        {
            if (cx != CenterGridCell.x) cx += cx < CenterGridCell.x ? 1 : -1;
            else cz += cz < CenterGridCell.y ? 1 : -1;
            SetWalkable(cx, cz);
            if (TryGetNextStepBFS(cell, CenterGridCell, out _)) break;
        }
    }

    private void PopulateSeals(int count)
    {
        ActiveSealCount = Mathf.Min(count, MaxPickups);
        for (int i = 0; i < ActiveSealCount; i++)
        {
            _sealBroken[i] = false;
            Vector2Int cell = TryGetRandomWalkableCell(StartGridCell, 4, out Vector2Int c) ? c : CenterGridCell;
            _sealPositions[i] = GridToWorld(cell.x, cell.y, 0.55f);
        }
    }

    private void PopulateCandles(int count)
    {
        ActiveCandleCount = Mathf.Min(count, MaxPickups);
        for (int i = 0; i < ActiveCandleCount; i++)
        {
            _candleUsed[i] = false;
            Vector2Int cell = TryGetRandomWalkableCell(CenterGridCell, 2, out Vector2Int c) ? c : StartGridCell;
            _candlePositions[i] = GridToWorld(cell.x, cell.y, 0.45f);
        }
    }

    private void PopulateNoiseTraps(int count)
    {
        ActiveTrapCount = Mathf.Min(count, MaxPickups);
        for (int i = 0; i < ActiveTrapCount; i++)
        {
            _trapCooldowns[i] = 0f;
            Vector2Int cell = TryGetRandomWalkableCell(StartGridCell, 3, out Vector2Int c) ? c : CenterGridCell;
            _trapPositions[i] = GridToWorld(cell.x, cell.y, 0.04f);
        }
    }

    private void SetupTalismanPickup(bool enabled)
    {
        HasTalismanPickup = enabled;
        TalismanWorldPos = CenterShrineWorldPos + new Vector3(0f, 0.65f, 0f);
    }

    private void RebuildVisuals(int floorNumber)
    {
        for (int i = 0; i < _wallPoolCount; i++) if (_wallPool[i] != null) _wallPool[i].SetActive(false);

        // Tạo nền đá đen u ám dưới chân để ánh đèn pin rọi nổi bật giữa bóng tối
        if (_mazeFloorObj == null)
        {
            _mazeFloorObj = GameObject.CreatePrimitive(PrimitiveType.Cube);
            _mazeFloorObj.name = "Generated_MazeStoneFloor";
            _mazeFloorObj.transform.SetParent(_mazeContainer, false);
            Renderer fr = _mazeFloorObj.GetComponent<Renderer>();
            if (fr != null)
            {
                _mpb.Clear();
                _mpb.SetColor(BaseColorId, new Color(0.045f, 0.055f, 0.075f, 1f));
                fr.SetPropertyBlock(_mpb);
            }
        }
        _mazeFloorObj.transform.position = new Vector3(0f, -0.06f, 0f);
        _mazeFloorObj.transform.localScale = new Vector3(_activeW * _cellSize + 1f, 0.12f, _activeH * _cellSize + 1f);

        Color wallColor = floorNumber >= 6
            ? new Color(0.17f, 0.07f, 0.09f, 1f)
            : (floorNumber >= 3 ? new Color(0.09f, 0.13f, 0.18f, 1f) : new Color(0.11f, 0.13f, 0.17f, 1f));

        // Dựng tường mê cung vừa khít 1 ô (tự đo kích thước thật của Prefab để không tràn bít lối đi!)
        int used = 0;
        for (int z = 0; z < _activeH; z++)
        {
            for (int x = 0; x < _activeW; x++)
            {
                if (IsWalkable(x, z)) continue;
                GameObject wall = GetOrCreateWall(used++, wallColor);
                wall.transform.localScale = _wallFitScale;
                wall.transform.position = GridToWorld(x, z, 0f) + _wallFitOffset;
                SetLayerRecursively(wall, _solidWallLayer);
                wall.SetActive(true);
            }
        }

        UpdateSingleMarker(ref _shrineAltarObj, _shrineAltarPrefab, "Central_Shrine_Altar", CenterShrineWorldPos, new Vector3(2.2f, 0.20f, 2.2f), new Color(1.0f, 0.80f, 0.22f, 1f), true, 8.5f, 2.2f);
        UpdateExitMarkers();
        UpdatePickupPoolVisuals(_sealObjs, _sealPositions, ActiveSealCount, _sealPrefab, "Seal", PrimitiveType.Sphere, new Vector3(1.05f, 1.05f, 1.05f), new Color(0.22f, 0.88f, 1f, 1f), false, 0f, 0f);
        UpdatePickupPoolVisuals(_candleObjs, _candlePositions, ActiveCandleCount, _candlePrefab, "OilCandle", PrimitiveType.Cylinder, new Vector3(0.42f, 0.55f, 0.42f), new Color(1f, 0.80f, 0.25f, 1f), false, 0f, 0f);
        UpdatePickupPoolVisuals(_trapObjs, _trapPositions, ActiveTrapCount, _noiseTrapPrefab, "BoneTrap", PrimitiveType.Cube, new Vector3(1.15f, 0.08f, 1.15f), new Color(0.76f, 0.68f, 0.52f, 1f), false, 0f, 0f);

        if (_talismanObj == null)
        {
            _talismanObj = CreateSimpleMarker(_talismanPrefab, "Talisman_Save", PrimitiveType.Cube, new Vector3(0.55f, 0.82f, 0.16f), new Color(1f, 0.90f, 0.28f, 1f), false, 0f, 0f);
        }
        _talismanObj.transform.position = TalismanWorldPos;
        _talismanObj.SetActive(HasTalismanPickup);
    }

    private GameObject GetOrCreateWall(int idx, Color wallColor)
    {
        if (idx < _wallPoolCount && _wallPool[idx] != null) return _wallPool[idx];

        GameObject w = _wallPrefab != null
            ? Instantiate(_wallPrefab, _mazeContainer)
            : GameObject.CreatePrimitive(PrimitiveType.Cube);

        if (_wallPrefab == null)
        {
            w.name = "HorrorMaze_Wall";
            w.transform.SetParent(_mazeContainer, false);
            Renderer r = w.GetComponent<Renderer>();
            if (r != null) { _mpb.SetColor(BaseColorId, wallColor); r.SetPropertyBlock(_mpb); }
            if (!_wallMetricsReady)
            {
                _wallMetricsReady = true;
                _wallFitScale = new Vector3(_cellSize * 0.94f, _wallHeight, _cellSize * 0.94f);
                _wallFitOffset = new Vector3(0f, _wallHeight * 0.5f, 0f);
            }
        }
        else
        {
            if (!_wallMetricsReady)
            {
                _wallMetricsReady = true;
                ComputePrefabFit(w, new Vector3(_cellSize * 0.90f, _wallHeight, _cellSize * 0.90f), out _wallFitScale, out _wallFitOffset, out _wallColliderCenter, out _wallColliderSize);
            }
            // Nếu Prefab cỏ/tường tự chọn chưa có Collider -> tự gắn BoxCollider đúng kích thước 1 ô
            if (w.GetComponentInChildren<Collider>() == null)
            {
                BoxCollider bc = w.AddComponent<BoxCollider>();
                bc.center = _wallColliderCenter;
                bc.size = _wallColliderSize;
            }
        }
        _wallPool[idx] = w;
        if (idx >= _wallPoolCount) _wallPoolCount = idx + 1;
        return w;
    }

    private void UpdateExitMarkers()
    {
        if (_trueExitObj == null)
        {
            // Dựng Cổng Đền 2 trụ + xà ngang + cánh cửa phát sáng nhìn ra ngay là Cửa Thoát
            _trueExitObj = BuildExitArchway("True_Exit_Portal", new Color(0.72f, 0.12f, 0.16f, 1f), out _trueExitDoorRenderer, out _trueExitLight);
        }
        bool trueSideWalls = TrueExitGridCell.x == 0 || TrueExitGridCell.x == _activeW - 1;
        _trueExitObj.transform.position = TrueExitWorldPos;
        _trueExitObj.transform.rotation = Quaternion.Euler(0f, trueSideWalls ? 90f : 0f, 0f);
        SetTrueExitUnlocked(false);

        if (_fakeExitObj == null)
        {
            _fakeExitObj = BuildExitArchway("Fake_Mimic_Portal", new Color(0.20f, 0.85f, 0.65f, 1f), out _, out _);
        }
        bool fakeSideWalls = FakeExitGridCell.x == 0 || FakeExitGridCell.x == _activeW - 1;
        _fakeExitObj.transform.position = FakeExitWorldPos;
        _fakeExitObj.transform.rotation = Quaternion.Euler(0f, fakeSideWalls ? 90f : 0f, 0f);
        _fakeExitObj.SetActive(HasFakeExit);
    }

    private GameObject BuildExitArchway(string label, Color doorColor, out Renderer doorRenderer, out Light gateLight)
    {
        if (_exitGatePrefab != null)
        {
            GameObject holder = new GameObject(label);
            holder.transform.SetParent(_mazeContainer, false);
            GameObject custom = Instantiate(_exitGatePrefab, holder.transform);
            ComputePrefabFit(custom, new Vector3(_cellSize * 0.90f, 3.2f, _cellSize * 0.90f), out Vector3 fitScale, out Vector3 fitOffset, out _, out _);
            custom.transform.localScale = fitScale;
            custom.transform.localPosition = fitOffset;
            // Tắt Collider trên Prefab cổng để người chơi đi xuyên qua cổng nhận chiến thắng được, không bị kẹt cửa
            Collider[] gateCols = custom.GetComponentsInChildren<Collider>(true);
            for (int i = 0; i < gateCols.Length; i++) gateCols[i].enabled = false;
            doorRenderer = custom.GetComponentInChildren<Renderer>();
            gateLight = custom.GetComponentInChildren<Light>();
            if (gateLight == null)
            {
                GameObject gl = new GameObject("Exit_BeaconLight");
                gl.transform.SetParent(holder.transform, false);
                gl.transform.localPosition = new Vector3(0f, 2.2f, 0f);
                gateLight = gl.AddComponent<Light>();
                gateLight.type = LightType.Point;
                gateLight.color = doorColor;
                gateLight.range = 12f;
                gateLight.intensity = 2.4f;
                gateLight.shadows = LightShadows.None;
            }
            return holder;
        }

        GameObject root = new GameObject(label);
        root.transform.SetParent(_mazeContainer, false);

        // Hai trụ cổng cao 3.1m và thanh xà ngang màu đá tối
        Color frameColor = new Color(0.22f, 0.24f, 0.30f, 1f);
        CreateArchPart(root.transform, "Pillar_L", new Vector3(-1.15f, 1.55f, 0f), new Vector3(0.45f, 3.1f, 0.45f), frameColor, 0.2f);
        CreateArchPart(root.transform, "Pillar_R", new Vector3(1.15f, 1.55f, 0f), new Vector3(0.45f, 3.1f, 0.45f), frameColor, 0.2f);
        CreateArchPart(root.transform, "Arch_Beam", new Vector3(0f, 3.15f, 0f), new Vector3(3.1f, 0.42f, 0.62f), frameColor, 0.3f);

        // Cánh cửa phát sáng chính giữa khung cổng
        GameObject doorPanel = CreateArchPart(root.transform, "Exit_DoorPanel", new Vector3(0f, 1.45f, 0f), new Vector3(1.85f, 2.9f, 0.22f), doorColor, 1.4f);
        doorRenderer = doorPanel.GetComponent<Renderer>();

        GameObject lObj = new GameObject("Exit_BeaconLight");
        lObj.transform.SetParent(root.transform, false);
        lObj.transform.localPosition = new Vector3(0f, 2.2f, 0f);
        gateLight = lObj.AddComponent<Light>();
        gateLight.type = LightType.Point;
        gateLight.color = doorColor;
        gateLight.range = 12f;
        gateLight.intensity = 2.4f;
        gateLight.shadows = LightShadows.None;
        return root;
    }

    private GameObject CreateArchPart(Transform parent, string partName, Vector3 localPos, Vector3 scale, Color color, float emissionMul)
    {
        GameObject part = GameObject.CreatePrimitive(PrimitiveType.Cube);
        part.name = partName;
        part.transform.SetParent(parent, false);
        part.transform.localPosition = localPos;
        part.transform.localScale = scale;
        Collider col = part.GetComponent<Collider>();
        if (col != null) col.enabled = false;
        Renderer r = part.GetComponent<Renderer>();
        if (r != null)
        {
            _mpb.Clear();
            _mpb.SetColor(BaseColorId, color);
            _mpb.SetColor(EmissionColorId, color * emissionMul);
            r.SetPropertyBlock(_mpb);
        }
        return part;
    }

    private void UpdatePickupPoolVisuals(GameObject[] pool, Vector3[] posArr, int activeCount, GameObject prefab, string label, PrimitiveType prim, Vector3 scale, Color color, bool withLight, float range, float intensity)
    {
        for (int i = 0; i < MaxPickups; i++)
        {
            if (i >= activeCount)
            {
                if (pool[i] != null) pool[i].SetActive(false);
                continue;
            }
            if (pool[i] == null)
            {
                pool[i] = CreateSimpleMarker(prefab, label, prim, scale, color, withLight, range, intensity);
            }
            pool[i].transform.position = posArr[i];
            pool[i].SetActive(true);
        }
    }

    private void UpdateSingleMarker(ref GameObject slot, GameObject prefab, string label, Vector3 pos, Vector3 scale, Color color, bool withLight, float range, float intensity)
    {
        if (slot == null)
        {
            slot = CreateSimpleMarker(prefab, label, PrimitiveType.Cylinder, scale, color, withLight, range, intensity);
        }
        slot.transform.position = pos;
    }

    private GameObject CreateSimpleMarker(GameObject prefab, string label, PrimitiveType prim, Vector3 scale, Color color, bool withLight, float range, float intensity)
    {
        GameObject obj = prefab != null ? Instantiate(prefab, _mazeContainer) : GameObject.CreatePrimitive(prim);
        obj.name = label;
        if (prefab == null)
        {
            obj.transform.SetParent(_mazeContainer, false);
            obj.transform.localScale = scale;
            Collider col = obj.GetComponent<Collider>();
            if (col != null) col.enabled = false;
            Renderer r = obj.GetComponent<Renderer>();
            if (r != null)
            {
                _mpb.Clear();
                _mpb.SetColor(BaseColorId, color);
                _mpb.SetColor(EmissionColorId, color * 1.4f);
                r.SetPropertyBlock(_mpb);
            }
        }
        if (withLight && obj.GetComponentInChildren<Light>() == null)
        {
            Light l = obj.AddComponent<Light>();
            l.type = LightType.Point;
            l.color = color;
            l.range = range;
            l.intensity = intensity;
            l.shadows = LightShadows.None;
        }
        return obj;
    }

    private void SetWalkable(int gx, int gz)
    {
        if (gx < 0 || gz < 0 || gx >= _activeW || gz >= _activeH) return;
        _grid[gz * _activeW + gx] = 0;
    }

    private static void ComputePrefabFit(GameObject sample, Vector3 targetSize, out Vector3 fitScale, out Vector3 fitOffset, out Vector3 localCenter, out Vector3 localSize)
    {
        sample.transform.position = Vector3.zero;
        sample.transform.rotation = Quaternion.identity;
        sample.transform.localScale = Vector3.one;

        Renderer[] rends = sample.GetComponentsInChildren<Renderer>(true);
        Bounds b = default;
        bool hasBounds = false;
        for (int i = 0; i < rends.Length; i++)
        {
            if (!hasBounds) { b = rends[i].bounds; hasBounds = true; }
            else b.Encapsulate(rends[i].bounds);
        }
        if (!hasBounds)
        {
            fitScale = targetSize;
            fitOffset = new Vector3(0f, targetSize.y * 0.5f, 0f);
            localCenter = Vector3.zero;
            localSize = Vector3.one;
            return;
        }

        localCenter = b.center;
        localSize = b.size;
        fitScale = new Vector3(
            targetSize.x / Mathf.Max(0.05f, b.size.x),
            targetSize.y / Mathf.Max(0.05f, b.size.y),
            targetSize.z / Mathf.Max(0.05f, b.size.z));
        fitOffset = new Vector3(
            -b.center.x * fitScale.x,
            -b.min.y * fitScale.y,
            -b.center.z * fitScale.z);
    }

    private static void SetLayerRecursively(GameObject root, int layer)
    {
        root.layer = layer;
        Transform t = root.transform;
        for (int i = 0; i < t.childCount; i++)
        {
            SetLayerRecursively(t.GetChild(i).gameObject, layer);
        }
    }

    private static int MakeOddClamped(int value, int minOdd, int maxOdd)
    {
        int clamped = Mathf.Clamp(value, minOdd, maxOdd);
        return (clamped % 2 == 0) ? clamped - 1 : clamped;
    }
}`,
  },
  {
    id: "tpl-maze-darkness",
    fileName: "ShrineDarknessController.cs",
    title: "2. Bóng Tối Đền Thờ, Đèn Pin Nón, Dầu Đèn & Sự Kiện Tắt Đèn 5s",
    category: "shrine-maze",
    categoryLabel: "Mê Cung Đền Thờ",
    targetDevices: "Android / iOS · Spot/Fog URP Horror Lighting",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Tự thiết lập bầu không khí kinh dị trên URP: giảm sáng Directional Light theo tầng, tạo sương mù tối dày đặc, gắn Đèn Pin Chiếu Nón phía trước mặt (để sau lưng tối đen), quản lý Dầu Đèn cạn dần, chớp tắt khi quái tới gần và Giờ Câm Lặng tắt đèn 5 giây.",
    highlights: [
      "Đèn pin Spot Light xoay theo hướng nhìn -> Sau lưng người chơi luôn tối đen rợn người",
      "Tự chớp tắt khi Kẻ Săn Đuổi tiến sát hoặc khi sắp cạn Dầu Đèn",
      "Chuyển màu sương mù sang Đỏ Huyết trong Pha 2 Đền Thờ Nổi Giận",
    ],
    code: `using UnityEngine;

/// <summary>
/// Tự động tạo và điều khiển toàn bộ ánh sáng kinh dị chuẩn URP Mobile:
/// - Giảm sáng Directional Light và bật sương mù tối thay đổi theo tầng chơi / Pha 2 Huyết Nguyệt.
/// - Tạo Đèn Pin Chiếu Nón phía trước người chơi (Spot Light) khiến sau lưng luôn tối đen.
/// - Xử lý chớp đèn khi nguy hiểm, cạn Dầu Đèn, Bị Phù Thủy Nguyền và sự kiện Tắt Đèn 5s.
/// </summary>
[DisallowMultipleComponent]
public sealed class ShrineDarknessController : MonoBehaviour
{
    [Header("Ánh sáng môi trường & Sương mù URP")]
    [SerializeField] private Light _sceneDirectionalLight;
    [SerializeField] private float _nightSunIntensity = 0.04f;
    [SerializeField] private Color _nightAmbient = new Color(0.025f, 0.030f, 0.055f, 1f);
    [SerializeField] private Color _calmFogColor = new Color(0.012f, 0.015f, 0.025f, 1f);
    [SerializeField] private Color _crimsonFogColor = new Color(0.13f, 0.015f, 0.02f, 1f);

    [Header("Đèn Pin Nón & Ánh lửa sát chân")]
    [SerializeField] private Light _spotFlashlight;
    [SerializeField] private Light _feetGlowLight;
    [SerializeField] private float _spotRange = 17.5f;
    [SerializeField] private float _spotAngle = 54f;
    [SerializeField] private float _spotIntensity = 8.0f;

    private Transform _target;
    private Transform _spotTransform;
    private Transform _feetTransform;
    private float _danger01;
    private float _fuel01 = 1f;
    private bool _isHoldBreathDim;
    private bool _isBlackout;
    private bool _isWitchCursed;
    private bool _isCrimsonPhase;
    private float _currentSpotIntensity;

    private void Awake()
    {
        // Dập tắt toàn bộ ánh sáng ban ngày và tạo cặp đèn pin kinh dị cho người chơi
        ApplyAtmosphereForFloor(1, false);
        EnsureLightsCreated();
        _currentSpotIntensity = _spotIntensity;
    }

    public void BindTarget(Transform playerTransform)
    {
        _target = playerTransform;
    }

    public void ApplyAtmosphereForFloor(int floorNumber, bool crimsonPhase)
    {
        _isCrimsonPhase = crimsonPhase;
        RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Flat;
        RenderSettings.ambientLight = crimsonPhase ? new Color(0.08f, 0.015f, 0.02f, 1f) : _nightAmbient;
        RenderSettings.reflectionIntensity = 0.08f;
        RenderSettings.fog = true;
        RenderSettings.fogMode = FogMode.ExponentialSquared;
        RenderSettings.fogColor = crimsonPhase ? _crimsonFogColor : _calmFogColor;
        RenderSettings.fogDensity = Mathf.Clamp(0.052f + (floorNumber - 1) * 0.007f + (crimsonPhase ? 0.012f : 0f), 0.05f, 0.12f);

        // Quét tất cả Light trong Scene để chắc chắn hạ toàn bộ Directional Light xuống ánh đêm tối!
        Light[] allLights = FindObjectsByType<Light>(FindObjectsSortMode.None);
        Color sunColor = crimsonPhase ? new Color(0.55f, 0.12f, 0.12f, 1f) : new Color(0.20f, 0.28f, 0.48f, 1f);
        for (int i = 0; i < allLights.Length; i++)
        {
            if (allLights[i] != null && allLights[i].type == LightType.Directional)
            {
                _sceneDirectionalLight = allLights[i];
                allLights[i].intensity = _nightSunIntensity;
                allLights[i].color = sunColor;
            }
        }
    }

    public void UpdateState(float danger01, float fuel01, bool isHoldBreathDim, bool isBlackout, bool isWitchCursed)
    {
        _danger01 = Mathf.Clamp01(danger01);
        _fuel01 = Mathf.Clamp01(fuel01);
        _isHoldBreathDim = isHoldBreathDim;
        _isBlackout = isBlackout;
        _isWitchCursed = isWitchCursed;
    }

    private void LateUpdate()
    {
        if (_target == null || _spotTransform == null) return;

        // Đặt đèn pin nón ngay trước ngực hướng về phía trước mặt nhân vật
        Vector3 forward = _target.forward;
        _spotTransform.position = Vector3.Lerp(_spotTransform.position, _target.position + Vector3.up * 1.45f + forward * 0.35f, 20f * Time.deltaTime);
        _spotTransform.rotation = Quaternion.Slerp(_spotTransform.rotation, Quaternion.LookRotation(forward + Vector3.down * 0.14f, Vector3.up), 18f * Time.deltaTime);

        if (_feetTransform != null)
        {
            _feetTransform.position = _target.position + Vector3.up * 1.5f;
        }

        // Tính cường độ đèn pin: tắt hẳn khi Câm Lặng / Bị Nguyền / Hết Dầu / Nín Thở
        bool lightOn = !_isBlackout && !_isWitchCursed && !_isHoldBreathDim && _fuel01 > 0.01f;
        float desiredIntensity = lightOn ? _spotIntensity * Mathf.Lerp(0.45f, 1f, _fuel01) : 0f;

        // Nhấp nháy đèn rợn người khi Kẻ Săn Đuổi tiến gần hoặc dầu sắp cạn
        if (lightOn && (_danger01 > 0.18f || _fuel01 < 0.22f))
        {
            float noise = Mathf.PerlinNoise(Time.time * 22f, 1.7f);
            if (noise > 0.68f - (_danger01 * 0.25f))
            {
                desiredIntensity *= 0.12f;
            }
        }

        _currentSpotIntensity = Mathf.Lerp(_currentSpotIntensity, desiredIntensity, 16f * Time.deltaTime);
        _spotFlashlight.intensity = _currentSpotIntensity;
        _spotFlashlight.range = _spotRange;
        _spotFlashlight.spotAngle = _spotAngle;

        if (_feetGlowLight != null)
        {
            // Giữ quầng sáng rất mờ ngay sát chân để sau lưng vẫn tối đen rợn người
            float feetTarget = _isBlackout ? 0.25f : (_isHoldBreathDim ? 0.55f : 1.15f);
            _feetGlowLight.intensity = Mathf.Lerp(_feetGlowLight.intensity, feetTarget, 12f * Time.deltaTime);
            _feetGlowLight.color = _isCrimsonPhase ? new Color(1f, 0.42f, 0.32f, 1f) : new Color(0.95f, 0.78f, 0.48f, 1f);
        }
    }

    private void EnsureLightsCreated()
    {
        // Ép ưu tiên ForcePixel cho đèn pin để URP Mobile không bao giờ cắt mất ánh sáng nhân vật
        if (_spotFlashlight == null)
        {
            GameObject spotObj = new GameObject("Player_ConeFlashlight");
            spotObj.transform.SetParent(transform, false);
            _spotFlashlight = spotObj.AddComponent<Light>();
            _spotFlashlight.type = LightType.Spot;
            _spotFlashlight.color = new Color(1.0f, 0.88f, 0.66f, 1f);
            _spotFlashlight.shadows = LightShadows.None;
            _spotFlashlight.renderMode = LightRenderMode.ForcePixel;
        }
        _spotTransform = _spotFlashlight.transform;

        if (_feetGlowLight == null)
        {
            GameObject feetObj = new GameObject("Player_FeetDimGlow");
            feetObj.transform.SetParent(transform, false);
            _feetGlowLight = feetObj.AddComponent<Light>();
            _feetGlowLight.type = LightType.Point;
            _feetGlowLight.range = 4.5f;
            _feetGlowLight.intensity = 1.15f;
            _feetGlowLight.shadows = LightShadows.None;
            _feetGlowLight.renderMode = LightRenderMode.ForcePixel;
        }
        _feetTransform = _feetGlowLight.transform;
    }
}`,
  },
  {
    id: "tpl-maze-audio",
    fileName: "ShrineMazeAudioManager.cs",
    title: "3. Âm Thanh Kinh Dị Tự Sinh (Tim Đập, Chuông, Bẫy RẮC & Jumpscare)",
    category: "shrine-maze",
    categoryLabel: "Mê Cung Đền Thờ",
    targetDevices: "Android / iOS · Zero-GC Procedural Audio",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Gắn lên ShrineAudioManager có sẵn: tự động tổng hợp sóng âm kinh dị (Tim đập, Gió đêm, Chuông giải phong ấn, Xương gãy RẮC, Oni gầm và tiếng hét Jumpscare) ngay lúc Awake nếu bạn chưa kéo file .wav/.mp3 thật vào!",
    highlights: [
      "Tạo sẵn AudioClip bằng toán học ngay trong Awake — bấm Play là có tiếng ngay không lỗi thiếu file",
      "Nhịp tim tự đập nhanh dần (từ 1.1s xuống 0.28s) theo khoảng cách Kẻ Săn Đuổi",
      "Ưu tiên phát file âm thanh thật nếu bạn kéo thả vào Inspector khi làm bản App Store",
    ],
    code: `using UnityEngine;

/// <summary>
/// Quản lý toàn bộ âm thanh kinh dị cho Mê Cung Đền Thờ (gắn lên ShrineAudioManager):
/// - Nếu chưa kéo thả file âm thanh thật, tự tổng hợp sóng âm (AudioClip.Create) một lần trong Awake.
/// - Điều chỉnh tốc độ đập của Tim và tiếng bước chân theo trạng thái Nín Thở / Chạy / Nguy hiểm.
/// </summary>
[DisallowMultipleComponent]
public sealed class ShrineMazeAudioManager : MonoBehaviour
{
    [Header("File âm thanh thật (Để trống sẽ tự tạo bằng code)")]
    [SerializeField] private AudioClip _ambientClip;
    [SerializeField] private AudioClip _heartbeatClip;
    [SerializeField] private AudioClip _footstepClip;
    [SerializeField] private AudioClip _sealBellClip;
    [SerializeField] private AudioClip _boneTrapClip;
    [SerializeField] private AudioClip _oniRoarClip;
    [SerializeField] private AudioClip _blackoutClip;
    [SerializeField] private AudioClip _talismanSaveClip;
    [SerializeField] private AudioClip _jumpscareClip;
    [SerializeField] private AudioClip _victoryClip;

    private const string MasterVolumeKey = "ShrineHorror_Volume";

    private AudioSource _ambientSource;
    private AudioSource _sfxSource;
    private AudioSource _heartSource;

    private float _heartCooldown;
    private float _stepCooldown;
    private float _danger01;
    private bool _isMoving;
    private bool _isSprinting;
    private bool _isStealth;
    private bool _isPaused;

    public float MasterVolume { get; private set; } = 0.85f;

    private void Awake()
    {
        // Khởi tạo 3 kênh AudioSource riêng biệt và khôi phục mức âm lượng đã lưu
        MasterVolume = Mathf.Clamp01(PlayerPrefs.GetFloat(MasterVolumeKey, 0.85f));
        AudioListener.volume = MasterVolume;

        _ambientSource = CreateSource("Horror_AmbientSource", true, 0.28f);
        _heartSource = CreateSource("Horror_HeartSource", false, 0.85f);
        _sfxSource = CreateSource("Horror_SfxSource", false, 0.90f);

        EnsureAllClipsReady();

        if (_ambientClip != null)
        {
            _ambientSource.clip = _ambientClip;
            _ambientSource.Play();
        }
    }

    public void SetMasterVolume(float volume01)
    {
        MasterVolume = Mathf.Clamp01(volume01);
        AudioListener.volume = MasterVolume;
        PlayerPrefs.SetFloat(MasterVolumeKey, MasterVolume);
        PlayerPrefs.Save();
    }

    public void SetAudioPaused(bool paused)
    {
        _isPaused = paused;
        if (_ambientSource == null) return;
        if (paused) _ambientSource.Pause();
        else _ambientSource.UnPause();
    }

    public void UpdatePlayerAudioState(float danger01, bool isMoving, bool isSprinting, bool isStealth)
    {
        _danger01 = Mathf.Clamp01(danger01);
        _isMoving = isMoving;
        _isSprinting = isSprinting;
        _isStealth = isStealth;
    }

    private void Update()
    {
        if (_isPaused || Time.timeScale <= 0f) return;
        float dt = Time.deltaTime;

        // Phát tiếng Tim đập dồn dập hơn khi quái tiến lại sát người chơi
        if (_danger01 > 0.12f && _heartbeatClip != null)
        {
            _heartCooldown -= dt;
            if (_heartCooldown <= 0f)
            {
                _heartSource.pitch = Mathf.Lerp(0.92f, 1.25f, _danger01);
                _heartSource.PlayOneShot(_heartbeatClip, Mathf.Lerp(0.25f, 1.0f, _danger01));
                _heartCooldown = Mathf.Lerp(1.05f, 0.28f, _danger01);
            }
        }

        // Phát tiếng bước chân (tắt tiếng khi đang giữ Nín Thở lén lút)
        if (_isMoving && !_isStealth && _footstepClip != null)
        {
            _stepCooldown -= dt;
            if (_stepCooldown <= 0f)
            {
                _sfxSource.pitch = _isSprinting ? Random.Range(1.05f, 1.2f) : Random.Range(0.85f, 0.98f);
                _sfxSource.PlayOneShot(_footstepClip, _isSprinting ? 0.55f : 0.25f);
                _stepCooldown = _isSprinting ? 0.24f : 0.42f;
            }
        }
    }

    public void PlaySealBroken() => PlayOne(_sealBellClip, 0.95f, 1.0f);
    public void PlayBoneTrap() => PlayOne(_boneTrapClip, 1.0f, 1.0f);
    public void PlayOniRoar() => PlayOne(_oniRoarClip, 0.95f, 0.92f);
    public void PlayBlackoutAlert() => PlayOne(_blackoutClip, 1.0f, 1.0f);
    public void PlayTalismanSave() => PlayOne(_talismanSaveClip, 1.0f, 1.05f);
    public void PlayJumpscare() => PlayOne(_jumpscareClip, 1.0f, 1.0f);
    public void PlayVictory() => PlayOne(_victoryClip, 0.95f, 1.0f);

    private void PlayOne(AudioClip clip, float volume, float pitch)
    {
        if (clip == null || _sfxSource == null) return;
        _sfxSource.pitch = pitch;
        _sfxSource.PlayOneShot(clip, volume);
    }

    private AudioSource CreateSource(string objName, bool loop, float volume)
    {
        GameObject child = new GameObject(objName);
        child.transform.SetParent(transform, false);
        AudioSource src = child.AddComponent<AudioSource>();
        src.loop = loop;
        src.playOnAwake = false;
        src.spatialBlend = 0f;
        src.volume = volume;
        return src;
    }

    private void EnsureAllClipsReady()
    {
        if (_ambientClip == null) _ambientClip = BuildDarkDroneClip();
        if (_heartbeatClip == null) _heartbeatClip = BuildHeartbeatClip();
        if (_footstepClip == null) _footstepClip = BuildSnapOrStepClip(0.08f, 140f, 0.45f);
        if (_boneTrapClip == null) _boneTrapClip = BuildSnapOrStepClip(0.22f, 520f, 0.95f);
        if (_sealBellClip == null) _sealBellClip = BuildBellClip(392f, 1.2f);
        if (_oniRoarClip == null) _oniRoarClip = BuildRoarOrScreechClip(85f, 52f, 0.75f, true);
        if (_blackoutClip == null) _blackoutClip = BuildRoarOrScreechClip(220f, 70f, 0.65f, false);
        if (_talismanSaveClip == null) _talismanSaveClip = BuildBellClip(660f, 0.75f);
        if (_jumpscareClip == null) _jumpscareClip = BuildRoarOrScreechClip(540f, 920f, 0.60f, true);
        if (_victoryClip == null) _victoryClip = BuildBellClip(523f, 0.95f);
    }

    private static AudioClip BuildDarkDroneClip()
    {
        const int sr = 22050;
        const int len = sr * 4;
        float[] data = new float[len];
        for (int i = 0; i < len; i++)
        {
            float t = (float)i / sr;
            float baseHum = Mathf.Sin(t * Mathf.PI * 2f * 46f) * 0.25f + Mathf.Sin(t * Mathf.PI * 2f * 69f) * 0.14f;
            float wind = (Mathf.PerlinNoise(t * 2.4f, 0f) - 0.5f) * 0.22f;
            data[i] = (baseHum + wind) * 0.6f;
        }
        AudioClip clip = AudioClip.Create("Proc_HorrorAmbient", len, 1, sr, false);
        clip.SetData(data, 0);
        return clip;
    }

    private static AudioClip BuildHeartbeatClip()
    {
        const int sr = 22050;
        int len = (int)(sr * 0.38f);
        float[] data = new float[len];
        for (int i = 0; i < len; i++)
        {
            float t = (float)i / sr;
            float env1 = t < 0.14f ? Mathf.Exp(-t * 24f) : 0f;
            float env2 = t >= 0.14f ? Mathf.Exp(-(t - 0.14f) * 28f) * 0.75f : 0f;
            float thump = Mathf.Sin(t * Mathf.PI * 2f * 58f) * (env1 + env2);
            data[i] = Mathf.Clamp(thump * 1.4f, -1f, 1f);
        }
        AudioClip clip = AudioClip.Create("Proc_Heartbeat", len, 1, sr, false);
        clip.SetData(data, 0);
        return clip;
    }

    private static AudioClip BuildSnapOrStepClip(float sec, float freq, float gain)
    {
        const int sr = 22050;
        int len = Mathf.Max(256, (int)(sr * sec));
        float[] data = new float[len];
        for (int i = 0; i < len; i++)
        {
            float t = (float)i / sr;
            float env = Mathf.Exp(-t * (12f / sec));
            float noise = (Mathf.PerlinNoise(t * freq, 3.1f) * 2f - 1f);
            float body = Mathf.Sin(t * Mathf.PI * 2f * freq) * 0.4f;
            data[i] = Mathf.Clamp((noise + body) * env * gain, -1f, 1f);
        }
        AudioClip clip = AudioClip.Create("Proc_Snap", len, 1, sr, false);
        clip.SetData(data, 0);
        return clip;
    }

    private static AudioClip BuildBellClip(float freq, float sec)
    {
        const int sr = 22050;
        int len = (int)(sr * sec);
        float[] data = new float[len];
        for (int i = 0; i < len; i++)
        {
            float t = (float)i / sr;
            float env = Mathf.Exp(-t * 3.4f);
            float bell = Mathf.Sin(t * Mathf.PI * 2f * freq) * 0.55f + Mathf.Sin(t * Mathf.PI * 2f * freq * 1.5f) * 0.30f;
            data[i] = bell * env;
        }
        AudioClip clip = AudioClip.Create("Proc_ShrineBell", len, 1, sr, false);
        clip.SetData(data, 0);
        return clip;
    }

    private static AudioClip BuildRoarOrScreechClip(float fStart, float fEnd, float sec, bool harsh)
    {
        const int sr = 22050;
        int len = (int)(sr * sec);
        float[] data = new float[len];
        for (int i = 0; i < len; i++)
        {
            float p = (float)i / len;
            float t = (float)i / sr;
            float freq = Mathf.Lerp(fStart, fEnd, p);
            float env = Mathf.Sin(p * Mathf.PI);
            float sig = Mathf.Sin(t * Mathf.PI * 2f * freq);
            if (harsh) sig += (Mathf.PerlinNoise(t * 700f, 1f) * 2f - 1f) * 0.65f;
            data[i] = Mathf.Clamp(sig * env * 0.85f, -1f, 1f);
        }
        AudioClip clip = AudioClip.Create("Proc_HorrorFx", len, 1, sr, false);
        clip.SetData(data, 0);
        return clip;
    }
}`,
  },
  {
    id: "tpl-maze-mobile-controls",
    fileName: "ShrineMazeMobileControlsUI.cs",
    title: "4. Điều Khiển Cảm Ứng Kinh Dị (Joystick + Giữ CHẠY + Giữ NÍN THỞ)",
    category: "shrine-maze",
    categoryLabel: "Mê Cung Đền Thờ",
    targetDevices: "Android / iOS · Auto-Built Multi-Touch UI",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Tự động tạo sẵn Joystick bên trái, nút giữ CHẠY (Sprint) và nút giữ NÍN THỞ / TẮT ĐÈN bên phải ngay trên Canvas khi bấm Play, hỗ trợ giữ đa điểm cùng lúc mà không bị dính phím.",
    highlights: [
      "Tự động kiểm tra EventSystem & Canvas, tự tạo 3 nút đẹp rõ chữ ngay lập tức",
      "Hỗ trợ giữ đồng thời Joystick bên trái và nút CHẠY hoặc NÍN THỞ bên phải",
      "Reset sạch đầu vào khi OnDisable để không kẹt chạy khi hiện bảng Jumpscare",
    ],
    code: `using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

/// <summary>
/// Tự động tạo và xử lý bộ nút cảm ứng đa điểm cho Mê Cung Kinh Dị:
/// - Góc dưới trái: Joystick xoay 360 độ mượt mà.
/// - Góc dưới phải: Nút giữ CHẠY (Sprint) và nút giữ NÍN THỞ (Tắt đèn & đi lén).
/// </summary>
[DisallowMultipleComponent]
public sealed class ShrineMazeMobileControlsUI : MonoBehaviour
{
    [Header("Vùng chạm UI (Để trống sẽ tự dựng nút đẹp khi bấm Play)")]
    [SerializeField] private RectTransform _padHitbox;
    [SerializeField] private RectTransform _padKnob;
    [SerializeField] private RectTransform _sprintButtonRect;
    [SerializeField] private RectTransform _breathButtonRect;
    [SerializeField] private float _knobMaxOffset = 68f;
    [Range(0.1f, 0.4f)] [SerializeField] private float _deadZone = 0.15f;
    [SerializeField] private bool _autoCreateMissingUi = true;

    public Vector2 MoveDirection { get; private set; }
    public bool IsSprintHeld { get; private set; }
    public bool IsHoldBreathHeld { get; private set; }

    private JoystickHandler _padHandler;
    private HoldStateHandler _sprintHandler;
    private HoldStateHandler _breathHandler;
    private Sprite _circleSprite;

    private void Awake()
    {
        EnsureEventSystemExists();

        if (_autoCreateMissingUi && (_padHitbox == null || _sprintButtonRect == null || _breathButtonRect == null))
        {
            // Tự động dựng Joystick và 2 nút hành động nếu người dùng chưa gán sẵn trên Canvas
            EnsureAutoControlsUi();
        }

        if (_padHitbox != null)
        {
            _padHandler = _padHitbox.GetComponent<JoystickHandler>() ?? _padHitbox.gameObject.AddComponent<JoystickHandler>();
            _padHandler.Bind(this, _padHitbox, _padKnob, _knobMaxOffset, _deadZone);
        }

        if (_sprintButtonRect != null)
        {
            _sprintHandler = _sprintButtonRect.GetComponent<HoldStateHandler>() ?? _sprintButtonRect.gameObject.AddComponent<HoldStateHandler>();
            _sprintHandler.Bind(this, _sprintButtonRect, true);
        }

        if (_breathButtonRect != null)
        {
            _breathHandler = _breathButtonRect.GetComponent<HoldStateHandler>() ?? _breathButtonRect.gameObject.AddComponent<HoldStateHandler>();
            _breathHandler.Bind(this, _breathButtonRect, false);
        }
    }

    private void OnDisable()
    {
        // Giải phóng toàn bộ trạng thái cảm ứng khi ẩn UI tránh kẹt hướng chạy
        MoveDirection = Vector2.zero;
        IsSprintHeld = false;
        IsHoldBreathHeld = false;
        if (_padHandler != null) _padHandler.ResetVisual();
        if (_sprintHandler != null) _sprintHandler.ResetVisual();
        if (_breathHandler != null) _breathHandler.ResetVisual();
    }

    internal void SetMoveDirection(Vector2 dir) => MoveDirection = dir;
    internal void SetHoldState(bool isSprintBtn, bool held)
    {
        if (isSprintBtn) IsSprintHeld = held;
        else IsHoldBreathHeld = held;
    }

    private static void EnsureEventSystemExists()
    {
        if (FindFirstObjectByType<EventSystem>() != null) return;
        GameObject es = new GameObject("EventSystem", typeof(EventSystem), typeof(StandaloneInputModule));
        DontDestroyOnLoad(es);
    }

    private void EnsureAutoControlsUi()
    {
        Canvas canvas = GetComponent<Canvas>() ?? GetComponentInParent<Canvas>() ?? FindFirstObjectByType<Canvas>();
        if (canvas == null)
        {
            GameObject cObj = new GameObject("Auto_HorrorMazeCanvas");
            canvas = cObj.AddComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            CanvasScaler scaler = cObj.AddComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(1080f, 1920f);
            scaler.matchWidthOrHeight = 0.5f;
            cObj.AddComponent<GraphicRaycaster>();
        }

        // Tạo sprite tròn mềm một lần để tái sử dụng cho Joystick và hai nút hành động
        if (_circleSprite == null) _circleSprite = CreateCircleSprite();
        Transform root = canvas.transform;

        if (_padHitbox == null)
        {
            GameObject pad = new GameObject("Auto_HorrorJoystick", typeof(RectTransform), typeof(Image));
            pad.transform.SetParent(root, false);
            _padHitbox = pad.GetComponent<RectTransform>();
            _padHitbox.anchorMin = Vector2.zero;
            _padHitbox.anchorMax = Vector2.zero;
            _padHitbox.pivot = new Vector2(0.5f, 0.5f);
            _padHitbox.anchoredPosition = new Vector2(175f, 185f);
            _padHitbox.sizeDelta = new Vector2(245f, 245f);
            Image padImg = pad.GetComponent<Image>();
            padImg.sprite = _circleSprite;
            padImg.color = new Color(0.08f, 0.10f, 0.15f, 0.52f);

            GameObject knob = new GameObject("Auto_HorrorKnob", typeof(RectTransform), typeof(Image));
            knob.transform.SetParent(_padHitbox, false);
            _padKnob = knob.GetComponent<RectTransform>();
            _padKnob.anchorMin = new Vector2(0.5f, 0.5f);
            _padKnob.anchorMax = new Vector2(0.5f, 0.5f);
            _padKnob.sizeDelta = new Vector2(92f, 92f);
            Image knobImg = knob.GetComponent<Image>();
            knobImg.sprite = _circleSprite;
            knobImg.color = new Color(0.95f, 0.88f, 0.72f, 0.88f);
            knobImg.raycastTarget = false;
        }

        Font uiFont = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
        if (_sprintButtonRect == null)
        {
            _sprintButtonRect = CreateButton("Auto_BtnSprint", root, uiFont, "RUN", new Vector2(-145f, 170f), 156f, new Color(0.14f, 0.58f, 0.48f, 0.90f));
        }
        if (_breathButtonRect == null)
        {
            _breathButtonRect = CreateButton("Auto_BtnHoldBreath", root, uiFont, "HIDE", new Vector2(-325f, 145f), 146f, new Color(0.22f, 0.36f, 0.68f, 0.92f));
        }
    }

    private RectTransform CreateButton(string name, Transform parent, Font font, string label, Vector2 pos, float size, Color bg)
    {
        GameObject obj = new GameObject(name, typeof(RectTransform), typeof(Image));
        obj.transform.SetParent(parent, false);
        RectTransform rt = obj.GetComponent<RectTransform>();
        rt.anchorMin = new Vector2(1f, 0f);
        rt.anchorMax = new Vector2(1f, 0f);
        rt.pivot = new Vector2(0.5f, 0.5f);
        rt.anchoredPosition = pos;
        rt.sizeDelta = new Vector2(size, size);

        Image img = obj.GetComponent<Image>();
        img.sprite = _circleSprite;
        img.color = bg;
        img.raycastTarget = true;

        GameObject txtObj = new GameObject("Label", typeof(RectTransform), typeof(Text));
        txtObj.transform.SetParent(rt, false);
        RectTransform trt = txtObj.GetComponent<RectTransform>();
        trt.anchorMin = Vector2.zero;
        trt.anchorMax = Vector2.one;
        trt.offsetMin = Vector2.zero;
        trt.offsetMax = Vector2.zero;

        Text t = txtObj.GetComponent<Text>();
        if (font != null) t.font = font;
        t.text = label;
        t.fontSize = 25;
        t.fontStyle = FontStyle.Bold;
        t.alignment = TextAnchor.MiddleCenter;
        t.color = Color.white;
        t.raycastTarget = false;
        return rt;
    }

    private static Sprite CreateCircleSprite()
    {
        const int size = 64;
        Texture2D tex = new Texture2D(size, size, TextureFormat.RGBA32, false);
        Color32[] pixels = new Color32[size * size];
        float c = (size - 1) * 0.5f;
        float r = c - 1f;
        for (int y = 0; y < size; y++)
        {
            for (int x = 0; x < size; x++)
            {
                float a = Mathf.Clamp01(r - Mathf.Sqrt((x - c) * (x - c) + (y - c) * (y - c)) + 1f);
                pixels[y * size + x] = new Color32(255, 255, 255, (byte)Mathf.RoundToInt(a * 255f));
            }
        }
        tex.SetPixels32(pixels);
        tex.Apply(false, true);
        return Sprite.Create(tex, new Rect(0f, 0f, size, size), new Vector2(0.5f, 0.5f), 100f);
    }

    private sealed class JoystickHandler : MonoBehaviour, IPointerDownHandler, IDragHandler, IPointerUpHandler
    {
        private ShrineMazeMobileControlsUI _owner;
        private RectTransform _pad;
        private RectTransform _knob;
        private float _maxOff;
        private float _dz;
        private int _pointerId = int.MinValue;

        public void Bind(ShrineMazeMobileControlsUI owner, RectTransform pad, RectTransform knob, float maxOff, float dz)
        {
            _owner = owner; _pad = pad; _knob = knob; _maxOff = maxOff; _dz = dz;
        }

        public void OnPointerDown(PointerEventData e) { if (_pointerId == int.MinValue) { _pointerId = e.pointerId; UpdateStick(e); } }
        public void OnDrag(PointerEventData e) { if (e.pointerId == _pointerId) UpdateStick(e); }
        public void OnPointerUp(PointerEventData e) { if (e.pointerId == _pointerId) ResetVisual(); }

        public void ResetVisual()
        {
            _pointerId = int.MinValue;
            if (_owner != null) _owner.SetMoveDirection(Vector2.zero);
            if (_knob != null) _knob.anchoredPosition = Vector2.zero;
        }

        private void UpdateStick(PointerEventData e)
        {
            if (_pad == null || _owner == null) return;
            if (!RectTransformUtility.ScreenPointToLocalPointInRectangle(_pad, e.position, e.pressEventCamera, out Vector2 lp)) return;
            Vector2 clamped = Vector2.ClampMagnitude(lp, _maxOff);
            if (_knob != null) _knob.anchoredPosition = clamped;
            Vector2 norm = clamped / Mathf.Max(1f, _maxOff);
            _owner.SetMoveDirection(norm.sqrMagnitude < _dz * _dz ? Vector2.zero : norm);
        }
    }

    private sealed class HoldStateHandler : MonoBehaviour, IPointerDownHandler, IPointerUpHandler
    {
        private ShrineMazeMobileControlsUI _owner;
        private RectTransform _rt;
        private bool _isSprint;
        private int _pointerId = int.MinValue;

        public void Bind(ShrineMazeMobileControlsUI owner, RectTransform rt, bool isSprint)
        {
            _owner = owner; _rt = rt; _isSprint = isSprint;
        }

        public void OnPointerDown(PointerEventData e)
        {
            if (_pointerId != int.MinValue) return;
            _pointerId = e.pointerId;
            if (_rt != null) _rt.localScale = Vector3.one * 0.90f;
            if (_owner != null) _owner.SetHoldState(_isSprint, true);
        }

        public void OnPointerUp(PointerEventData e) { if (e.pointerId == _pointerId) ResetVisual(); }

        public void ResetVisual()
        {
            _pointerId = int.MinValue;
            if (_rt != null) _rt.localScale = Vector3.one;
            if (_owner != null) _owner.SetHoldState(_isSprint, false);
        }
    }
}`,
  },
  {
    id: "tpl-maze-player",
    fileName: "ShrineMazePlayerController.cs",
    title: "5. Người Chơi Sinh Tồn (Nín Thở, Dầu Đèn, Bùa Thế Mạng & Chiếu Đèn)",
    category: "shrine-maze",
    categoryLabel: "Mê Cung Đền Thờ",
    targetDevices: "Android / iOS · Zero-GC Stealth Survival",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Điều khiển nhân vật trốn chạy - lén lút - nín thở: quản lý Thể lực (Chạy), Hơi Thở (Nín thở quá hạn sẽ thở hổn hển lộ vị trí!), Dầu Đèn cạn dần, Bùa Thế Mạng đẩy lùi quái, và kiểm tra tia đèn rọi trúng Bóng Ma.",
    highlights: [
      "Giữ NÍN THỞ để tàng hình trước Oni & đi êm qua Bẫy Xương, nhưng cạn hơi sẽ thở dốc ầm ĩ!",
      "Hỗ trợ lá Bùa Thế Mạng (Talisman) cứu chết gang tấc một lần mỗi khi nhặt tại Đền",
      "Chiếu tia đèn pin nón phía trước mặt để đóng băng Minion Bóng Ma Tượng Đá",
    ],
    code: `using UnityEngine;

/// <summary>
/// Bộ điều khiển nhân vật sinh tồn kinh dị trong Mê Cung Đền Thờ:
/// - Quản lý Thể lực chạy nhanh, thanh Hơi thở khi giữ Nín Thở (hết hơi sẽ hít thở cực to),
///   và thanh Dầu Đèn cạn dần khi soi đèn pin nón.
/// - Có hàm IsShiningBeamOnTarget dùng cho AI Bóng Ma Tượng Đá (đứng im khi bị rọi đèn).
/// </summary>
[DisallowMultipleComponent]
[RequireComponent(typeof(CharacterController))]
public sealed class ShrineMazePlayerController : MonoBehaviour
{
    private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");

    [Header("Tham chiếu hệ thống")]
    [SerializeField] private ShrineMazeMobileControlsUI _controls;
    [SerializeField] private ShrineMazeDirector _director;
    [SerializeField] private Transform _visualRoot;
    [SerializeField] private Renderer _playerRenderer;

    [Header("Tốc độ & Sinh tồn (Chạy / Nín Thở / Dầu Đèn)")]
    [SerializeField] private float _walkSpeed = 5.5f;
    [SerializeField] private float _sprintSpeed = 8.6f;
    [SerializeField] private float _stealthSpeed = 3.6f;
    [SerializeField] private int _startingHealth = 2;
    [SerializeField] private float _maxStamina = 100f;
    [SerializeField] private float _maxBreathSeconds = 7.5f;
    [SerializeField] private float _maxFuelSeconds = 55f;

    [Header("Bán kính Phát hiện (Tiếng động & Ánh đèn)")]
    [SerializeField] private float _walkNoiseRadius = 4.6f;
    [SerializeField] private float _sprintNoiseRadius = 13.5f;
    [SerializeField] private float _gaspNoiseRadius = 16.0f;

    private CharacterController _controller;
    private Transform _cachedTransform;
    private MaterialPropertyBlock _mpb;
    private Vector3 _visualRestPos;

    private float _stamina;
    private float _breath;
    private float _fuel;
    private float _gaspLockTimer;
    private float _witchCurseTimer;
    private float _invulnTimer;
    private float _externalNoiseRadius;
    private float _externalNoiseTimer;
    private float _waddleTimer;
    private bool _isInitialized;

    public bool IsAlive { get; private set; } = true;
    public int Health { get; private set; } = 2;
    public bool IsHoldingBreath { get; private set; }
    public bool IsMoving { get; private set; }
    public bool IsSprinting { get; private set; }
    public bool IsWitchCursed => _witchCurseTimer > 0f;
    public bool IsInvulnerable => _invulnTimer > 0f;
    public bool HasTalismanShield { get; private set; }

    public float StaminaRatio => _stamina / Mathf.Max(1f, _maxStamina);
    public float BreathRatio => _breath / Mathf.Max(0.5f, _maxBreathSeconds);
    public float FuelRatio => _fuel / Mathf.Max(1f, _maxFuelSeconds);
    public float CurrentNoiseRadius { get; private set; }
    public float CurrentLightDetectRadius => (IsHoldingBreath || _witchCurseTimer > 0f || _fuel <= 0.05f) ? 0f : 14.5f;
    public Vector3 MoveVelocityDir { get; private set; }

    private void Awake()
    {
        EnsureInitialized();
    }

    private void EnsureInitialized()
    {
        if (_isInitialized) return;
        _isInitialized = true;
        // Lưu tham chiếu một lần để không tạo GC trong vòng lặp khung hình (chạy an toàn cả khi object bật trễ)
        _controller = GetComponent<CharacterController>();
        _cachedTransform = transform;
        _mpb = new MaterialPropertyBlock();
        if (_visualRoot != null) _visualRestPos = _visualRoot.localPosition;
        if (_controls == null) _controls = FindFirstObjectByType<ShrineMazeMobileControlsUI>();
        if (_director == null) _director = FindFirstObjectByType<ShrineMazeDirector>();
    }

    public void ResetForNewFloor(Vector3 startPos, bool keepTalisman)
    {
        EnsureInitialized();
        if (!gameObject.activeSelf) gameObject.SetActive(true);
        if (_controller != null) _controller.enabled = false;
        _cachedTransform.position = startPos;
        if (_controller != null) _controller.enabled = true;

        Health = Mathf.Max(1, _startingHealth);
        _stamina = _maxStamina;
        _breath = _maxBreathSeconds;
        _fuel = _maxFuelSeconds;
        _gaspLockTimer = 0f;
        _witchCurseTimer = 0f;
        _invulnTimer = 2.5f;
        _externalNoiseTimer = 0f;
        HasTalismanShield = keepTalisman;
        IsAlive = true;
        MoveVelocityDir = Vector3.zero;
        ApplyTint(Color.white);
    }

    public void GrantTalisman() => HasTalismanShield = true;

    public void RefillFuel(float percent01)
    {
        _fuel = Mathf.Min(_maxFuelSeconds, _fuel + _maxFuelSeconds * percent01);
    }

    public void ApplyWitchCurse(float seconds)
    {
        _witchCurseTimer = Mathf.Max(_witchCurseTimer, seconds);
    }

    public void EmitLoudNoise(float radius, float duration)
    {
        _externalNoiseRadius = Mathf.Max(_externalNoiseRadius, radius);
        _externalNoiseTimer = Mathf.Max(_externalNoiseTimer, duration);
    }

    public bool TryConsumeCaughtByStalker(Vector3 attackerPos)
    {
        if (!IsAlive || _invulnTimer > 0f) return false;

        // 1. Nếu còn Bùa Thế Mạng -> Đẩy lùi quái, cho 2.8 giây bất tử chạy thoát!
        if (HasTalismanShield)
        {
            HasTalismanShield = false;
            _invulnTimer = 2.8f;
            if (_director != null) _director.NotifyTalismanSaved(attackerPos);
            return false;
        }

        // 2. Nếu còn nhiều hơn 1 Máu -> Mất 1 tim, đẩy lùi quái để người chơi kịp chạy thoát
        if (Health > 1)
        {
            Health--;
            _invulnTimer = 2.8f;
            if (_director != null) _director.NotifyHitSurvived(attackerPos, Health);
            return false;
        }

        Health = 0;
        IsAlive = false;
        MoveVelocityDir = Vector3.zero;
        if (_director != null) _director.NotifyPlayerCaught(attackerPos);
        return true;
    }

    /// <summary>
    /// Kiểm tra xem tia Đèn Pin Nón phía trước của người chơi có đang rọi trúng quái không.
    /// </summary>
    public bool IsShiningBeamOnTarget(Vector3 targetPos, float maxDist, LayerMask wallMask)
    {
        if (IsHoldingBreath || _witchCurseTimer > 0f || _fuel <= 0.05f) return false;
        Vector3 toTarget = targetPos - _cachedTransform.position;
        toTarget.y = 0f;
        float sqr = toTarget.sqrMagnitude;
        if (sqr > maxDist * maxDist || sqr < 0.01f) return false;

        float dot = Vector3.Dot(_cachedTransform.forward, toTarget.normalized);
        if (dot < 0.65f) return false;

        return !Physics.Linecast(_cachedTransform.position + Vector3.up * 0.45f, targetPos + Vector3.up * 0.45f, wallMask, QueryTriggerInteraction.Ignore);
    }

    private void Update()
    {
        if (!IsAlive) return;

        float dt = Time.deltaTime;
        if (_invulnTimer > 0f) _invulnTimer -= dt;
        if (_witchCurseTimer > 0f) _witchCurseTimer -= dt;
        if (_externalNoiseTimer > 0f) _externalNoiseTimer -= dt; else _externalNoiseRadius = 0f;

        // Nếu vừa hết hơi nín thở -> Khựng lại hít thở mạnh phát tiếng cực lớn!
        if (_gaspLockTimer > 0f)
        {
            _gaspLockTimer -= dt;
            IsMoving = false;
            IsSprinting = false;
            IsHoldingBreath = false;
            CurrentNoiseRadius = _gaspNoiseRadius;
            return;
        }

        Vector2 moveInput = ReadMoveInput();
        bool wantsHoldBreath = ReadHoldBreath();
        bool wantsSprint = !wantsHoldBreath && ReadSprintHeld() && moveInput.sqrMagnitude > 0.05f && _stamina > 3f;

        // Xử lý NÍN THỞ & hồi/tiêu hao Hơi thở
        IsHoldingBreath = wantsHoldBreath;
        if (IsHoldingBreath)
        {
            _breath -= dt;
            ApplyTint(new Color(0.50f, 0.68f, 0.95f, 1f));
            if (_breath <= 0f)
            {
                _breath = 0.4f;
                _gaspLockTimer = 0.9f;
                IsHoldingBreath = false;
                EmitLoudNoise(_gaspNoiseRadius, 1.0f);
                return;
            }
        }
        else
        {
            _breath = Mathf.Min(_maxBreathSeconds, _breath + dt * 1.35f);
            ApplyTint(_witchCurseTimer > 0f ? new Color(0.75f, 0.35f, 0.95f, 1f) : Color.white);
            if (_fuel > 0f) _fuel = Mathf.Max(0f, _fuel - dt);
        }

        // Xử lý Thể lực chạy nhanh
        IsSprinting = wantsSprint;
        if (IsSprinting) _stamina = Mathf.Max(0f, _stamina - 28f * dt);
        else _stamina = Mathf.Min(_maxStamina, _stamina + 18f * dt);

        float speed = IsSprinting ? _sprintSpeed : (IsHoldingBreath ? _stealthSpeed : _walkSpeed);
        Vector3 moveDir = new Vector3(moveInput.x, 0f, moveInput.y);
        if (moveDir.sqrMagnitude > 1f) moveDir.Normalize();

        Vector3 motion = moveDir * (speed * dt);
        motion.y = -4f * dt;
        if (_controller != null && _controller.enabled && gameObject.activeInHierarchy)
        {
            _controller.Move(motion);
        }

        IsMoving = moveDir.sqrMagnitude > 0.01f;
        MoveVelocityDir = IsMoving ? moveDir.normalized : Vector3.zero;

        float footNoise = (!IsMoving || IsHoldingBreath) ? 0f : (IsSprinting ? _sprintNoiseRadius : _walkNoiseRadius);
        CurrentNoiseRadius = Mathf.Max(footNoise, _externalNoiseRadius);

        UpdateAnimation(dt);
    }

    private void UpdateAnimation(float dt)
    {
        if (IsMoving)
        {
            Quaternion targetRot = Quaternion.LookRotation(MoveVelocityDir, Vector3.up);
            _cachedTransform.rotation = Quaternion.Slerp(_cachedTransform.rotation, targetRot, 14f * dt);
            _waddleTimer += dt * (IsSprinting ? 17f : (IsHoldingBreath ? 6f : 11f));
            if (_visualRoot != null)
            {
                _visualRoot.localRotation = Quaternion.Euler(0f, 0f, Mathf.Sin(_waddleTimer) * (IsHoldingBreath ? 3f : 8f));
                _visualRoot.localPosition = _visualRestPos + new Vector3(0f, Mathf.Abs(Mathf.Sin(_waddleTimer)) * 0.08f, 0f);
            }
        }
        else if (_visualRoot != null)
        {
            _visualRoot.localRotation = Quaternion.Slerp(_visualRoot.localRotation, Quaternion.identity, 12f * dt);
            _visualRoot.localPosition = Vector3.Lerp(_visualRoot.localPosition, _visualRestPos, 12f * dt);
        }
    }

    private Vector2 ReadMoveInput()
    {
        if (_controls != null && _controls.MoveDirection.sqrMagnitude > 0.01f) return _controls.MoveDirection;
#if ENABLE_LEGACY_INPUT_MANAGER
        float h = Input.GetAxisRaw("Horizontal");
        float v = Input.GetAxisRaw("Vertical");
        if (Mathf.Abs(h) > 0.1f || Mathf.Abs(v) > 0.1f) return new Vector2(h, v).normalized;
#endif
        return Vector2.zero;
    }

    private bool ReadSprintHeld()
    {
        if (_controls != null && _controls.IsSprintHeld) return true;
#if ENABLE_LEGACY_INPUT_MANAGER
        return Input.GetKey(KeyCode.LeftShift) || Input.GetKey(KeyCode.RightShift);
#else
        return false;
#endif
    }

    private bool ReadHoldBreath()
    {
        if (_controls != null && _controls.IsHoldBreathHeld) return true;
#if ENABLE_LEGACY_INPUT_MANAGER
        return Input.GetKey(KeyCode.F) || Input.GetKey(KeyCode.Space);
#else
        return false;
#endif
    }

    private void ApplyTint(Color color)
    {
        if (_playerRenderer == null) return;
        _mpb.SetColor(BaseColorId, color);
        _playerRenderer.SetPropertyBlock(_mpb);
    }
}`,
  },
  {
    id: "tpl-maze-stalker",
    fileName: "ShrineStalkerAI.cs",
    title: "6. AI 3 Nỗi Sợ (Oni Húc Thẳng, Bóng Ma Tượng Đá & Phù Thủy Tắt Đèn)",
    category: "shrine-maze",
    categoryLabel: "Mê Cung Đền Thờ",
    targetDevices: "Android / iOS · Role-Based Horror AI",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Phân 3 vai trò kinh dị khác nhau cho Boss_OniGuardian (Mù nhưng nghe tiếng là húc cực nhanh), Minion_1..4 (Bóng Ma đứng im khi bị rọi đèn pin, lao tới khi quay lưng) và ShrineWitch (Soi thấy đèn sẽ nguyền tắt đèn 2.5s), kèm cặp mắt đỏ phát sáng trong bóng tối.",
    highlights: [
      "Tự gắn 2 đốm mắt đỏ rực phát sáng để nhìn thấy quái trôi qua trong sự kiện Tắt Đèn 5s",
      "Mỗi quái một chiến thuật đối phó riêng, tăng kịch tính & tránh cảm giác game lặp 4.3",
      "Dẫn đường vòng qua tường mê cung bằng BFS Zero-GC + MaterialPropertyBlock",
    ],
    code: `using UnityEngine;

public enum StalkerHorrorRole
{
    OniBlindCharger = 0, // Boss_OniGuardian: Mù ánh sáng, nghe tiếng là húc tốc độ cao
    WeepingShadow = 1,   // Minion_1..4: Bị đèn rọi trúng thì đứng im, quay lưng sẽ lao tới
    WitchLightCurse = 2, // ShrineWitch: Canh Đền, thấy đèn sẽ nguyền tắt đèn 2.5s & hú Oni
}

public enum StalkerAlertState
{
    Patrol = 0,
    Investigate = 1,
    Chase = 2,
}

/// <summary>
/// AI Kẻ Săn Đuổi phân vai kinh dị (gắn lên Boss_OniGuardian, ShrineWitch, Minion_1..4):
/// - Tự tạo cặp mắt đỏ phát sáng để người chơi thấy lờ mờ trong Giờ Câm Lặng tối đen.
/// - Dùng BFS Zero-GC bám đuổi qua hành lang mê cung không kẹt tường.
/// </summary>
[DisallowMultipleComponent]
[RequireComponent(typeof(CharacterController))]
public sealed class ShrineStalkerAI : MonoBehaviour
{
    private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
    private static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");

    [Header("Vai trò Kinh Dị & Lớp tường cản")]
    [SerializeField] private StalkerHorrorRole _role = StalkerHorrorRole.WeepingShadow;
    [SerializeField] private Renderer _stalkerRenderer;
    [SerializeField] private Transform _visualRoot;
    [SerializeField] private LayerMask _wallMask;

    [Header("Thông số Di chuyển & Săn đuổi")]
    [SerializeField] private float _patrolSpeed = 2.1f;
    [SerializeField] private float _chaseSpeed = 4.2f;
    [SerializeField] private float _oniChargeSpeed = 6.6f;
    [SerializeField] private float _catchRadius = 1.0f;

    private CharacterController _controller;
    private Transform _cachedTransform;
    private MaterialPropertyBlock _mpb;

    private ShrineMazeGenerator _maze;
    private ShrineMazePlayerController _player;
    private Transform _playerTransform;
    private ShrineMazeAudioManager _audio;

    private StalkerAlertState _state;
    private Vector2Int _goalCell;
    private Vector3 _nextWorldPos;
    private Vector3 _lastProgressPos;
    private float _repathTimer;
    private float _memoryTimer;
    private float _stunTimer;
    private float _oniChargeTimer;
    private float _witchCurseCooldown;
    private float _stuckTimer;
    private float _wanderCooldown;
    private float _floorBonus;
    private float _waddle;
    private bool _isCrimsonEnraged;
    private bool _isInitialized;

    public StalkerAlertState AlertState => _state;
    public bool IsActive { get; private set; }

    private void Awake()
    {
        EnsureInitialized();
    }

    private void EnsureInitialized()
    {
        if (_isInitialized) return;
        _isInitialized = true;
        // Cache toàn bộ tham chiếu (hỗ trợ cả trường hợp quái bị tắt sẵn trước khi Start chạy)
        _controller = GetComponent<CharacterController>();
        _cachedTransform = transform;
        _mpb = new MaterialPropertyBlock();
        _audio = FindFirstObjectByType<ShrineMazeAudioManager>();
        CreateGlowingRedEyes();
    }

    public void ActivateStalker(Vector3 spawnPos, int floorNumber, ShrineMazeGenerator maze, ShrineMazePlayerController player)
    {
        EnsureInitialized();
        if (_controller != null) _controller.enabled = false;
        _cachedTransform.position = spawnPos;
        if (!gameObject.activeSelf) gameObject.SetActive(true);
        if (_controller != null) _controller.enabled = true;

        _maze = maze;
        _player = player;
        _playerTransform = player != null ? player.transform : null;
        _floorBonus = Mathf.Min(1.5f, (floorNumber - 1) * 0.16f);
        _state = StalkerAlertState.Patrol;
        _memoryTimer = 0f;
        _stunTimer = 0f;
        _oniChargeTimer = 0f;
        _stuckTimer = 0f;
        _wanderCooldown = 0f;
        _lastProgressPos = spawnPos;
        _isCrimsonEnraged = false;
        _repathTimer = 0f;
        IsActive = true;

        PickNextPatrolCell(false);
        _nextWorldPos = _maze.GridToWorld(_goalCell.x, _goalCell.y, spawnPos.y);
        ApplyStateColor(new Color(0.58f, 0.35f, 0.85f, 1f));
    }

    public void DeactivateStalker()
    {
        IsActive = false;
        gameObject.SetActive(false);
    }

    public void AlertToWorldPoint(Vector3 worldPos, bool triggerOniCharge)
    {
        if (!IsActive || _maze == null) return;
        _goalCell = _maze.WorldToGrid(worldPos);
        _memoryTimer = 5.5f;
        _repathTimer = 0f;
        _stuckTimer = 0f;
        SetState(triggerOniCharge ? StalkerAlertState.Chase : StalkerAlertState.Investigate);
        if (_role == StalkerHorrorRole.OniBlindCharger && triggerOniCharge)
        {
            _oniChargeTimer = 2.4f;
            if (_audio != null) _audio.PlayOniRoar();
        }
    }

    public void SetCrimsonEnraged(bool enraged)
    {
        _isCrimsonEnraged = enraged;
    }

    public void StunKnockback(float seconds)
    {
        // Sau khi bị đẩy lùi/choáng -> quên mục tiêu và chọn hướng tuần hành xa người chơi
        _stunTimer = Mathf.Max(_stunTimer, seconds);
        _oniChargeTimer = 0f;
        _memoryTimer = 0f;
        _stuckTimer = 0f;
        _wanderCooldown = 4.5f;
        _repathTimer = 0f;
        SetState(StalkerAlertState.Patrol);
        if (_maze != null) PickNextPatrolCell(true);
    }

    private void Update()
    {
        if (!IsActive || _maze == null || _player == null || !_player.IsAlive) return;

        float dt = Time.deltaTime;
        if (_witchCurseCooldown > 0f) _witchCurseCooldown -= dt;
        if (_wanderCooldown > 0f) _wanderCooldown -= dt;
        if (_stunTimer > 0f) { _stunTimer -= dt; return; }
        if (_oniChargeTimer > 0f) _oniChargeTimer -= dt;

        // Minion Bóng Ma Tượng Đá: Bị đèn pin rọi trúng mặt thì ĐỨNG IM bất động!
        if (_role == StalkerHorrorRole.WeepingShadow && _player.IsShiningBeamOnTarget(_cachedTransform.position, 13f, _wallMask))
        {
            _lastProgressPos = _cachedTransform.position;
            _stuckTimer = 0f;
            ApplyStateColor(new Color(0.75f, 0.82f, 0.95f, 1f));
            return;
        }

        EvaluateSenses(dt);
        if (!IsActive || !_player.IsAlive || !gameObject.activeInHierarchy || _controller == null || !_controller.enabled) return;
        FollowBfsPath(dt);
    }

    private void EvaluateSenses(float dt)
    {
        Vector3 myPos = _cachedTransform.position;
        Vector3 playerPos = _playerTransform.position;
        Vector3 diff = playerPos - myPos;
        diff.y = 0f;
        float distSqr = diff.sqrMagnitude;
        bool playerHiding = _player.IsHoldingBreath;

        // 1. Chạm bắt người chơi (nếu vừa dùng Bùa/mất tim thì bỏ đi ngay, không đứng canh)
        if (distSqr <= _catchRadius * _catchRadius)
        {
            _player.TryConsumeCaughtByStalker(myPos);
            if (_player.IsInvulnerable)
            {
                _oniChargeTimer = 0f;
                _memoryTimer = 0f;
                _wanderCooldown = 4.5f;
                _repathTimer = 0f;
                SetState(StalkerAlertState.Patrol);
                PickNextPatrolCell(true);
            }
            return;
        }

        // Nếu người chơi đang giữ nút HIDE (nín thở) và không gây tiếng động lớn -> mất dấu nhanh & lảng đi chỗ khác!
        if (playerHiding && _player.CurrentNoiseRadius < 5f)
        {
            _oniChargeTimer = 0f;
            if (_state == StalkerAlertState.Chase)
            {
                SetState(StalkerAlertState.Investigate);
                _memoryTimer = Mathf.Min(_memoryTimer, 0.7f);
            }
            if (_state != StalkerAlertState.Patrol)
            {
                _memoryTimer -= dt * 2.2f;
                if (_memoryTimer <= 0f)
                {
                    _wanderCooldown = 5.0f;
                    _repathTimer = 0f;
                    SetState(StalkerAlertState.Patrol);
                    PickNextPatrolCell(true);
                }
            }
            return;
        }

        // 2. Xử lý giác quan theo từng vai trò quái
        if (_role != StalkerHorrorRole.OniBlindCharger)
        {
            float sight = _player.CurrentLightDetectRadius;
            if (sight > 0.05f && distSqr <= sight * sight && !Physics.Linecast(myPos + Vector3.up * 0.45f, playerPos + Vector3.up * 0.45f, _wallMask, QueryTriggerInteraction.Ignore))
            {
                if (_role == StalkerHorrorRole.WitchLightCurse && _witchCurseCooldown <= 0f)
                {
                    // Phù Thủy dập tắt đèn người chơi 2.5s và gọi Oni tới
                    _player.ApplyWitchCurse(2.5f);
                    _player.EmitLoudNoise(14f, 0.6f);
                    _witchCurseCooldown = 7f;
                }
                SetState(StalkerAlertState.Chase);
                _goalCell = _maze.WorldToGrid(playerPos);
                _memoryTimer = 4.5f;
                return;
            }
        }

        // 3. Nghe tiếng bước chân chạy, tiếng bẫy xương RẮC, hoặc tiếng thở dốc
        float noiseRange = _player.CurrentNoiseRadius;
        if (noiseRange > 0.05f && distSqr <= noiseRange * noiseRange)
        {
            bool loudNoise = noiseRange >= 10f;
            if (_role == StalkerHorrorRole.OniBlindCharger && loudNoise && _oniChargeTimer <= 0f)
            {
                _oniChargeTimer = 2.2f;
                if (_audio != null) _audio.PlayOniRoar();
            }
            SetState(loudNoise ? StalkerAlertState.Chase : StalkerAlertState.Investigate);
            _goalCell = _maze.WorldToGrid(playerPos);
            _memoryTimer = 4.5f;
            return;
        }

        // 4. Trong Pha 2 Huyết Nguyệt, quái định kỳ hướng về khu vực người chơi (dừng khi người chơi nín thở)
        if (_isCrimsonEnraged && _state == StalkerAlertState.Patrol && !playerHiding && _wanderCooldown <= 0f)
        {
            SetState(StalkerAlertState.Investigate);
            _goalCell = _maze.WorldToGrid(playerPos);
            _memoryTimer = 3.0f;
            _wanderCooldown = 6.5f;
            return;
        }

        if (_state != StalkerAlertState.Patrol)
        {
            _memoryTimer -= dt;
            if (_memoryTimer <= 0f)
            {
                _wanderCooldown = 4.0f;
                _repathTimer = 0f;
                SetState(StalkerAlertState.Patrol);
                PickNextPatrolCell(false);
            }
        }
    }

    private void FollowBfsPath(float dt)
    {
        // Phát hiện kẹt vị trí: nếu đứng im tại chỗ quá 0.85s -> buộc đổi điểm tuần hành xa hơn
        Vector3 movedDelta = _cachedTransform.position - _lastProgressPos;
        movedDelta.y = 0f;
        if (movedDelta.sqrMagnitude >= 0.30f * 0.30f)
        {
            _lastProgressPos = _cachedTransform.position;
            _stuckTimer = 0f;
        }
        else
        {
            _stuckTimer += dt;
            if (_stuckTimer >= 0.85f)
            {
                _stuckTimer = 0f;
                _lastProgressPos = _cachedTransform.position;
                _memoryTimer = 0f;
                _repathTimer = 0f;
                _wanderCooldown = 4.5f;
                SetState(StalkerAlertState.Patrol);
                PickNextPatrolCell(true);
            }
        }

        _repathTimer -= dt;
        Vector2Int myCell = _maze.WorldToGrid(_cachedTransform.position);

        if (myCell == _goalCell)
        {
            if (_state == StalkerAlertState.Patrol)
            {
                PickNextPatrolCell(_player.IsHoldingBreath);
                _repathTimer = 0f;
            }
            else if (_memoryTimer < 4.2f)
            {
                // Đã tới điểm nghi ngờ mà không nghe/thấy gì mới -> lảng sang hành lang khác
                _memoryTimer = 0f;
                _wanderCooldown = 4.5f;
                _repathTimer = 0f;
                SetState(StalkerAlertState.Patrol);
                PickNextPatrolCell(true);
            }
        }

        if (_repathTimer <= 0f)
        {
            _repathTimer = _state == StalkerAlertState.Chase ? 0.20f : 0.42f;
            if (_maze.TryGetNextStepBFS(myCell, _goalCell, out Vector2Int nextStep))
            {
                _nextWorldPos = _maze.GridToWorld(nextStep.x, nextStep.y, _cachedTransform.position.y);
            }
            else
            {
                PickNextPatrolCell(_player.IsHoldingBreath);
            }
        }

        Vector3 toNext = _nextWorldPos - _cachedTransform.position;
        toNext.y = 0f;
        if (toNext.sqrMagnitude > 0.04f)
        {
            Vector3 moveDir = toNext.normalized;
            float speed = _oniChargeTimer > 0f
                ? _oniChargeSpeed
                : (_state == StalkerAlertState.Chase ? _chaseSpeed : (_state == StalkerAlertState.Investigate ? _chaseSpeed * 0.78f : _patrolSpeed));
            if (_isCrimsonEnraged) speed += 0.75f;

            Vector3 motion = moveDir * ((speed + _floorBonus) * dt);
            motion.y = -4f * dt;
            if (_controller != null && _controller.enabled && gameObject.activeInHierarchy)
            {
                _controller.Move(motion);
            }

            _cachedTransform.rotation = Quaternion.Slerp(_cachedTransform.rotation, Quaternion.LookRotation(moveDir, Vector3.up), 11f * dt);
            _waddle += dt * (_state == StalkerAlertState.Chase ? 14f : 7f);
            if (_visualRoot != null) _visualRoot.localRotation = Quaternion.Euler(0f, 0f, Mathf.Sin(_waddle) * 7f);
        }
    }

    private void PickNextPatrolCell(bool avoidPlayer)
    {
        Vector2Int myCell = _maze.WorldToGrid(_cachedTransform.position);
        Vector2Int avoid = myCell;
        int minDist = 5;

        if (avoidPlayer && _playerTransform != null)
        {
            avoid = _maze.WorldToGrid(_playerTransform.position);
            minDist = 6;
        }

        if (_role == StalkerHorrorRole.WitchLightCurse && !avoidPlayer)
        {
            Vector2Int centerDiff = myCell - _maze.CenterGridCell;
            if (centerDiff.sqrMagnitude >= 9 && Random.value < 0.45f)
            {
                _goalCell = _maze.CenterGridCell;
                return;
            }
        }

        if (_maze.TryGetRandomWalkableCell(avoid, minDist, out Vector2Int c) && c != myCell)
        {
            _goalCell = c;
            return;
        }
        if (_maze.TryGetRandomWalkableCell(myCell, 3, out Vector2Int alt) && alt != myCell)
        {
            _goalCell = alt;
            return;
        }
        _goalCell = myCell != _maze.StartGridCell ? _maze.StartGridCell : _maze.TrueExitGridCell;
    }

    private void SetState(StalkerAlertState next)
    {
        if (_state == next) return;
        _state = next;
        Color c = _state == StalkerAlertState.Chase
            ? new Color(1.0f, 0.14f, 0.12f, 1f)
            : (_state == StalkerAlertState.Investigate ? new Color(1.0f, 0.70f, 0.16f, 1f) : new Color(0.58f, 0.35f, 0.85f, 1f));
        ApplyStateColor(c);
    }

    private void ApplyStateColor(Color c)
    {
        if (_stalkerRenderer == null) return;
        _mpb.SetColor(BaseColorId, c);
        _stalkerRenderer.SetPropertyBlock(_mpb);
    }

    private void CreateGlowingRedEyes()
    {
        // Tự tạo 2 chấm mắt đỏ phát sáng bằng Emission (không tốn ngân sách Light của URP Mobile)
        GameObject eyeRoot = new GameObject("Horror_GlowingEyes");
        eyeRoot.transform.SetParent(_cachedTransform, false);
        eyeRoot.transform.localPosition = new Vector3(0f, 1.35f, 0.36f);

        CreateEyeDot(eyeRoot.transform, new Vector3(-0.14f, 0f, 0f));
        CreateEyeDot(eyeRoot.transform, new Vector3(0.14f, 0f, 0f));
    }

    private void CreateEyeDot(Transform parent, Vector3 localPos)
    {
        GameObject dot = GameObject.CreatePrimitive(PrimitiveType.Sphere);
        dot.name = "RedEye";
        dot.transform.SetParent(parent, false);
        dot.transform.localPosition = localPos;
        dot.transform.localScale = Vector3.one * 0.15f;
        Collider c = dot.GetComponent<Collider>();
        if (c != null) c.enabled = false;
        Renderer r = dot.GetComponent<Renderer>();
        if (r != null)
        {
            _mpb.Clear();
            _mpb.SetColor(BaseColorId, new Color(1f, 0.08f, 0.08f, 1f));
            _mpb.SetColor(EmissionColorId, new Color(2.5f, 0.15f, 0.15f, 1f));
            r.SetPropertyBlock(_mpb);
        }
    }
}`,
  },
  {
    id: "tpl-maze-hud",
    fileName: "ShrineMazeHudManager.cs",
    title: "7. HUD Kinh Dị (Viền Tim Đập, Dầu Đèn, Hơi Thở, Cảnh Báo & Bảng QC)",
    category: "shrine-maze",
    categoryLabel: "Mê Cung Đền Thờ",
    targetDevices: "Android / iOS · Auto-Built Horror HUD",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Tự động dựng trọn bộ HUD kinh dị trên Canvas: Viền màn hình tối đỏ nhấp nháy theo nhịp tim & Giờ Câm Lặng, 3 thanh Dầu Đèn / Hơi Thở / Thể Lực, La bàn Đền Thờ, bộ đếm Phong Ấn và bảng Thua kèm nút Xem QC Hồi Sinh.",
    highlights: [
      "Tạo sẵn lớp phủ Viền Tối Kinh Dị (Vignette Overlay) co giãn theo mức độ nguy hiểm",
      "Dirty-Check mọi chuỗi chữ UI để giữ 0 GC Alloc trên điện thoại di động",
      "Hiển thị cảnh báo khẩn cấp khi Giờ Câm Lặng, Dẫm Bẫy Xương hoặc Vỡ Phong Ấn",
    ],
    code: `using UnityEngine;
using UnityEngine.UI;

/// <summary>
/// Tự động dựng và cập nhật giao diện HUD kinh dị trên Canvas_MobileHUD:
/// - Viền màn hình tối đỏ co bóp theo nhịp tim và độ tối Giờ Câm Lặng.
/// - Thanh Tầng, Đồng hồ sinh tồn, Phong Ấn, La bàn Đền Thờ và 3 thanh (Dầu Đèn / Hơi Thở / Thể Lực).
/// - Bảng Game Over với nút Xem Video QC Hồi Sinh và Chơi lại từ Tầng 1.
/// </summary>
[DisallowMultipleComponent]
public sealed class ShrineMazeHudManager : MonoBehaviour
{
    private const string BestFloorKey = "ShrineHorror_BestFloor";
    private const int MaxWorldTags = 12;

    private struct WorldTagSlot
    {
        public GameObject Root;
        public RectTransform Rt;
        public Image Dot;
        public Text Label;
        public string LastText;
    }

    private ShrineMazeDirector _director;
    private ShrineMazeAudioManager _audio;
    private Camera _mainCam;
    private Camera _canvasCam;
    private RectTransform _canvasRt;
    private Image _dangerFrameOverlay;
    private Text _floorText;
    private Text _timerText;
    private Text _sealsText;
    private Text _compassText;
    private Text _bannerAlertText;
    private Text _actionPromptText;
    private Image _actionPromptBg;
    private RectTransform _fuelFill;
    private RectTransform _breathFill;
    private RectTransform _staminaFill;
    private GameObject _guidePanel;
    private GameObject _pausePanel;
    private Slider _volumeSlider;
    private Text _volumeText;
    private Text _muteBtnText;
    private GameObject _gameOverPanel;
    private Text _deathReasonText;
    private Button _adReviveBtn;

    private readonly WorldTagSlot[] _worldTags = new WorldTagSlot[MaxWorldTags];
    private int _usedWorldTags;

    private int _currentFloor = 1;
    private int _bestFloor;
    private int _currentHp = 2;
    private int _lastSec = -1;
    private int _lastBroken = -1;
    private int _lastTotal = -1;
    private bool _lastTalisman;
    private bool _hudBuilt;
    private float _preMuteVolume = 0.85f;
    private string _lastCompass = string.Empty;
    private string _lastAlert = string.Empty;
    private string _lastActionPrompt = string.Empty;

    public bool IsGuideOpen => (_guidePanel != null && _guidePanel.activeSelf) || (_pausePanel != null && _pausePanel.activeSelf);

    private void Awake()
    {
        // Đảm bảo HUD được khởi tạo ngay cả khi chưa kịp gắn thủ công Canvas
        _bestFloor = PlayerPrefs.GetInt(BestFloorKey, 1);
        _director = FindFirstObjectByType<ShrineMazeDirector>();
        _audio = FindFirstObjectByType<ShrineMazeAudioManager>();
        _mainCam = FindFirstObjectByType<Camera>();
        EnsureBuilt();
    }

    private void OnDestroy()
    {
        // Đảm bảo trả lại tốc độ thời gian chuẩn nếu thoát Play Mode khi đang tạm dừng
        if (Time.timeScale == 0f) Time.timeScale = 1f;
    }

    public void EnsureBuilt()
    {
        if (_hudBuilt) return;
        _hudBuilt = true;
        if (_director == null) _director = FindFirstObjectByType<ShrineMazeDirector>();
        if (_audio == null) _audio = FindFirstObjectByType<ShrineMazeAudioManager>();
        if (_mainCam == null) _mainCam = FindFirstObjectByType<Camera>();
        BuildHorrorHud();
    }

    public void UpdateFloor(int floorNumber)
    {
        EnsureBuilt();
        _currentFloor = floorNumber;
        if (floorNumber > _bestFloor)
        {
            _bestFloor = floorNumber;
            PlayerPrefs.SetInt(BestFloorKey, _bestFloor);
            PlayerPrefs.Save();
        }
        RefreshStatusText();
        if (_pausePanel != null) _pausePanel.SetActive(false);
        if (_guidePanel != null && floorNumber == 1)
        {
            _guidePanel.SetActive(true);
        }
        SyncPauseState();
    }

    public void UpdateTimer(float secondsLeft)
    {
        int sec = Mathf.Clamp(Mathf.CeilToInt(secondsLeft), 0, 999);
        if (sec == _lastSec) return;
        _lastSec = sec;
        if (_timerText != null)
        {
            _timerText.text = string.Concat("TIME: ", sec.ToString(), "s");
            _timerText.color = sec <= 15 ? new Color(1f, 0.25f, 0.22f, 1f) : new Color(0.35f, 0.96f, 0.74f, 1f);
        }
    }

    public void UpdatePlayerHealth(int hp)
    {
        if (hp == _currentHp) return;
        _currentHp = hp;
        RefreshStatusText();
    }

    public void UpdateSealsAndTalisman(int broken, int total, bool hasTalisman)
    {
        if (broken == _lastBroken && total == _lastTotal && hasTalisman == _lastTalisman) return;
        _lastBroken = broken;
        _lastTotal = total;
        _lastTalisman = hasTalisman;
        if (_sealsText != null)
        {
            _sealsText.text = string.Concat("SEALS: ", broken.ToString(), "/", total.ToString(), hasTalisman ? "  [SHIELD READY]" : "");
        }
        RefreshStatusText();
    }

    public void UpdateBars(float fuel01, float breath01, float stamina01)
    {
        if (_fuelFill != null) _fuelFill.anchorMax = new Vector2(Mathf.Clamp01(fuel01), 1f);
        if (_breathFill != null) _breathFill.anchorMax = new Vector2(Mathf.Clamp01(breath01), 1f);
        if (_staminaFill != null) _staminaFill.anchorMax = new Vector2(Mathf.Clamp01(stamina01), 1f);
    }

    public void UpdateCompassHint(string msg)
    {
        if (msg == _lastCompass) return;
        _lastCompass = msg;
        if (_compassText != null) _compassText.text = msg;
    }

    public void UpdateBannerAlert(string msg, Color color)
    {
        if (msg == _lastAlert) return;
        _lastAlert = msg;
        if (_bannerAlertText != null)
        {
            _bannerAlertText.text = msg;
            _bannerAlertText.color = color;
        }
    }

    public void UpdateActionPrompt(string msg, Color color)
    {
        if (_actionPromptText == null) return;
        if (msg != _lastActionPrompt)
        {
            _lastActionPrompt = msg;
            _actionPromptText.text = msg;
        }
        _actionPromptText.color = color;
    }

    public void BeginWorldTags()
    {
        // Đặt lại bộ đếm nhãn 3D mỗi khung hình và ẩn các nhãn cũ không dùng tới
        _usedWorldTags = 0;
        for (int i = 0; i < MaxWorldTags; i++)
        {
            if (_worldTags[i].Root != null && _worldTags[i].Root.activeSelf)
            {
                _worldTags[i].Root.SetActive(false);
            }
        }
    }

    public void PushWorldTag(Vector3 worldPos, Vector3 playerPos, string text, Color badgeColor, float maxDistSqr)
    {
        if (_usedWorldTags >= MaxWorldTags || _mainCam == null || _canvasRt == null) return;

        Vector3 diff = worldPos - playerPos;
        diff.y = 0f;
        if (diff.sqrMagnitude > maxDistSqr) return;

        Vector3 screenPos = _mainCam.WorldToScreenPoint(worldPos + new Vector3(0f, 1.15f, 0f));
        if (screenPos.z <= 0.25f) return;
        if (screenPos.x < 40f || screenPos.x > Screen.width - 40f || screenPos.y < 80f || screenPos.y > Screen.height - 90f) return;

        if (!RectTransformUtility.ScreenPointToLocalPointInRectangle(_canvasRt, screenPos, _canvasCam, out Vector2 localPos)) return;

        ref WorldTagSlot slot = ref _worldTags[_usedWorldTags++];
        slot.Rt.anchoredPosition = localPos;
        slot.Dot.color = badgeColor;
        if (slot.LastText != text)
        {
            slot.LastText = text;
            slot.Label.text = text;
            slot.Label.color = badgeColor;
        }
        slot.Root.SetActive(true);
    }

    public void UpdateHorrorVignette(float danger01, bool isBlackout, float breath01)
    {
        if (_dangerFrameOverlay == null) return;
        float pulse = 0.5f + 0.5f * Mathf.Sin(Time.time * Mathf.Lerp(4f, 14f, danger01));
        float alpha = isBlackout
            ? 0.34f
            : Mathf.Max(danger01 * 0.24f * (0.65f + 0.35f * pulse), breath01 < 0.35f ? 0.20f : 0f);

        _dangerFrameOverlay.color = isBlackout
            ? new Color(0.02f, 0.02f, 0.05f, alpha)
            : new Color(0.55f, 0.03f, 0.04f, alpha);
    }

    public void SetGameOverVisible(bool visible, bool canAdRevive, string deathReason = "CAUGHT BY A MONSTER!")
    {
        EnsureBuilt();
        if (visible)
        {
            if (_guidePanel != null) _guidePanel.SetActive(false);
            if (_pausePanel != null) _pausePanel.SetActive(false);
        }
        SyncPauseState();
        if (_deathReasonText != null && visible) _deathReasonText.text = deathReason;
        if (_gameOverPanel != null) _gameOverPanel.SetActive(visible);
        if (_adReviveBtn != null) _adReviveBtn.gameObject.SetActive(canAdRevive);
    }

    private void RefreshStatusText()
    {
        if (_floorText == null) return;
        string shieldTag = _lastTalisman
            ? string.Concat("HP: ", _currentHp.ToString(), " (+SHIELD)")
            : string.Concat("HP: ", _currentHp.ToString(), _currentHp > 1 ? " HITS" : " HIT (CAREFUL!)");
        _floorText.text = string.Concat("FLOOR ", _currentFloor.ToString(), "  (BEST ", _bestFloor.ToString(), ")\\n", shieldTag);
    }

    private void BuildHorrorHud()
    {
        Canvas canvas = GetComponent<Canvas>() ?? GetComponentInParent<Canvas>() ?? FindFirstObjectByType<Canvas>();
        if (canvas == null)
        {
            GameObject cObj = new GameObject("Auto_HorrorHudCanvas");
            canvas = cObj.AddComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            CanvasScaler scaler = cObj.AddComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(1080f, 1920f);
            scaler.matchWidthOrHeight = 0.5f;
            cObj.AddComponent<GraphicRaycaster>();
        }
        _canvasRt = canvas.GetComponent<RectTransform>();
        _canvasCam = canvas.renderMode == RenderMode.ScreenSpaceOverlay ? null : canvas.worldCamera;
        Font uiFont = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");

        // 1. Khung viền đỏ/tối cảnh báo kinh dị (không chặn cảm ứng raycastTarget = false)
        GameObject vigObj = new GameObject("Auto_HorrorOverlay", typeof(RectTransform), typeof(Image));
        vigObj.transform.SetParent(canvas.transform, false);
        vigObj.transform.SetAsFirstSibling();
        RectTransform vigRt = vigObj.GetComponent<RectTransform>();
        vigRt.anchorMin = Vector2.zero;
        vigRt.anchorMax = Vector2.one;
        vigRt.offsetMin = Vector2.zero;
        vigRt.offsetMax = Vector2.zero;
        _dangerFrameOverlay = vigObj.GetComponent<Image>();
        _dangerFrameOverlay.color = new Color(0f, 0f, 0f, 0f);
        _dangerFrameOverlay.raycastTarget = false;

        // 2. Tạo sẵn Pool 12 nhãn tên nổi trên đầu vật thể 3D (Zero-GC, trẻ em nhìn biết ngay vật gì)
        BuildWorldTagPool(canvas.transform, uiFont);

        // 3. Thanh thông số trên cùng: Tầng/Mạng - Đồng hồ lớn ở giữa - Phong ấn/La bàn
        GameObject topBar = new GameObject("Auto_HorrorTopBar", typeof(RectTransform), typeof(Image));
        topBar.transform.SetParent(canvas.transform, false);
        RectTransform barRt = topBar.GetComponent<RectTransform>();
        barRt.anchorMin = new Vector2(0f, 1f);
        barRt.anchorMax = new Vector2(1f, 1f);
        barRt.pivot = new Vector2(0.5f, 1f);
        barRt.sizeDelta = new Vector2(0f, 134f);
        Image barImg = topBar.GetComponent<Image>();
        barImg.color = new Color(0.02f, 0.04f, 0.08f, 0.86f);
        barImg.raycastTarget = false;

        _floorText = CreateLabel("FloorTxt", barRt, uiFont, 22, TextAnchor.MiddleLeft, Color.white, new Vector2(0f, 0f), new Vector2(0.30f, 1f), new Vector2(22f, 0f));
        _timerText = CreateLabel("TimerTxt", barRt, uiFont, 38, TextAnchor.MiddleCenter, new Color(0.35f, 0.96f, 0.74f, 1f), new Vector2(0.30f, 0f), new Vector2(0.52f, 1f), Vector2.zero);
        _sealsText = CreateLabel("SealsTxt", barRt, uiFont, 21, TextAnchor.UpperRight, new Color(0.40f, 0.88f, 1f, 1f), new Vector2(0.52f, 0.48f), new Vector2(0.82f, 1f), new Vector2(-10f, 0f));
        _compassText = CreateLabel("CompassTxt", barRt, uiFont, 19, TextAnchor.LowerRight, new Color(1f, 0.84f, 0.32f, 1f), new Vector2(0.52f, 0f), new Vector2(0.82f, 0.52f), new Vector2(-10f, 0f));

        Button helpBtn = CreateSmallCornerBtn("Btn_QuickHelp", barRt, uiFont, "?", new Vector2(-88f, -20f), new Color(0.18f, 0.42f, 0.72f, 0.95f));
        helpBtn.onClick.AddListener(ToggleQuickGuide);

        Button pauseBtn = CreateSmallCornerBtn("Btn_PauseGame", barRt, uiFont, "II", new Vector2(-18f, -20f), new Color(0.32f, 0.36f, 0.50f, 0.96f));
        pauseBtn.onClick.AddListener(TogglePauseMenu);

        // 4. Ba thanh sinh tồn có nhãn tiếng Anh rõ ràng: OIL / BREATH / STAMINA
        _fuelFill = CreateMiniBar(canvas.transform, uiFont, "Bar_Fuel", "OIL", new Vector2(0.14f, 1f), new Vector2(0.36f, 1f), -142f, new Color(1f, 0.72f, 0.20f, 1f));
        _breathFill = CreateMiniBar(canvas.transform, uiFont, "Bar_Breath", "BREATH", new Vector2(0.39f, 1f), new Vector2(0.61f, 1f), -142f, new Color(0.35f, 0.72f, 1f, 1f));
        _staminaFill = CreateMiniBar(canvas.transform, uiFont, "Bar_Stamina", "STAMINA", new Vector2(0.64f, 1f), new Vector2(0.86f, 1f), -142f, new Color(0.22f, 0.85f, 0.62f, 1f));

        // 5. Dòng nhiệm vụ / cảnh báo khẩn cấp luôn hiển thị rõ dưới thanh sinh tồn
        _bannerAlertText = CreateLabel("AlertBannerTxt", canvas.transform, uiFont, 24, TextAnchor.UpperCenter, new Color(0.85f, 0.92f, 1f, 1f), new Vector2(0.05f, 1f), new Vector2(0.95f, 1f), new Vector2(0f, -174f));

        // 6. Hộp dòng lệnh hướng dẫn theo tình huống (nằm giữa phía dưới màn hình, chỉ rõ cần làm gì ngay lúc đó)
        GameObject promptBox = new GameObject("Auto_ActionPromptBar", typeof(RectTransform), typeof(Image));
        promptBox.transform.SetParent(canvas.transform, false);
        RectTransform prRt = promptBox.GetComponent<RectTransform>();
        prRt.anchorMin = new Vector2(0.5f, 0f);
        prRt.anchorMax = new Vector2(0.5f, 0f);
        prRt.pivot = new Vector2(0.5f, 0f);
        prRt.anchoredPosition = new Vector2(0f, 22f);
        prRt.sizeDelta = new Vector2(680f, 54f);
        _actionPromptBg = promptBox.GetComponent<Image>();
        _actionPromptBg.color = new Color(0.02f, 0.04f, 0.09f, 0.88f);
        _actionPromptBg.raycastTarget = false;
        _actionPromptText = CreateLabel("ActionPromptTxt", prRt, uiFont, 20, TextAnchor.MiddleCenter, Color.white, Vector2.zero, Vector2.one, Vector2.zero);
        _actionPromptText.text = "STEP 1: FOLLOW BLUE ARROW -> TOUCH BLUE SEALS!";

        // 7. Bảng hướng dẫn màu sắc trực quan & Bảng Tạm Dừng (Chỉnh âm lượng, Chơi lại, Thoát game)
        BuildQuickGuidePanel(canvas.transform, uiFont);
        BuildPauseMenuPanel(canvas.transform, uiFont);

        // 8. Bảng Thua Màn & Xem QC Hồi sinh (+45s & Bùa Thế Mạng) + Chơi lại + Thoát game
        _gameOverPanel = new GameObject("Auto_HorrorGameOver", typeof(RectTransform), typeof(Image));
        _gameOverPanel.transform.SetParent(canvas.transform, false);
        RectTransform pRt = _gameOverPanel.GetComponent<RectTransform>();
        pRt.anchorMin = new Vector2(0.5f, 0.5f);
        pRt.anchorMax = new Vector2(0.5f, 0.5f);
        pRt.sizeDelta = new Vector2(720f, 550f);
        _gameOverPanel.GetComponent<Image>().color = new Color(0.04f, 0.04f, 0.09f, 0.96f);

        _deathReasonText = CreateLabel("FailTitle", pRt, uiFont, 34, TextAnchor.UpperCenter, new Color(1f, 0.28f, 0.24f, 1f), new Vector2(0.05f, 0.77f), new Vector2(0.95f, 0.95f), Vector2.zero);
        _deathReasonText.text = "CAUGHT BY A MONSTER!";
        CreateLabel("FailSub", pRt, uiFont, 21, TextAnchor.MiddleCenter, new Color(0.78f, 0.84f, 0.94f, 1f), new Vector2(0.06f, 0.62f), new Vector2(0.94f, 0.77f), Vector2.zero).text = "Watch an Ad once per run to revive at the Shrine with +45s & Shield!";

        _adReviveBtn = CreateBtn("Btn_AdRevive", pRt, uiFont, "WATCH AD TO REVIVE (+45s & SHIELD)", new Vector2(0f, 20f), new Color(0.14f, 0.64f, 0.42f, 1f));
        _adReviveBtn.onClick.AddListener(OnAdReviveClicked);

        Button restartBtn = CreateBtn("Btn_Restart", pRt, uiFont, "PLAY AGAIN (FLOOR 1)", new Vector2(0f, -86f), new Color(0.18f, 0.48f, 0.78f, 1f));
        restartBtn.onClick.AddListener(OnRestartClicked);

        Button exitOverBtn = CreateBtn("Btn_ExitFromFail", pRt, uiFont, "EXIT GAME", new Vector2(0f, -192f), new Color(0.66f, 0.18f, 0.20f, 1f));
        exitOverBtn.onClick.AddListener(OnExitGameClicked);
        _gameOverPanel.SetActive(false);
    }

    private void BuildWorldTagPool(Transform canvasParent, Font uiFont)
    {
        GameObject container = new GameObject("Auto_WorldTagsContainer", typeof(RectTransform));
        container.transform.SetParent(canvasParent, false);
        RectTransform cRt = container.GetComponent<RectTransform>();
        cRt.anchorMin = Vector2.zero;
        cRt.anchorMax = Vector2.one;
        cRt.offsetMin = Vector2.zero;
        cRt.offsetMax = Vector2.zero;

        for (int i = 0; i < MaxWorldTags; i++)
        {
            GameObject tagObj = new GameObject("WorldTag", typeof(RectTransform), typeof(Image));
            tagObj.transform.SetParent(cRt, false);
            RectTransform rt = tagObj.GetComponent<RectTransform>();
            rt.anchorMin = new Vector2(0.5f, 0.5f);
            rt.anchorMax = new Vector2(0.5f, 0.5f);
            rt.pivot = new Vector2(0.5f, 0.5f);
            rt.sizeDelta = new Vector2(198f, 34f);

            Image bg = tagObj.GetComponent<Image>();
            bg.color = new Color(0.02f, 0.04f, 0.08f, 0.86f);
            bg.raycastTarget = false;

            GameObject dotObj = new GameObject("ColorDot", typeof(RectTransform), typeof(Image));
            dotObj.transform.SetParent(rt, false);
            RectTransform dRt = dotObj.GetComponent<RectTransform>();
            dRt.anchorMin = new Vector2(0f, 0.5f);
            dRt.anchorMax = new Vector2(0f, 0.5f);
            dRt.pivot = new Vector2(0f, 0.5f);
            dRt.anchoredPosition = new Vector2(8f, 0f);
            dRt.sizeDelta = new Vector2(14f, 14f);
            Image dotImg = dotObj.GetComponent<Image>();
            dotImg.raycastTarget = false;

            Text lbl = CreateLabel("Txt", rt, uiFont, 15, TextAnchor.MiddleLeft, Color.white, Vector2.zero, Vector2.one, Vector2.zero);
            RectTransform lRt = lbl.GetComponent<RectTransform>();
            lRt.offsetMin = new Vector2(28f, 0f);
            lRt.offsetMax = new Vector2(-6f, 0f);

            tagObj.SetActive(false);
            _worldTags[i] = new WorldTagSlot
            {
                Root = tagObj,
                Rt = rt,
                Dot = dotImg,
                Label = lbl,
                LastText = string.Empty,
            };
        }
    }

    private void BuildQuickGuidePanel(Transform parent, Font uiFont)
    {
        _guidePanel = new GameObject("Auto_QuickGuidePanel", typeof(RectTransform), typeof(Image));
        _guidePanel.transform.SetParent(parent, false);
        RectTransform gRt = _guidePanel.GetComponent<RectTransform>();
        gRt.anchorMin = new Vector2(0.5f, 0.5f);
        gRt.anchorMax = new Vector2(0.5f, 0.5f);
        gRt.anchoredPosition = Vector2.zero;
        gRt.sizeDelta = new Vector2(820f, 520f);
        _guidePanel.GetComponent<Image>().color = new Color(0.03f, 0.05f, 0.11f, 0.96f);

        CreateLabel("GuideHeader", gRt, uiFont, 30, TextAnchor.UpperCenter, new Color(0.38f, 0.94f, 1f, 1f), new Vector2(0.05f, 0.85f), new Vector2(0.95f, 0.96f), Vector2.zero).text = "HOW TO PLAY (COLOR GUIDE)";

        CreateGuideRow(gRt, uiFont, 146f, new Color(0.22f, 0.88f, 1f, 1f), "BLUE BALL = SEAL", "Walk into all Blue Balls first to unlock the Exit Gate!");
        CreateGuideRow(gRt, uiFont, 92f, new Color(0.92f, 0.22f, 0.24f, 1f), "RED GATE = LOCKED", "Cannot go out yet! Break Blue Balls to turn it GREEN.");
        CreateGuideRow(gRt, uiFont, 38f, new Color(0.18f, 0.96f, 0.58f, 1f), "GREEN GATE = EXIT", "Unlocked! Follow the Green Arrow and run inside to WIN!");
        CreateGuideRow(gRt, uiFont, -16f, new Color(1f, 0.78f, 0.22f, 1f), "ORANGE CANDLE = OIL", "Touch candles to recharge your Flashlight brightness.");
        CreateGuideRow(gRt, uiFont, -70f, new Color(1f, 0.88f, 0.28f, 1f), "GOLD PAD = SHRINE", "Center safe pad: refills Oil + spawns Gold Shield (1 free hit).");
        CreateGuideRow(gRt, uiFont, -124f, new Color(0.96f, 0.34f, 0.42f, 1f), "RED EYES & BONE TRAP", "Monster or Trap nearby? Hold [HIDE] & stop moving!");

        Button okBtn = CreateBtn("Btn_CloseGuide", gRt, uiFont, "GOT IT — PLAY NOW!", new Vector2(0f, -205f), new Color(0.16f, 0.68f, 0.44f, 1f));
        okBtn.GetComponent<RectTransform>().sizeDelta = new Vector2(420f, 72f);
        okBtn.onClick.AddListener(CloseQuickGuide);
        _guidePanel.SetActive(false);
    }

    private static void CreateGuideRow(Transform parent, Font font, float yPos, Color swatchColor, string title, string desc)
    {
        GameObject row = new GameObject("GuideRow", typeof(RectTransform));
        row.transform.SetParent(parent, false);
        RectTransform rt = row.GetComponent<RectTransform>();
        rt.anchorMin = new Vector2(0.5f, 0.5f);
        rt.anchorMax = new Vector2(0.5f, 0.5f);
        rt.anchoredPosition = new Vector2(0f, yPos);
        rt.sizeDelta = new Vector2(740f, 44f);

        GameObject box = new GameObject("Swatch", typeof(RectTransform), typeof(Image));
        box.transform.SetParent(rt, false);
        RectTransform bRt = box.GetComponent<RectTransform>();
        bRt.anchorMin = new Vector2(0f, 0.5f);
        bRt.anchorMax = new Vector2(0f, 0.5f);
        bRt.pivot = new Vector2(0f, 0.5f);
        bRt.anchoredPosition = new Vector2(0f, 0f);
        bRt.sizeDelta = new Vector2(28f, 28f);
        Image bImg = box.GetComponent<Image>();
        bImg.color = swatchColor;
        bImg.raycastTarget = false;

        Text t = CreateLabel("RowText", rt, font, 19, TextAnchor.MiddleLeft, Color.white, Vector2.zero, Vector2.one, Vector2.zero);
        t.text = string.Concat(title, "  ->  ", desc);
        RectTransform tRt = t.GetComponent<RectTransform>();
        tRt.offsetMin = new Vector2(40f, 0f);
        tRt.offsetMax = Vector2.zero;
    }

    private void BuildPauseMenuPanel(Transform parent, Font uiFont)
    {
        // Dựng Menu Tạm Dừng kèm thanh trượt Âm lượng, nút Tắt tiếng, Chơi lại và Thoát Game
        _pausePanel = new GameObject("Auto_PauseMenuPanel", typeof(RectTransform), typeof(Image));
        _pausePanel.transform.SetParent(parent, false);
        RectTransform pRt = _pausePanel.GetComponent<RectTransform>();
        pRt.anchorMin = new Vector2(0.5f, 0.5f);
        pRt.anchorMax = new Vector2(0.5f, 0.5f);
        pRt.anchoredPosition = Vector2.zero;
        pRt.sizeDelta = new Vector2(740f, 580f);
        _pausePanel.GetComponent<Image>().color = new Color(0.03f, 0.05f, 0.11f, 0.97f);

        CreateLabel("PauseHeader", pRt, uiFont, 34, TextAnchor.UpperCenter, new Color(0.38f, 0.94f, 1f, 1f), new Vector2(0.05f, 0.85f), new Vector2(0.95f, 0.95f), Vector2.zero).text = "GAME PAUSED";

        float initVol = _audio != null ? _audio.MasterVolume : AudioListener.volume;
        _preMuteVolume = initVol > 0.05f ? initVol : 0.85f;
        _volumeText = CreateLabel("VolLabel", pRt, uiFont, 22, TextAnchor.MiddleLeft, Color.white, new Vector2(0.08f, 0.67f), new Vector2(0.68f, 0.78f), Vector2.zero);

        _volumeSlider = CreateVolumeSlider(pRt, new Vector2(-75f, 88f), initVol);
        _volumeSlider.onValueChanged.AddListener(OnVolumeSliderChanged);

        Button muteBtn = CreateBtn("Btn_MuteToggle", pRt, uiFont, "MUTE", new Vector2(235f, 88f), new Color(0.24f, 0.30f, 0.44f, 1f));
        muteBtn.GetComponent<RectTransform>().sizeDelta = new Vector2(140f, 54f);
        _muteBtnText = muteBtn.GetComponentInChildren<Text>();
        muteBtn.onClick.AddListener(OnMuteToggleClicked);
        RefreshVolumeLabels(initVol);

        Button resumeBtn = CreateBtn("Btn_ResumeGame", pRt, uiFont, "RESUME GAME", new Vector2(0f, -14f), new Color(0.16f, 0.68f, 0.44f, 1f));
        resumeBtn.GetComponent<RectTransform>().sizeDelta = new Vector2(520f, 76f);
        resumeBtn.onClick.AddListener(ClosePauseMenu);

        Button restartBtn = CreateBtn("Btn_PauseRestart", pRt, uiFont, "RESTART (FLOOR 1)", new Vector2(0f, -110f), new Color(0.18f, 0.48f, 0.78f, 1f));
        restartBtn.GetComponent<RectTransform>().sizeDelta = new Vector2(520f, 76f);
        restartBtn.onClick.AddListener(OnRestartClicked);

        Button exitBtn = CreateBtn("Btn_ExitGame", pRt, uiFont, "EXIT GAME", new Vector2(0f, -206f), new Color(0.72f, 0.20f, 0.22f, 1f));
        exitBtn.GetComponent<RectTransform>().sizeDelta = new Vector2(520f, 76f);
        exitBtn.onClick.AddListener(OnExitGameClicked);

        _pausePanel.SetActive(false);
    }

    private static Slider CreateVolumeSlider(Transform parent, Vector2 pos, float initialVal)
    {
        GameObject root = new GameObject("Slider_MasterVolume", typeof(RectTransform), typeof(Slider));
        root.transform.SetParent(parent, false);
        RectTransform rt = root.GetComponent<RectTransform>();
        rt.anchorMin = new Vector2(0.5f, 0.5f);
        rt.anchorMax = new Vector2(0.5f, 0.5f);
        rt.anchoredPosition = pos;
        rt.sizeDelta = new Vector2(440f, 36f);

        GameObject bg = new GameObject("Background", typeof(RectTransform), typeof(Image));
        bg.transform.SetParent(rt, false);
        RectTransform bgRt = bg.GetComponent<RectTransform>();
        bgRt.anchorMin = new Vector2(0f, 0.25f);
        bgRt.anchorMax = new Vector2(1f, 0.75f);
        bgRt.offsetMin = Vector2.zero;
        bgRt.offsetMax = Vector2.zero;
        bg.GetComponent<Image>().color = new Color(0.12f, 0.16f, 0.24f, 1f);

        GameObject fillArea = new GameObject("Fill Area", typeof(RectTransform));
        fillArea.transform.SetParent(rt, false);
        RectTransform faRt = fillArea.GetComponent<RectTransform>();
        faRt.anchorMin = new Vector2(0f, 0.25f);
        faRt.anchorMax = new Vector2(1f, 0.75f);
        faRt.offsetMin = Vector2.zero;
        faRt.offsetMax = Vector2.zero;

        GameObject fill = new GameObject("Fill", typeof(RectTransform), typeof(Image));
        fill.transform.SetParent(faRt, false);
        RectTransform fRt = fill.GetComponent<RectTransform>();
        fRt.anchorMin = Vector2.zero;
        fRt.anchorMax = Vector2.one;
        fRt.offsetMin = Vector2.zero;
        fRt.offsetMax = Vector2.zero;
        fill.GetComponent<Image>().color = new Color(0.24f, 0.88f, 0.68f, 1f);

        GameObject handleArea = new GameObject("Handle Slide Area", typeof(RectTransform));
        handleArea.transform.SetParent(rt, false);
        RectTransform haRt = handleArea.GetComponent<RectTransform>();
        haRt.anchorMin = Vector2.zero;
        haRt.anchorMax = Vector2.one;
        haRt.offsetMin = new Vector2(10f, 0f);
        haRt.offsetMax = new Vector2(-10f, 0f);

        GameObject handle = new GameObject("Handle", typeof(RectTransform), typeof(Image));
        handle.transform.SetParent(haRt, false);
        RectTransform hRt = handle.GetComponent<RectTransform>();
        hRt.sizeDelta = new Vector2(30f, 40f);
        handle.GetComponent<Image>().color = Color.white;

        Slider slider = root.GetComponent<Slider>();
        slider.minValue = 0f;
        slider.maxValue = 1f;
        slider.fillRect = fRt;
        slider.handleRect = hRt;
        slider.targetGraphic = handle.GetComponent<Image>();
        slider.direction = Slider.Direction.LeftToRight;
        slider.value = initialVal;
        return slider;
    }

    private void OnVolumeSliderChanged(float val)
    {
        if (val > 0.02f) _preMuteVolume = val;
        if (_audio != null) _audio.SetMasterVolume(val);
        else AudioListener.volume = val;
        RefreshVolumeLabels(val);
    }

    private void OnMuteToggleClicked()
    {
        float current = _volumeSlider != null ? _volumeSlider.value : AudioListener.volume;
        float next = current > 0.02f ? 0f : (_preMuteVolume > 0.05f ? _preMuteVolume : 0.85f);
        if (_volumeSlider != null) _volumeSlider.value = next;
        else OnVolumeSliderChanged(next);
    }

    private void RefreshVolumeLabels(float val)
    {
        int pct = Mathf.RoundToInt(Mathf.Clamp01(val) * 100f);
        if (_volumeText != null) _volumeText.text = string.Concat("SOUND VOLUME: ", pct.ToString(), "%");
        if (_muteBtnText != null) _muteBtnText.text = pct <= 0 ? "UNMUTE" : "MUTE";
    }

    private void SyncPauseState()
    {
        bool paused = IsGuideOpen;
        Time.timeScale = paused ? 0f : 1f;
        if (_audio != null) _audio.SetAudioPaused(paused);
    }

    private void TogglePauseMenu()
    {
        if (_pausePanel == null) return;
        if (_gameOverPanel != null && _gameOverPanel.activeSelf) return;
        bool next = !_pausePanel.activeSelf;
        if (next && _guidePanel != null) _guidePanel.SetActive(false);
        _pausePanel.SetActive(next);
        SyncPauseState();
    }

    private void ClosePauseMenu()
    {
        if (_pausePanel != null) _pausePanel.SetActive(false);
        SyncPauseState();
    }

    private void ToggleQuickGuide()
    {
        if (_guidePanel == null) return;
        if (_gameOverPanel != null && _gameOverPanel.activeSelf) return;
        bool next = !_guidePanel.activeSelf;
        if (next && _pausePanel != null) _pausePanel.SetActive(false);
        _guidePanel.SetActive(next);
        SyncPauseState();
    }

    private void CloseQuickGuide()
    {
        if (_guidePanel != null) _guidePanel.SetActive(false);
        SyncPauseState();
    }

    private void OnAdReviveClicked() { if (_director != null) _director.ReviveWithAdReward(); }

    private void OnRestartClicked()
    {
        if (_pausePanel != null) _pausePanel.SetActive(false);
        if (_guidePanel != null) _guidePanel.SetActive(false);
        SyncPauseState();
        if (_director != null) _director.RestartFromFloorOne();
    }

    private void OnExitGameClicked()
    {
        Time.timeScale = 1f;
#if UNITY_EDITOR
        UnityEditor.EditorApplication.isPlaying = false;
#else
        Application.Quit();
#endif
    }

    private static RectTransform CreateMiniBar(Transform parent, Font font, string name, string title, Vector2 aMin, Vector2 aMax, float yOff, Color fillColor)
    {
        GameObject bg = new GameObject(name, typeof(RectTransform), typeof(Image));
        bg.transform.SetParent(parent, false);
        RectTransform rt = bg.GetComponent<RectTransform>();
        rt.anchorMin = aMin;
        rt.anchorMax = aMax;
        rt.pivot = new Vector2(0.5f, 1f);
        rt.anchoredPosition = new Vector2(0f, yOff);
        rt.sizeDelta = new Vector2(0f, 24f);
        Image bgImg = bg.GetComponent<Image>();
        bgImg.color = new Color(0.08f, 0.10f, 0.16f, 0.90f);
        bgImg.raycastTarget = false;

        GameObject fill = new GameObject("Fill", typeof(RectTransform), typeof(Image));
        fill.transform.SetParent(rt, false);
        RectTransform fRt = fill.GetComponent<RectTransform>();
        fRt.anchorMin = Vector2.zero;
        fRt.anchorMax = Vector2.one;
        fRt.offsetMin = Vector2.zero;
        fRt.offsetMax = Vector2.zero;
        Image fImg = fill.GetComponent<Image>();
        fImg.color = fillColor;
        fImg.raycastTarget = false;

        GameObject lbl = new GameObject("Title", typeof(RectTransform), typeof(Text));
        lbl.transform.SetParent(rt, false);
        RectTransform lRt = lbl.GetComponent<RectTransform>();
        lRt.anchorMin = Vector2.zero;
        lRt.anchorMax = Vector2.one;
        lRt.offsetMin = Vector2.zero;
        lRt.offsetMax = Vector2.zero;
        Text t = lbl.GetComponent<Text>();
        if (font != null) t.font = font;
        t.text = title;
        t.fontSize = 15;
        t.fontStyle = FontStyle.Bold;
        t.alignment = TextAnchor.MiddleCenter;
        t.color = new Color(0.03f, 0.04f, 0.07f, 1f);
        t.raycastTarget = false;
        return fRt;
    }

    private static Button CreateSmallCornerBtn(string name, Transform parent, Font font, string label, Vector2 pos, Color bgColor)
    {
        GameObject obj = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(Button));
        obj.transform.SetParent(parent, false);
        RectTransform rt = obj.GetComponent<RectTransform>();
        rt.anchorMin = new Vector2(1f, 1f);
        rt.anchorMax = new Vector2(1f, 1f);
        rt.pivot = new Vector2(1f, 1f);
        rt.anchoredPosition = pos;
        rt.sizeDelta = new Vector2(58f, 58f);
        obj.GetComponent<Image>().color = bgColor;

        GameObject txtObj = new GameObject("Text", typeof(RectTransform), typeof(Text));
        txtObj.transform.SetParent(rt, false);
        RectTransform trt = txtObj.GetComponent<RectTransform>();
        trt.anchorMin = Vector2.zero;
        trt.anchorMax = Vector2.one;
        trt.offsetMin = Vector2.zero;
        trt.offsetMax = Vector2.zero;
        Text txt = txtObj.GetComponent<Text>();
        if (font != null) txt.font = font;
        txt.text = label;
        txt.fontSize = 26;
        txt.fontStyle = FontStyle.Bold;
        txt.alignment = TextAnchor.MiddleCenter;
        txt.color = Color.white;
        txt.raycastTarget = false;
        return obj.GetComponent<Button>();
    }

    private static Text CreateLabel(string name, Transform parent, Font font, int size, TextAnchor align, Color color, Vector2 aMin, Vector2 aMax, Vector2 offset)
    {
        GameObject go = new GameObject(name, typeof(RectTransform), typeof(Text));
        go.transform.SetParent(parent, false);
        RectTransform rt = go.GetComponent<RectTransform>();
        rt.anchorMin = aMin;
        rt.anchorMax = aMax;
        rt.offsetMin = new Vector2(Mathf.Max(0f, offset.x), 0f);
        rt.offsetMax = new Vector2(Mathf.Min(0f, offset.x), 0f);
        if (offset.y != 0f)
        {
            rt.pivot = new Vector2(0.5f, 1f);
            rt.anchoredPosition = offset;
            rt.sizeDelta = new Vector2(0f, 70f);
        }

        Text t = go.GetComponent<Text>();
        if (font != null) t.font = font;
        t.fontSize = size;
        t.fontStyle = FontStyle.Bold;
        t.alignment = align;
        t.color = color;
        t.raycastTarget = false;
        return t;
    }

    private static Button CreateBtn(string name, Transform parent, Font font, string label, Vector2 pos, Color bg)
    {
        GameObject obj = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(Button));
        obj.transform.SetParent(parent, false);
        RectTransform rt = obj.GetComponent<RectTransform>();
        rt.anchorMin = new Vector2(0.5f, 0.5f);
        rt.anchorMax = new Vector2(0.5f, 0.5f);
        rt.anchoredPosition = pos;
        rt.sizeDelta = new Vector2(560f, 88f);
        obj.GetComponent<Image>().color = bg;

        GameObject txtObj = new GameObject("Text", typeof(RectTransform), typeof(Text));
        txtObj.transform.SetParent(rt, false);
        RectTransform trt = txtObj.GetComponent<RectTransform>();
        trt.anchorMin = Vector2.zero;
        trt.anchorMax = Vector2.one;
        trt.offsetMin = Vector2.zero;
        trt.offsetMax = Vector2.zero;

        Text txt = txtObj.GetComponent<Text>();
        if (font != null) txt.font = font;
        txt.text = label;
        txt.fontSize = 24;
        txt.fontStyle = FontStyle.Bold;
        txt.alignment = TextAnchor.MiddleCenter;
        txt.color = Color.white;
        txt.raycastTarget = false;
        return obj.GetComponent<Button>();
    }
}`,
  },
  {
    id: "tpl-maze-camera",
    fileName: "ShrineMazeFollowCamera.cs",
    title: "8. Camera Kinh Dị (Rung Nhịp Tim, Nhìn Ngã Rẽ & Cú Hù Jumpscare)",
    category: "shrine-maze",
    categoryLabel: "Mê Cung Đền Thờ",
    targetDevices: "Android / iOS · SmoothDamp & Jumpscare",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Camera bám theo người chơi trong bóng tối: nhìn trước hướng chạy, rung nhẹ theo mức độ nguy hiểm và tự động lao sầm vào cận mặt Kẻ Săn Đuổi trong 0.6 giây (Jumpscare Zoom) khi bị bắt!",
    highlights: [
      "Tạo cú hù Jumpscare cận cảnh 3D ngay khi Kẻ Săn Đuổi tóm trúng người chơi",
      "Rung chấn PerlinNoise khi dẫm Bẫy Xương, phá Phong Ấn hoặc Oni gầm lao tới",
      "Chạy hoàn toàn trong LateUpdate với Transform cache sẵn (Zero-GC)",
    ],
    code: `using UnityEngine;

/// <summary>
/// Camera kinh dị cho Mê Cung Đền Thờ (gắn lên Main Camera):
/// - Tự nhìn trước hướng chạy để quan sát góc tối ngã rẽ.
/// - Hỗ trợ rung chấn Trauma và cú lao cận cảnh (Jumpscare) vào mặt quái khi bị bắt.
/// </summary>
[DisallowMultipleComponent]
public sealed class ShrineMazeFollowCamera : MonoBehaviour
{
    [SerializeField] private Transform _target;
    [SerializeField] private ShrineMazePlayerController _player;
    [SerializeField] private Vector3 _cameraOffset = new Vector3(0f, 10.8f, -7.2f);
    [SerializeField] private float _lookAheadDist = 2.0f;
    [SerializeField] private float _smoothTime = 0.16f;
    [SerializeField] private float _maxShake = 0.55f;

    private Transform _cachedTransform;
    private Vector3 _velocity;
    private float _trauma;
    private bool _isJumpscaring;
    private Vector3 _jumpscareFocusPos;

    private void Awake()
    {
        // Lưu sẵn Transform và tự tìm nhân vật người chơi nếu chưa gán thủ công
        _cachedTransform = transform;
        if (_player == null) _player = FindFirstObjectByType<ShrineMazePlayerController>();
        if (_target == null && _player != null) _target = _player.transform;
    }

    public void BindTarget(Transform target, ShrineMazePlayerController player)
    {
        _target = target;
        _player = player;
        _isJumpscaring = false;
        if (_target != null && _cachedTransform != null)
        {
            _cachedTransform.position = _target.position + _cameraOffset;
            _cachedTransform.LookAt(_target.position + Vector3.up * 0.6f);
        }
    }

    public void AddTrauma(float amount)
    {
        _trauma = Mathf.Clamp01(_trauma + amount);
    }

    public void TriggerJumpscareZoom(Vector3 attackerPos)
    {
        // Chuyển sang góc quay cận mặt quái gây giật thót tim trong 0.6 giây
        _isJumpscaring = true;
        _jumpscareFocusPos = attackerPos + Vector3.up * 1.35f;
        _trauma = 1.0f;
    }

    public void StopJumpscare()
    {
        _isJumpscaring = false;
    }

    private void LateUpdate()
    {
        if (_isJumpscaring)
        {
            Vector3 closePos = _jumpscareFocusPos + (_cachedTransform.position - _jumpscareFocusPos).normalized * 2.1f;
            closePos.y = _jumpscareFocusPos.y + 0.35f;
            _cachedTransform.position = Vector3.Lerp(_cachedTransform.position, closePos, 18f * Time.deltaTime);
            _cachedTransform.LookAt(_jumpscareFocusPos);
            if (_trauma > 0f)
            {
                _cachedTransform.position += new Vector3(
                    (Mathf.PerlinNoise(Time.time * 42f, 0f) - 0.5f) * 0.45f,
                    (Mathf.PerlinNoise(0f, Time.time * 42f) - 0.5f) * 0.45f, 0f);
                _trauma = Mathf.Max(0f, _trauma - 1.5f * Time.deltaTime);
            }
            return;
        }

        if (_target == null) return;

        // Nhìn trước hướng di chuyển để phản xạ kịp ở các góc cua hành lang tối
        Vector3 lookAhead = _player != null ? _player.MoveVelocityDir * _lookAheadDist : Vector3.zero;
        Vector3 desired = _target.position + lookAhead + _cameraOffset;
        Vector3 smoothed = Vector3.SmoothDamp(_cachedTransform.position, desired, ref _velocity, _smoothTime);

        // Áp dụng rung chấn PerlinNoise khi nguy hiểm hoặc vừa dẫm bẫy
        if (_trauma > 0f)
        {
            float power = _trauma * _trauma;
            float t = Time.time * 28f;
            smoothed.x += (Mathf.PerlinNoise(t, 0f) * 2f - 1f) * _maxShake * power;
            smoothed.z += (Mathf.PerlinNoise(0f, t) * 2f - 1f) * _maxShake * power;
            _trauma = Mathf.Max(0f, _trauma - 1.9f * Time.deltaTime);
        }

        _cachedTransform.position = smoothed;
        _cachedTransform.LookAt(_target.position + Vector3.up * 0.6f);
    }
}`,
  },
  {
    id: "tpl-maze-director",
    fileName: "ShrineMazeDirector.cs",
    title: "9. Nhạc Trưởng Kinh Dị (2 Pha, Giờ Câm Lặng 5s, Cổng Ma & Jumpscare)",
    category: "shrine-maze",
    categoryLabel: "Mê Cung Đền Thờ",
    targetDevices: "Android / iOS · Complete 2-Phase Horror Loop",
    unityVersion: "Unity 2022.3 LTS / Unity 6 · URP",
    summary:
      "Điều phối trọn vẹn vòng chơi 45–90s/tầng: Pha 1 giải Phong Ấn (gọi quái + kích hoạt sự kiện Tắt Đèn 5s Giờ Câm Lặng), Pha 2 Đền Thờ Nổi Giận mở Cổng Thoát Thật, Cổng Ma Mimic bẫy người liều, Bùa Thế Mạng và Jumpscare cận cảnh.",
    highlights: [
      "Kết hợp đồng bộ Bản đồ, Bóng tối, Âm thanh tim đập, Camera Jumpscare và 3 loại AI",
      "Sự kiện Giờ Câm Lặng (Tắt đèn 5s): buộc người chơi đứng im giữ nút Nín Thở giữa bóng tối",
      "Toàn bộ logic chạy với 0 GC Alloc trong Update(), hỗ trợ Xem QC Hồi sinh & Chơi lại",
    ],
    code: `using UnityEngine;

/// <summary>
/// Nhạc trưởng điều phối toàn bộ vòng chơi Mê Cung Đền Thờ Kinh Dị (45–90 giây/tầng):
/// - Pha 1: Phá 2–3 Phong Ấn quanh Đền (mỗi lần vang chuông gọi Oni) + sự kiện Giờ Câm Lặng (tắt đèn 5s).
/// - Pha 2: Đền Thờ Nổi Giận (sương đỏ) -> Cổng Thoát Thật mở sáng xanh -> Chạy thoát trước khi hết giờ!
/// - Xử lý Dầu Đèn (nến + Đền), Bẫy Xương, Cổng Ma Mimic, Bùa Thế Mạng và Jumpscare cận cảnh.
/// </summary>
[DisallowMultipleComponent]
public sealed class ShrineMazeDirector : MonoBehaviour
{
    private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
    private static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");

    [Header("Tham chiếu các phân hệ trong Scene")]
    [SerializeField] private ShrineMazeGenerator _maze;
    [SerializeField] private ShrineDarknessController _darkness;
    [SerializeField] private ShrineMazeAudioManager _audio;
    [SerializeField] private ShrineMazePlayerController _player;
    [SerializeField] private ShrineStalkerAI[] _stalkers;
    [SerializeField] private ShrineMazeHudManager _hud;
    [SerializeField] private ShrineMazeFollowCamera _camera;

    [Header("Thời gian tầng (90–120 giây)")]
    [SerializeField] private float _minFloorSeconds = 90f;
    [SerializeField] private float _maxFloorSeconds = 120f;

    private int _currentFloor = 1;
    private float _floorTimer;
    private int _brokenSeals;
    private bool _isPlaying;
    private bool _isCrimsonPhase;
    private bool _shrineCompassUnlocked;
    private bool _usedAdRevive;

    // Trạng thái chuyển màn, Giờ Câm Lặng (3.5s) và Jumpscare (0.65s)
    private bool _isTransitioning;
    private float _transitionTimer;
    private bool _isBlackoutActive;
    private float _blackoutTimer;
    private bool _blackoutAlreadyHappened;
    private bool _isJumpscarePending;
    private float _jumpscareTimer;
    private string _pendingDeathReason = "CAUGHT BY A MONSTER!";

    private Transform _playerTransform;
    private Transform _guideArrowTransform;
    private Renderer _guideArrowRenderer;
    private MaterialPropertyBlock _arrowMpb;
    private string _cachedStepOnePrompt = "STEP 1: FOLLOW BLUE ARROW -> TOUCH 2 BLUE SEALS!";
    private string _cachedLockedDoorPrompt = "RED GATE IS LOCKED! Break 2 Blue Seals first!";

    private void Awake()
    {
        if (_maze == null) _maze = FindFirstObjectByType<ShrineMazeGenerator>();
        if (_darkness == null) _darkness = FindFirstObjectByType<ShrineDarknessController>();
        if (_audio == null) _audio = FindFirstObjectByType<ShrineMazeAudioManager>();
        if (_player == null) _player = FindFirstObjectByType<ShrineMazePlayerController>();
        if (_hud == null) _hud = FindFirstObjectByType<ShrineMazeHudManager>();
        // Nếu người dùng quên gắn ShrineMazeHudManager, tự động gắn vào Canvas để luôn hiện Đồng hồ & Nhiệm vụ
        if (_hud == null)
        {
            Canvas canvas = FindFirstObjectByType<Canvas>();
            if (canvas != null) _hud = canvas.gameObject.AddComponent<ShrineMazeHudManager>();
        }
        if (_camera == null) _camera = FindFirstObjectByType<ShrineMazeFollowCamera>();
        if (_stalkers == null || _stalkers.Length == 0)
        {
            _stalkers = FindObjectsByType<ShrineStalkerAI>(FindObjectsSortMode.None);
        }
        else
        {
            // Nếu kéo trực tiếp file .prefab từ Project vào Stalkers[] -> tự động Instantiate ra Scene!
            for (int i = 0; i < _stalkers.Length; i++)
            {
                if (_stalkers[i] != null && !_stalkers[i].gameObject.scene.IsValid())
                {
                    _stalkers[i] = Instantiate(_stalkers[i]);
                }
            }
        }
        if (_player != null && !_player.gameObject.scene.IsValid())
        {
            _player = Instantiate(_player);
        }
        _playerTransform = _player != null ? _player.transform : null;
        CreateFloatingGuideArrow();
    }

    private void Start()
    {
        RestartFromFloorOne();
    }

    private void Update()
    {
        float dt = Time.deltaTime;

        // 1. Đợi kết thúc cú Hù Jumpscare cận cảnh 0.65s rồi mới mở bảng Thua
        if (_isJumpscarePending)
        {
            _jumpscareTimer -= dt;
            if (_jumpscareTimer <= 0f)
            {
                _isJumpscarePending = false;
                if (_camera != null) _camera.StopJumpscare();
                if (_hud != null) _hud.SetGameOverVisible(true, !_usedAdRevive, _pendingDeathReason);
            }
            return;
        }

        // 2. Chuyển sang tầng kế tiếp sau khi thoát Cổng Thành Công
        if (_isTransitioning)
        {
            _transitionTimer -= dt;
            if (_transitionTimer <= 0f)
            {
                _isTransitioning = false;
                _currentFloor++;
                BeginFloor(_currentFloor, _player != null && _player.HasTalismanShield);
            }
            return;
        }

        if (!_isPlaying || _maze == null || _player == null) return;

        // 3. Đếm ngược đồng hồ sinh tồn 90–120s
        _floorTimer = Mathf.Max(0f, _floorTimer - dt);
        if (_hud != null)
        {
            _hud.UpdateTimer(_floorTimer);
            _hud.UpdatePlayerHealth(_player.Health);
            _hud.UpdateBars(_player.FuelRatio, _player.BreathRatio, _player.StaminaRatio);
        }
        if (_floorTimer <= 0f)
        {
            _pendingDeathReason = "TIME RAN OUT IN THE MAZE!";
            NotifyPlayerCaught(_playerTransform.position + _playerTransform.forward);
            return;
        }

        Vector3 pPos = _playerTransform.position;
        UpdateBlackoutEvent(dt);
        CheckWorldPickupsAndTraps(pPos);
        float nearestMonsterSqr = UpdateDangerAndAtmosphere(pPos);
        UpdateCompassAndExits(pPos);
        UpdateGuidedWorldLabelsAndPrompts(pPos, nearestMonsterSqr);
    }

    public void RestartFromFloorOne()
    {
        _currentFloor = 1;
        _usedAdRevive = false;
        _isTransitioning = false;
        _isJumpscarePending = false;
        if (_camera != null) _camera.StopJumpscare();
        if (_hud != null) _hud.SetGameOverVisible(false, false);
        BeginFloor(_currentFloor, false);
    }

    public void ReviveWithAdReward()
    {
        if (_usedAdRevive) return;
        _usedAdRevive = true;
        if (_hud != null) _hud.SetGameOverVisible(false, false);
        if (_player != null && _maze != null)
        {
            _player.ResetForNewFloor(_maze.CenterShrineWorldPos, true);
        }
        _floorTimer = Mathf.Max(_floorTimer, 45f);
        _isBlackoutActive = false;
        _isPlaying = true;
        if (_hud != null && _maze != null)
        {
            _hud.UpdateSealsAndTalisman(_brokenSeals, _maze.ActiveSealCount, true);
            _hud.UpdateBannerAlert("REVIVED WITH +45s & CHARM! FINISH THE MISSION!", new Color(0.35f, 1f, 0.72f, 1f));
        }
        SpawnStalkersForFloor(_currentFloor);
    }

    public void NotifyTalismanSaved(Vector3 attackerPos)
    {
        // Đẩy choáng toàn bộ quái quanh đó 2.8s và bật cảnh báo cứu mạng
        if (_audio != null) _audio.PlayTalismanSave();
        if (_camera != null) _camera.AddTrauma(0.75f);
        if (_hud != null) _hud.UpdateBannerAlert("CHARM SHIELD SAVED YOU — RUN AWAY!", new Color(1f, 0.9f, 0.3f, 1f));
        for (int i = 0; i < _stalkers.Length; i++)
        {
            if (_stalkers[i] != null && _stalkers[i].IsActive) _stalkers[i].StunKnockback(2.8f);
        }
    }

    public void NotifyHitSurvived(Vector3 attackerPos, int remainingHp)
    {
        if (_audio != null) _audio.PlayTalismanSave();
        if (_camera != null) _camera.AddTrauma(0.6f);
        if (_hud != null)
        {
            _hud.UpdatePlayerHealth(remainingHp);
            _hud.UpdateBannerAlert("MONSTER HIT YOU! (-1 HP) — RUN AWAY!", new Color(1f, 0.45f, 0.25f, 1f));
        }
        for (int i = 0; i < _stalkers.Length; i++)
        {
            if (_stalkers[i] != null && _stalkers[i].IsActive) _stalkers[i].StunKnockback(2.8f);
        }
    }

    public void NotifyPlayerCaught(Vector3 attackerPos)
    {
        if (!_isPlaying || _isJumpscarePending) return;
        if (_floorTimer > 0f) _pendingDeathReason = "CAUGHT BY A MONSTER!";
        _isPlaying = false;
        _isBlackoutActive = false;
        DeactivateAllStalkers();

        if (_audio != null) _audio.PlayJumpscare();
        if (_camera != null) _camera.TriggerJumpscareZoom(attackerPos);
        _isJumpscarePending = true;
        _jumpscareTimer = 0.65f;
    }

    private void BeginFloor(int floorNumber, bool keepTalisman)
    {
        if (_maze != null) _maze.GenerateMazeFloor(floorNumber);

        _brokenSeals = 0;
        _isCrimsonPhase = false;
        _shrineCompassUnlocked = false;
        _isBlackoutActive = false;
        _blackoutAlreadyHappened = false;
        _floorTimer = RollFloorTime(floorNumber);
        _isPlaying = true;

        if (_player != null && _maze != null)
        {
            _player.ResetForNewFloor(_maze.StartWorldPos, keepTalisman);
            _playerTransform = _player.transform;
        }

        if (_darkness != null && _playerTransform != null)
        {
            _darkness.BindTarget(_playerTransform);
            _darkness.ApplyAtmosphereForFloor(floorNumber, false);
        }
        if (_camera != null && _playerTransform != null)
        {
            _camera.BindTarget(_playerTransform, _player);
        }
        if (_hud != null && _maze != null)
        {
            RefreshCachedPromptStrings();
            _hud.UpdateFloor(floorNumber);
            _hud.UpdateTimer(_floorTimer);
            _hud.UpdateSealsAndTalisman(0, _maze.ActiveSealCount, keepTalisman);
            _hud.UpdateCompassHint("Follow BLUE ARROW -> Blue Seal");
            _hud.UpdateBannerAlert(
                string.Concat("MISSION: Break ", _maze.ActiveSealCount.ToString(), " Blue Seals — Follow the BLUE ARROW!"),
                new Color(0.78f, 0.88f, 1f, 1f));
        }

        SpawnStalkersForFloor(floorNumber);
    }

    private void UpdateBlackoutEvent(float dt)
    {
        if (!_isBlackoutActive) return;

        _blackoutTimer -= dt;
        // Trong Giờ Câm Lặng, nếu còn di chuyển mà không Nín Thở -> Bị phát hiện ngay!
        if (_player.IsMoving && !_player.IsHoldingBreath)
        {
            _player.EmitLoudNoise(22f, 0.5f);
            AlertAllStalkers(_playerTransform.position, true);
        }

        if (_blackoutTimer <= 0f)
        {
            _isBlackoutActive = false;
            if (_hud != null)
            {
                _hud.UpdateBannerAlert(
                    _isCrimsonPhase ? "RUN TO THE GREEN EXIT GATE NOW!" : "MISSION: Break remaining Blue Seals!",
                    new Color(0.85f, 0.92f, 1f, 1f));
            }
        }
    }

    private void CheckWorldPickupsAndTraps(Vector3 pPos)
    {
        // 1. Phá Phong Ấn -> Vang chuông gọi Oni & kích hoạt Pha 2 khi đủ Phong Ấn
        if (_maze.TryBreakNearestSeal(pPos, 1.65f, out Vector3 sealPos))
        {
            _brokenSeals++;
            RefreshCachedPromptStrings();
            if (_audio != null) _audio.PlaySealBroken();
            if (_camera != null) _camera.AddTrauma(0.45f);
            AlertAllStalkers(sealPos, false);

            if (_brokenSeals >= _maze.ActiveSealCount)
            {
                EnterCrimsonEscapePhase();
            }
            else if (_currentFloor >= 2 && !_blackoutAlreadyHappened)
            {
                TriggerBlackoutEvent();
            }
            else if (_hud != null)
            {
                _hud.UpdateBannerAlert("SEAL BROKEN! Follow the BLUE ARROW to the next Seal!", new Color(0.45f, 0.90f, 1f, 1f));
            }
        }

        // 2. Nhặt Nến Dầu hồi sáng Đèn Pin
        if (_maze.TryCollectCandle(pPos, 1.45f))
        {
            _player.RefillFuel(0.55f);
        }

        // 3. Nhặt Bùa Thế Mạng tại Đền Trung Tâm
        if (_maze.TryCollectTalisman(pPos, 1.55f))
        {
            _player.GrantTalisman();
            if (_hud != null) _hud.UpdateBannerAlert("GOLD CHARM COLLECTED! Survives 1 lethal hit!", new Color(1f, 0.9f, 0.35f, 1f));
        }

        // 4. Bước vào Đền Thờ Trung Tâm -> Nạp thêm dầu + Mở La bàn phân biệt Cổng Thật/Giả
        Vector3 toShrine = _maze.CenterShrineWorldPos - pPos;
        toShrine.y = 0f;
        if (toShrine.sqrMagnitude <= 2.5f * 2.5f)
        {
            _player.RefillFuel(0.12f * Time.deltaTime);
            if (!_shrineCompassUnlocked)
            {
                _shrineCompassUnlocked = true;
                if (_camera != null) _camera.AddTrauma(0.28f);
                if (_hud != null) _hud.UpdateBannerAlert("GOLD SHRINE: FLASHLIGHT OIL REFILLED!", new Color(1f, 0.86f, 0.30f, 1f));
            }
        }

        // 5. Dẫm Bẫy Xương / Lá Khô (Nếu không Nín Thở đi lén -> Kêu RẮC! gọi Oni húc tới!)
        if (!_player.IsHoldingBreath && _player.IsMoving && _maze.TryStepOnNoiseTrap(pPos, 1.05f, Time.time, out Vector3 trapPos))
        {
            if (_audio != null) _audio.PlayBoneTrap();
            if (_camera != null) _camera.AddTrauma(0.5f);
            _player.EmitLoudNoise(15f, 0.8f);
            AlertAllStalkers(trapPos, true);
            if (_hud != null) _hud.UpdateBannerAlert("CRACK! BONE TRAP — ONI IS CHARGING!", new Color(1f, 0.32f, 0.25f, 1f));
        }

        if (_hud != null) _hud.UpdateSealsAndTalisman(_brokenSeals, _maze.ActiveSealCount, _player.HasTalismanShield);
    }

    private void TriggerBlackoutEvent()
    {
        _blackoutAlreadyHappened = true;
        _isBlackoutActive = true;
        _blackoutTimer = 3.5f;
        if (_audio != null) _audio.PlayBlackoutAlert();
        if (_camera != null) _camera.AddTrauma(0.55f);
        if (_hud != null) _hud.UpdateBannerAlert("SILENCE HOUR (3.5s): STOP MOVING & HOLD HIDE!", new Color(1f, 0.22f, 0.22f, 1f));
    }

    private void EnterCrimsonEscapePhase()
    {
        _isCrimsonPhase = true;
        _floorTimer += 15f;
        _maze.SetTrueExitUnlocked(true);
        if (_darkness != null) _darkness.ApplyAtmosphereForFloor(_currentFloor, true);
        if (_hud != null) _hud.UpdateBannerAlert("EXIT DOOR OPEN (+15s)! FOLLOW THE GREEN ARROW!", new Color(0.25f, 1f, 0.72f, 1f));

        for (int i = 0; i < _stalkers.Length; i++)
        {
            if (_stalkers[i] != null && _stalkers[i].IsActive) _stalkers[i].SetCrimsonEnraged(true);
        }
    }

    private void UpdateCompassAndExits(Vector3 pPos)
    {
        // La bàn + Mũi tên 3D dưới chân luôn chỉ rõ hướng Phong Ấn (Xanh dương) hoặc Cửa Thoát (Xanh lá)
        if (!_isCrimsonPhase)
        {
            if (_maze.TryGetNearestActiveSeal(pPos, out Vector3 sealPos))
            {
                Vector3 ds = sealPos - pPos;
                UpdateFloatingArrow(pPos, sealPos, new Color(0.22f, 0.88f, 1f, 1f));
                if (_hud != null) _hud.UpdateCompassHint(GetTargetCompassText("SEAL", ds.x, ds.z));
            }
            else if (_hud != null)
            {
                _hud.UpdateCompassHint("Visit Center Shrine for Charm");
            }
        }
        else
        {
            Vector3 d = _maze.TrueExitWorldPos - pPos;
            UpdateFloatingArrow(pPos, _maze.TrueExitWorldPos, new Color(0.18f, 1.0f, 0.58f, 1f));
            if (_hud != null) _hud.UpdateCompassHint(GetTargetCompassText("EXIT DOOR", d.x, d.z));
        }

        if (!_isCrimsonPhase) return;

        // Chạm Cổng Thoát Thật -> Qua Tầng!
        Vector3 toTrue = _maze.TrueExitWorldPos - pPos;
        toTrue.y = 0f;
        if (toTrue.sqrMagnitude <= 1.75f * 1.75f)
        {
            _isPlaying = false;
            _isTransitioning = true;
            _transitionTimer = 1.0f;
            DeactivateAllStalkers();
            if (_audio != null) _audio.PlayVictory();
            if (_hud != null) _hud.UpdateBannerAlert("ESCAPED! ENTERING NEXT FLOOR...", new Color(0.25f, 1f, 0.72f, 1f));
            return;
        }

        // Chạm nhầm Cổng Ma Mimic -> Nổ biến mất & báo động toàn bộ quái!
        if (_maze.HasFakeExit)
        {
            Vector3 toFake = _maze.FakeExitWorldPos - pPos;
            toFake.y = 0f;
            if (toFake.sqrMagnitude <= 1.75f * 1.75f)
            {
                _maze.DismissFakeExit();
                if (_audio != null) _audio.PlayOniRoar();
                if (_camera != null) _camera.AddTrauma(0.7f);
                AlertAllStalkers(pPos, true);
                if (_hud != null) _hud.UpdateBannerAlert("FAKE MIMIC GATE! MONSTERS ALERTED!", new Color(1f, 0.15f, 0.25f, 1f));
            }
        }
    }

    private float UpdateDangerAndAtmosphere(Vector3 pPos)
    {
        float nearestSqr = float.MaxValue;
        for (int i = 0; i < _stalkers.Length; i++)
        {
            ShrineStalkerAI ai = _stalkers[i];
            if (ai == null || !ai.IsActive) continue;
            Vector3 diff = ai.transform.position - pPos;
            diff.y = 0f;
            if (diff.sqrMagnitude < nearestSqr) nearestSqr = diff.sqrMagnitude;
        }

        const float alertSqr = 13f * 13f;
        float danger01 = nearestSqr < alertSqr ? Mathf.Clamp01(1f - (nearestSqr / alertSqr)) : 0f;

        if (_darkness != null)
        {
            _darkness.UpdateState(danger01, _player.FuelRatio, _player.IsHoldingBreath, _isBlackoutActive, _player.IsWitchCursed);
        }
        if (_audio != null)
        {
            _audio.UpdatePlayerAudioState(danger01, _player.IsMoving, _player.IsSprinting, _player.IsHoldingBreath);
        }
        if (_hud != null)
        {
            _hud.UpdateHorrorVignette(danger01, _isBlackoutActive, _player.BreathRatio);
        }
        return nearestSqr;
    }

    private void RefreshCachedPromptStrings()
    {
        int remain = _maze != null ? Mathf.Max(0, _maze.ActiveSealCount - _brokenSeals) : 0;
        _cachedStepOnePrompt = string.Concat("STEP 1: FOLLOW BLUE ARROW -> TOUCH ", remain.ToString(), " BLUE SEAL(S)!");
        _cachedLockedDoorPrompt = string.Concat("RED GATE IS LOCKED! Break ", remain.ToString(), " Blue Seal(s) first!");
    }

    private void UpdateGuidedWorldLabelsAndPrompts(Vector3 pPos, float nearestMonsterSqr)
    {
        if (_hud == null || _maze == null) return;

        // 1. Vẽ nhãn tên nổi trực tiếp trên các vật thể đang ở gần tầm nhìn (giúp trẻ em nhận biết ngay)
        _hud.BeginWorldTags();
        float nearestSealSqr = float.MaxValue;
        int sealCount = _maze.ActiveSealCount;
        for (int i = 0; i < sealCount; i++)
        {
            if (_maze.IsSealBroken(i)) continue;
            Vector3 sp = _maze.GetSealPos(i);
            float sqr = HorizontalSqr(sp, pPos);
            if (sqr < nearestSealSqr) nearestSealSqr = sqr;
            _hud.PushWorldTag(sp, pPos, "BLUE SEAL (TOUCH!)", new Color(0.28f, 0.90f, 1f, 1f), 19f * 19f);
        }

        if (_isCrimsonPhase)
        {
            _hud.PushWorldTag(_maze.TrueExitWorldPos, pPos, "GREEN EXIT (RUN IN!)", new Color(0.22f, 1f, 0.58f, 1f), 28f * 28f);
        }
        else
        {
            _hud.PushWorldTag(_maze.TrueExitWorldPos, pPos, "RED GATE (LOCKED)", new Color(1f, 0.30f, 0.30f, 1f), 18f * 18f);
        }

        if (_maze.HasFakeExit)
        {
            string fakeLbl = _shrineCompassUnlocked ? "FAKE GATE (TRAP!)" : "GATE?";
            Color fakeClr = _shrineCompassUnlocked ? new Color(1f, 0.32f, 0.65f, 1f) : new Color(0.55f, 0.90f, 0.78f, 1f);
            _hud.PushWorldTag(_maze.FakeExitWorldPos, pPos, fakeLbl, fakeClr, 16f * 16f);
        }

        _hud.PushWorldTag(_maze.CenterShrineWorldPos, pPos, "GOLD SHRINE (+OIL)", new Color(1f, 0.84f, 0.25f, 1f), 14f * 14f);
        if (_maze.HasTalismanPickup)
        {
            _hud.PushWorldTag(_maze.TalismanWorldPos, pPos, "GOLD SHIELD!", new Color(1f, 0.94f, 0.35f, 1f), 14f * 14f);
        }

        float nearestCandleSqr = float.MaxValue;
        int candleCount = _maze.ActiveCandleCount;
        for (int i = 0; i < candleCount; i++)
        {
            if (_maze.IsCandleUsed(i)) continue;
            Vector3 cp = _maze.GetCandlePos(i);
            float sqr = HorizontalSqr(cp, pPos);
            if (sqr < nearestCandleSqr) nearestCandleSqr = sqr;
            _hud.PushWorldTag(cp, pPos, "CANDLE (+OIL)", new Color(1f, 0.78f, 0.25f, 1f), 13f * 13f);
        }

        float nearestTrapSqr = float.MaxValue;
        int trapCount = _maze.ActiveTrapCount;
        for (int i = 0; i < trapCount; i++)
        {
            Vector3 tp = _maze.GetTrapPos(i);
            float sqr = HorizontalSqr(tp, pPos);
            if (sqr < nearestTrapSqr) nearestTrapSqr = sqr;
            _hud.PushWorldTag(tp, pPos, "TRAP! (HOLD HIDE)", new Color(0.95f, 0.78f, 0.45f, 1f), 7.5f * 7.5f);
        }

        // 2. Chọn dòng lệnh hướng dẫn rõ nhất theo tình huống ngay trước mặt người chơi
        float trueExitSqr = HorizontalSqr(_maze.TrueExitWorldPos, pPos);
        float shrineSqr = HorizontalSqr(_maze.CenterShrineWorldPos, pPos);
        float talismanSqr = _maze.HasTalismanPickup ? HorizontalSqr(_maze.TalismanWorldPos, pPos) : float.MaxValue;

        if (_isBlackoutActive)
        {
            _hud.UpdateActionPrompt("BLACKOUT! HOLD [HIDE] AND STAND COMPLETELY STILL!", new Color(1f, 0.32f, 0.32f, 1f));
        }
        else if (nearestMonsterSqr <= 7.5f * 7.5f)
        {
            _hud.UpdateActionPrompt("DANGER! MONSTER CLOSE -> HOLD [HIDE] & STOP MOVING!", new Color(1f, 0.36f, 0.30f, 1f));
        }
        else if (_isCrimsonPhase && trueExitSqr <= 6.5f * 6.5f)
        {
            _hud.UpdateActionPrompt("GREEN EXIT IS OPEN! WALK THROUGH THE GATE TO WIN!", new Color(0.24f, 1f, 0.62f, 1f));
        }
        else if (!_isCrimsonPhase && trueExitSqr <= 5.5f * 5.5f)
        {
            _hud.UpdateActionPrompt(_cachedLockedDoorPrompt, new Color(1f, 0.36f, 0.34f, 1f));
        }
        else if (nearestSealSqr <= 5.5f * 5.5f)
        {
            _hud.UpdateActionPrompt("BLUE SEAL NEARBY! WALK RIGHT INTO IT TO BREAK IT!", new Color(0.32f, 0.92f, 1f, 1f));
        }
        else if (nearestTrapSqr <= 3.8f * 3.8f)
        {
            _hud.UpdateActionPrompt("BONE TRAP ON FLOOR! HOLD [HIDE] TO WALK QUIETLY!", new Color(1f, 0.84f, 0.32f, 1f));
        }
        else if (talismanSqr <= 4.5f * 4.5f)
        {
            _hud.UpdateActionPrompt("GOLD SHIELD! TOUCH TO BLOCK 1 MONSTER HIT!", new Color(1f, 0.94f, 0.35f, 1f));
        }
        else if (nearestCandleSqr <= 4.5f * 4.5f)
        {
            _hud.UpdateActionPrompt("ORANGE CANDLE! TOUCH TO RECHARGE FLASHLIGHT OIL!", new Color(1f, 0.78f, 0.28f, 1f));
        }
        else if (shrineSqr <= 3.6f * 3.6f)
        {
            _hud.UpdateActionPrompt("GOLD SHRINE! RECHARGING YOUR FLASHLIGHT OIL...", new Color(1f, 0.88f, 0.35f, 1f));
        }
        else if (_player.FuelRatio < 0.25f)
        {
            _hud.UpdateActionPrompt("LIGHT LOW! FIND AN ORANGE CANDLE OR GOLD SHRINE!", new Color(1f, 0.68f, 0.24f, 1f));
        }
        else if (_isCrimsonPhase)
        {
            _hud.UpdateActionPrompt("STEP 2: FOLLOW GREEN ARROW -> RUN INTO GREEN EXIT!", new Color(0.25f, 1f, 0.62f, 1f));
        }
        else
        {
            _hud.UpdateActionPrompt(_cachedStepOnePrompt, new Color(0.78f, 0.92f, 1f, 1f));
        }
    }

    private static float HorizontalSqr(Vector3 a, Vector3 b)
    {
        float dx = a.x - b.x;
        float dz = a.z - b.z;
        return dx * dx + dz * dz;
    }

    private void SpawnStalkersForFloor(int floorNumber)
    {
        if (_stalkers == null || _maze == null) return;
        int maxActive = floorNumber == 1 ? 1 : Mathf.Clamp(1 + (floorNumber / 2), 2, _stalkers.Length);

        for (int i = 0; i < _stalkers.Length; i++)
        {
            ShrineStalkerAI ai = _stalkers[i];
            if (ai == null) continue;
            if (i < maxActive)
            {
                Vector3 pos = (i == 0 || !_maze.TryGetRandomWalkableCell(_maze.StartGridCell, 5, out Vector2Int c))
                    ? _maze.CenterShrineWorldPos
                    : _maze.GridToWorld(c.x, c.y, 0.05f);
                ai.ActivateStalker(pos, floorNumber, _maze, _player);
            }
            else
            {
                ai.DeactivateStalker();
            }
        }
    }

    private void CreateFloatingGuideArrow()
    {
        // Tạo sẵn mũi tên 3D phát sáng ở trước mặt nhân vật để chỉ thẳng tới Phong Ấn hoặc Cửa Thoát
        _arrowMpb = new MaterialPropertyBlock();
        GameObject arrowRoot = new GameObject("Auto_ObjectiveGuideArrow");
        arrowRoot.transform.SetParent(transform, false);
        GameObject body = GameObject.CreatePrimitive(PrimitiveType.Cube);
        body.transform.SetParent(arrowRoot.transform, false);
        body.transform.localScale = new Vector3(0.24f, 0.08f, 0.78f);
        Collider col = body.GetComponent<Collider>();
        if (col != null) col.enabled = false;
        _guideArrowRenderer = body.GetComponent<Renderer>();
        _guideArrowTransform = arrowRoot.transform;
    }

    private void UpdateFloatingArrow(Vector3 pPos, Vector3 targetPos, Color arrowColor)
    {
        if (_guideArrowTransform == null) return;
        Vector3 dir = targetPos - pPos;
        dir.y = 0f;
        if (dir.sqrMagnitude < 0.25f) return;
        dir.Normalize();

        _guideArrowTransform.position = pPos + dir * 1.45f + Vector3.up * 0.28f;
        _guideArrowTransform.rotation = Quaternion.LookRotation(dir, Vector3.up);
        if (_guideArrowRenderer != null)
        {
            _arrowMpb.Clear();
            _arrowMpb.SetColor(BaseColorId, arrowColor);
            _arrowMpb.SetColor(EmissionColorId, arrowColor * 1.8f);
            _guideArrowRenderer.SetPropertyBlock(_arrowMpb);
        }
    }

    private void AlertAllStalkers(Vector3 worldPos, bool triggerOniCharge)
    {
        for (int i = 0; i < _stalkers.Length; i++)
        {
            if (_stalkers[i] != null && _stalkers[i].IsActive)
            {
                _stalkers[i].AlertToWorldPoint(worldPos, triggerOniCharge);
            }
        }
    }

    private void DeactivateAllStalkers()
    {
        for (int i = 0; i < _stalkers.Length; i++)
        {
            if (_stalkers[i] != null) _stalkers[i].DeactivateStalker();
        }
    }

    private float RollFloorTime(int floorNumber)
    {
        float t = Mathf.Lerp(_minFloorSeconds, _maxFloorSeconds, Mathf.Clamp01((floorNumber - 1) * 0.16f));
        return Mathf.Clamp(Mathf.Round(t), 65f, 120f);
    }

    private static string GetTargetCompassText(string label, float dx, float dz)
    {
        int dist = Mathf.RoundToInt(Mathf.Sqrt(dx * dx + dz * dz));
        string dir;
        if (Mathf.Abs(dx) > Mathf.Abs(dz) * 1.4f)
        {
            dir = dx >= 0f ? "RIGHT (E)" : "LEFT (W)";
        }
        else if (Mathf.Abs(dz) > Mathf.Abs(dx) * 1.4f)
        {
            dir = dz >= 0f ? "UP (N)" : "DOWN (S)";
        }
        else
        {
            dir = dz >= 0f ? (dx >= 0f ? "UP-RIGHT" : "UP-LEFT") : (dx >= 0f ? "DOWN-RIGHT" : "DOWN-LEFT");
        }
        return string.Concat(label, ": ", dir, " ~", dist.ToString(), "m");
    }
}`,
  },
];
