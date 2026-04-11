let faceLandmarker;
let video = null;
let canvas = null;
let ctx = null;
let lastVideoTime = -1;

// 1. 初始化模型 (使用官方最穩定的 Tasks Vision)
async function setupFaceDetection() {
    const vision = await fficialMediaPipeTasksVision(); // 取得 vision 套件
    const filesetResolver = await vision.FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
    );
    
    faceLandmarker = await vision.FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
            delegate: "GPU"
        },
        outputFaceBlendshapes: true,
        runningMode: "VIDEO",
        numFaces: 1
    });
    console.log("✅ AI 模型載入成功 (官方架構版)");
}

// 幫助函式：取得 MediaPipe 套件
async function fficialMediaPipeTasksVision() {
    return typeof createFaceLandmarker === 'undefined' ? window.officialMediaPipeTasksVision : window;
}

// 2. 偵測循環 (直接抓取每一影格)
async function detectFace() {
    if (!faceLandmarker || !video || video.readyState < 2) {
        window.requestAnimationFrame(detectFace);
        return;
    }

    if (video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        const results = faceLandmarker.detectForVideo(video, performance.now());

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (results.faceLandmarks && results.faceLandmarks.length > 0) {
            // 抓取第 33 號點 (左眼角)
            const point = results.faceLandmarks[0][33];
            
            // 轉換比例 (模型回傳 0~1 的比例，要乘上畫布寬高)
            const x = point.x * canvas.width;
            const y = point.y * canvas.height;

            drawOnLandmark(x, y);
        }
    }
    window.requestAnimationFrame(detectFace);
}

function drawOnLandmark(x, y) {
    ctx.fillStyle = "#00FF00"; // 螢光綠
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
}

// 3. 開啟鏡頭 (保持你原有的 UI 邏輯)
async function requestCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        video = document.createElement('video');
        video.id = 'webcam-video';
        video.srcObject = stream;
        video.autoplay = true;
        video.playsInline = true;

        const container = document.querySelector('.camera-box');
        canvas = document.getElementById('makeup-canvas');
        ctx = canvas.getContext('2d');

        container.innerHTML = '';
        container.appendChild(video);
        container.appendChild(canvas);

        video.onloadedmetadata = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            detectFace();
        };

        document.getElementById('step-start').classList.add('hidden');
        document.getElementById('step-main').classList.remove('hidden');
        await setupFaceDetection(); // 啟動後載入模型
    } catch (err) {
        console.error("啟動失敗:", err);
    }
}
