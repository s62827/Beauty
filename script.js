// 1. 全域變數
let video = null;
let canvas = null;
let ctx = null;
let detector = null;

// 2. 初始化模型 (優化版：降低門檻並明確設定 VIDEO 模式)
async function setupFaceDetection() {
    console.log("正在載入 AI 模型...");
    try {
        const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
        const detectorConfig = {
            runtime: 'tfjs',
            refineLandmarks: true, // 取得更細緻的五官地標
            maxFaces: 1,           // 限制偵測一張臉以提升效能
            // 降低門檻，讓模型在光線普通時也能抓到臉
            minFaceDetectionConfidence: 0.3, 
            minFacePresenceConfidence: 0.3
        };
        detector = await faceLandmarksDetection.createDetector(model, detectorConfig);
        console.log("✅ AI 臉部偵測模型已就緒");
    } catch (err) {
        console.error("❌ 模型載入失敗:", err);
    }
}

setupFaceDetection();

// 3. 偵測循環
let frameCount = 0;
async function detectFace() {
    // 檢查準備狀態
    if (!detector || !video || video.readyState < 2) {
        requestAnimationFrame(detectFace);
        return;
    }

    try {
        // 重要：加入 flipHorizontal 同步你的 CSS 鏡像效果
        const faces = await detector.estimateFaces(video, {
            flipHorizontal: true, 
            staticImageMode: false
        });

        ctx.clearRect(0, 0, canvas.width, canvas.height); 

        if (faces && faces.length > 0) {
            const keypoints = faces[0].keypoints;
            
            // 點 33 是左眼角
            const leftEye = keypoints[33]; 
            
            if (leftEye) {
                // 每 30 幀在控制台印一次座標，確認有在跑
                if (frameCount % 30 === 0) console.log("📍 抓到臉了！座標：", leftEye.x, leftEye.y);
                drawOnLandmark(leftEye);
            }
        } else {
            if (frameCount % 60 === 0) console.log("🔍 搜尋臉部中... (請確保臉部在畫面中央且光線充足)");
        }
    } catch (err) {
        console.error("偵測過程出錯:", err);
    }

    frameCount++;
    requestAnimationFrame(detectFace);
}

function drawOnLandmark(point) {
    ctx.fillStyle = "#00FF00"; // 改用亮綠色，在畫面中最顯眼，方便確認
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
        
        video = document.createElement('video');
        video.id = 'webcam-video'; // 設定 ID 給 CSS 鏡像使用
        video.srcObject = stream;
        video.autoplay = true;
        video.playsInline = true;
        video.style.width = "100%";
        video.style.height = "100%";
        video.style.objectFit = "cover";

        const container = document.querySelector('.camera-box');
        canvas = document.getElementById('makeup-canvas');
        ctx = canvas.getContext('2d');

        container.innerHTML = ''; 
        container.appendChild(video);
        container.appendChild(canvas); 

        video.onloadedmetadata = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            console.log("🎬 影片解析度：", canvas.width, "x", canvas.height);
            detectFace(); 
        };

        document.getElementById('step-start').classList.add('hidden');
        document.getElementById('step-main').classList.remove('hidden');

    } catch (err) {
        console.error("鏡頭啟動失敗:", err);
        alert("無法開啟鏡頭，請確認是否為 HTTPS 環境並允許權限。");
    }
}

// 其他按鈕功能
function selectCategory(cat) { console.log("選擇類別:", cat); }
function goToCompare() {
    document.getElementById('step-main').classList.add('hidden');
    document.getElementById('step-compare').classList.remove('hidden');
}
function resetTryOn() {
    document.getElementById('step-compare').classList.add('hidden');
    document.getElementById('step-main').classList.remove('hidden');
}
