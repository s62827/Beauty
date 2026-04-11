// 1. 全域變數
let video = null;
let canvas = null;
let ctx = null;
let detector = null;

// 2. 初始化模型 (優化版)
async function setupFaceDetection() {
    console.log("正在載入 AI 模型...");
    try {
        const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
        const detectorConfig = {
            runtime: 'tfjs',
            refineLandmarks: true, // 取得更細緻的五官地標
            maxFaces: 1,           // 只偵測一張臉以提高效能
            // 這裡嘗試降低門檻，讓模型「不那麼挑剔」
            minFaceDetectionConfidence: 0.3, 
            minFacePresenceConfidence: 0.3
        };
        detector = await faceLandmarksDetection.createDetector(model, detectorConfig);
        console.log("✅ AI 臉部偵測模型已就緒");
    } catch (err) {
        console.error("❌ 模型載入失敗:", err);
    }
}

// 頁面載入後立刻執行
setupFaceDetection();

let frameCount = 0; // 用來確認程式真的有在跑

async function detectFace() {
    if (!detector || !video || video.readyState < 2) {
        requestAnimationFrame(detectFace);
        return;
    }

    try {
        // 使用 VIDEO 模式參數
        const faces = await detector.estimateFaces(video, {
            flipHorizontal: true, // 與 CSS 鏡像同步
            staticImageMode: false
        });

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (faces && faces.length > 0) {
            const keypoints = faces[0].keypoints;
            const leftEye = keypoints[33]; 

            if (leftEye) {
                // 如果偵測到，在主控台印出座標
                if (frameCount % 30 === 0) console.log("📍 偵測到臉部座標：", leftEye.x, leftEye.y);

                // 改用亮綠色圓點測試
                ctx.fillStyle = "#00FF00"; 
                ctx.beginPath();
                ctx.arc(leftEye.x, leftEye.y, 10, 0, Math.PI * 2);
                ctx.fill();
            }
        } else {
            // 每 60 影格提示一次沒看到臉，避免洗版
            if (frameCount % 60 === 0) console.log("🔍 搜尋臉部中...");
        }
    } catch (err) {
        console.error("偵測異常:", err);
    }

    frameCount++;
    requestAnimationFrame(detectFace);
}
function drawOnLandmark(point) {
    ctx.fillStyle = "rgba(255, 192, 203, 0.9)"; // 加深一點粉色
    ctx.beginPath();
    ctx.arc(point.x, point.y, 8, 0, Math.PI * 2);
    ctx.fill();
}

// 4. 開啟鏡頭
async function requestCamera() {
    try {
        console.log("正在請求鏡頭權限...");
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: "user" }, 
            audio: false 
        });
        
        // 1. 建立影片元素 (只建立一次！)
        video = document.createElement('video');
        video.id = 'webcam-video'; // 設定 ID 給 CSS 翻轉使用
        video.srcObject = stream;
        video.autoplay = true;
        video.playsInline = true;
        
        // 2. 設定影片樣式
        video.style.width = "100%";
        video.style.height = "100%";
        video.style.objectFit = "cover";

        // 3. 取得容器與畫布
        const container = document.querySelector('.camera-box');
        canvas = document.getElementById('makeup-canvas');
        ctx = canvas.getContext('2d');

        // 4. 清除狀態文字並放入影片與畫布
        container.innerHTML = ''; 
        container.appendChild(video);
        container.appendChild(canvas); 

        // 5. 設定畫布尺寸並啟動偵測
        video.onloadedmetadata = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            console.log("🎬 影片已載入，解析度：", canvas.width, "x", canvas.height);
            detectFace(); 
        };

        // 6. 切換介面
        document.getElementById('step-start').classList.add('hidden');
        document.getElementById('step-main').classList.remove('hidden');

    } catch (err) {
        console.error("鏡頭啟動失敗:", err);
        alert("無法開啟鏡頭，請檢查權限。");
    }
}

// --- 其他功能保留 ---
function selectCategory(cat) { console.log("選擇類別:", cat); }
function goToCompare() {
    document.getElementById('step-main').classList.add('hidden');
    document.getElementById('step-compare').classList.remove('hidden');
}
function resetTryOn() {
    document.getElementById('step-compare').classList.add('hidden');
    document.getElementById('step-main').classList.remove('hidden');
}
