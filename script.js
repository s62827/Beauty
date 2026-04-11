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
            refineLandmarks: true,
            solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh'
        };
        detector = await faceLandmarksDetection.createDetector(model, detectorConfig);
        console.log("✅ AI 臉部偵測模型已就緒");
    } catch (err) {
        console.error("❌ 模型載入失敗:", err);
    }
}

// 頁面載入後立刻執行
setupFaceDetection();

async function detectFace() {
    console.log("偵測中的影片尺寸:", video.videoWidth, "x", video.videoHeight);
    
    if (!detector || !video || video.readyState < 2) {
        requestAnimationFrame(detectFace);
        return;
    }

    try {
       const faces = await detector.estimateFaces(video, {
            flipHorizontal: true, // 核心：將這裡設為 true，讓偵測座標與鏡像畫面同步
            staticImageMode: false});
        
        // --- 偵測日誌 ---
        if (faces.length > 0) {
            console.log("找到臉了！座標：", faces[0].keypoints[33]); 
        } else {
            // 如果一直顯示 0，代表 AI 看不懂畫面，請增加光線或靠近鏡頭
            console.log("偵測中，但沒看到臉..."); 
        }

        // 強制設定畫布背景為透明，確保沒有被遮擋
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (faces.length > 0) {
            const keypoints = faces[0].keypoints;
            const leftEye = keypoints[33]; 
            
            // 畫一個超級大的顯眼圓點來測試
            ctx.fillStyle = "red"; // 先用紅色最明顯
            ctx.beginPath();
            ctx.arc(leftEye.x, leftEye.y, 15, 0, Math.PI * 2);
            ctx.fill();
            
            // 畫一條橫跨畫面的線，確認 Canvas 真的有在動
            ctx.strokeStyle = "yellow";
            ctx.lineWidth = 2;
            ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
        }
    } catch (err) {
        console.error("偵測過程出錯:", err);
    }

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
