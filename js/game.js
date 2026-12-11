
import * as THREE from "three";

export class Game {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;

        this.elapsedTime = 0;
        this.isPaused = false;

        this.player = null;
        this.stageObjects = [];

        this.init();
    }

    // ゲーム初期化
    init() {
        this.createLights();
        this.createStage();
        this.createPlayer();
    }

    // 照明
    createLights() {
        const ambientLight = new THREE.AmbientLight(
            0xffffff,
            1.2
        );

        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(
            0xffffff,
            2
        );

        directionalLight.position.set(5, 10, 8);
        this.scene.add(directionalLight);
    }

    // 仮ステージ
    createStage() {
        const groundGeometry = new THREE.BoxGeometry(
            100,
            1,
            4
        );

        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x292938,
            roughness: 0.8
        });

        const ground = new THREE.Mesh(
            groundGeometry,
            groundMaterial
        );

        ground.position.set(0, -0.5, 0);

        this.scene.add(ground);
        this.stageObjects.push(ground);

        // 地面のライン
        const lineGeometry = new THREE.BoxGeometry(
            100,
            0.06,
            4.1
        );

        const lineMaterial = new THREE.MeshBasicMaterial({
            color: 0xff3c91
        });

        const line = new THREE.Mesh(
            lineGeometry,
            lineMaterial
        );

        line.position.set(0, 0.05, 0);

        this.scene.add(line);
        this.stageObjects.push(line);
    }

    // 仮プレイヤー
    createPlayer() {
        const geometry = new THREE.BoxGeometry(
            0.8,
            1.5,
            0.7
        );

        const material = new THREE.MeshStandardMaterial({
            color: 0xff3c91,
            roughness: 0.4,
            metalness: 0.2
        });

        this.player = new THREE.Mesh(
            geometry,
            material
        );

        this.player.position.set(0, 0.75, 0);

        this.scene.add(this.player);
    }

    // 更新処理
    update(deltaTime) {
        if (this.isPaused) return;

        this.elapsedTime += deltaTime;

        // 仮の動作確認用アニメーション
        if (this.player) {
            this.player.rotation.y =
                Math.sin(this.elapsedTime * 2) * 0.08;
        }
    }

    // 一時停止
    pause() {
        this.isPaused = true;
    }

    // 再開
    resume() {
        this.isPaused = false;
    }

    // 終了処理
    dispose() {
        this.scene.clear();
        this.stageObjects = [];
        this.player = null;
    }
}
