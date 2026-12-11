
import * as THREE from "three";

import { Game } from "./game.js";

// ========================================
// X-Roll-Jump-Run
// Main Controller
// ========================================

class Main {
    constructor() {
        this.canvas = document.getElementById("game-canvas");
        this.loadingScreen = document.getElementById("loading-screen");

        this.game = null;
        this.renderer = null;
        this.scene = null;
        this.camera = null;

        this.clock = new THREE.Clock();

        this.isRunning = false;

        this.init();
    }

    // 初期化
    init() {
        this.createScene();
        this.createCamera();
        this.createRenderer();

        this.game = new Game(
            this.scene,
            this.camera,
            this.renderer
        );

        this.resize();
        window.addEventListener("resize", () => this.resize());

        this.start();
    }

    // 3D空間
    createScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x101018);

        this.scene.fog = new THREE.Fog(
            0x101018,
            20,
            100
        );
    }

    // カメラ
    createCamera() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        const aspect = width / height;

        const viewHeight = 12;

        this.camera = new THREE.OrthographicCamera(
            -viewHeight * aspect / 2,
             viewHeight * aspect / 2,
             viewHeight / 2,
            -viewHeight / 2,
            0.1,
            200
        );

        this.camera.position.set(0, 6, 20);
        this.camera.lookAt(0, 4, 0);
    }

    // レンダラー
    createRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: false,
            powerPreference: "low-power"
        });

        this.renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 1.5)
        );

        this.renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

        this.renderer.shadowMap.enabled = false;
    }

    // 画面サイズ変更
    resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        const aspect = width / height;

        const viewHeight = 12;

        this.camera.left = -viewHeight * aspect / 2;
        this.camera.right = viewHeight * aspect / 2;
        this.camera.top = viewHeight / 2;
        this.camera.bottom = -viewHeight / 2;

        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height);
    }

    // ゲーム開始
    start() {
        this.isRunning = true;

        if (this.loadingScreen) {
            this.loadingScreen.classList.add("hidden");
        }

        this.animate();
    }

    // メインループ
    animate() {
        if (!this.isRunning) return;

        requestAnimationFrame(() => this.animate());

        const deltaTime = Math.min(
            this.clock.getDelta(),
            0.05
        );

        this.game.update(deltaTime);

        this.renderer.render(
            this.scene,
            this.camera
        );
    }
}

// ========================================
// 起動
// ========================================

window.addEventListener("DOMContentLoaded", () => {
    new Main();
});
