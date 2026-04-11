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

// 3. 偵測循環
async function detectFace() {
    // 如果模型或影片還沒準備好，就跳過這一次，等下一影格
    if (!detector || !video || video.readyState < 2) {
        requestAnimationFrame(detectFace);
        return;
    }

    try {
        const faces = await detector.estimateFaces(video);
        ctx.clearRect(0, 0, canvas.width, canvas.height); // 清除舊畫面

        if (faces && faces.length > 0) {
            const keypoints = faces[0].keypoints;
            
            // 點 33 是左眼角
            const leftEye = keypoints[33]; 
            
            if (leftEye) {
                drawOnLandmark(leftEye);
            }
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
        
        video = document.createElement('video');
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
            console.log("🎬 影片已載入，啟動偵測循環...");
            detectFace(); 
        };

        document.getElementById('step-start').classList.add('hidden');
        document.getElementById('step-main').classList.remove('hidden');

    } catch (err) {
        console.error("鏡頭啟動失敗:", err);
        alert("無法開啟鏡頭，請檢查 HTTPS 或權限。");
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