
import * as THREE from "three";

export class Player {
    constructor(scene) {
        this.scene = scene;

        // 移動設定
        this.speed = 7;
        this.jumpPower = 10;
        this.gravity = 25;

        this.velocityY = 0;
        this.isGrounded = true;

        // 操作状態
        this.keys = new Set();

        // アクション
        this.action = "idle";
        this.actionTimer = 0;

        this.createModel();

        // キーボードイベント
        this.onKeyDown = (event) => {
            this.keys.add(event.code);

            if (event.code === "ArrowUp") {
                event.preventDefault();
                this.jump();
            }

            if (event.code === "KeyW") {
                this.uppercut();
            }

            if (event.code === "KeyS") {
                this.dropkick();
            }
        };

        this.onKeyUp = (event) => {
            this.keys.delete(event.code);
        };

        window.addEventListener("keydown", this.onKeyDown);
        window.addEventListener("keyup", this.onKeyUp);
    }

    // プレイヤーモデル
    createModel() {
        this.group = new THREE.Group();

        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 1.2, 0.7),
            new THREE.MeshStandardMaterial({
                color: 0xff3c91,
                roughness: 0.4,
                metalness: 0.2
            })
        );

        body.position.y = 0.9;
        this.group.add(body);

        const head = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.55, 0.55),
            new THREE.MeshStandardMaterial({
                color: 0xffffff
            })
        );

        head.position.y = 1.8;
        this.group.add(head);

        this.scene.add(this.group);
    }

    // ジャンプ
    jump() {
        if (!this.isGrounded) return;

        this.velocityY = this.jumpPower;
        this.isGrounded = false;
        this.action = "jump";
    }

    // アッパー
    uppercut() {
        if (this.action === "dropkick") return;

        this.action = "uppercut";
        this.actionTimer = 0.35;
    }

    // ドロップキック
    dropkick() {
        if (!this.isGrounded || this.action === "uppercut") return;

        this.action = "dropkick";
        this.actionTimer = 0.45;

        this.velocityY = 2;
        this.isGrounded = false;
    }

    // 更新処理
    update(deltaTime) {
        const direction =
            (this.keys.has("KeyD") ? 1 : 0) -
            (this.keys.has("KeyA") ? 1 : 0);

        // 左右移動
        this.group.position.x +=
            direction * this.speed * deltaTime;

        // 上下移動・重力
        this.velocityY -= this.gravity * deltaTime;
        this.group.position.y += this.velocityY * deltaTime;

        // 地面との接触
        if (this.group.position.y <= 0) {
            this.group.position.y = 0;
            this.velocityY = 0;
            this.isGrounded = true;

            if (this.action === "jump" ||
                this.action === "dropkick") {
                this.action = "idle";
            }
        }

        // アクション時間
        if (this.actionTimer > 0) {
            this.actionTimer -= deltaTime;

            if (this.actionTimer <= 0) {
                this.action = "idle";
            }
        }

        // 仮アニメーション
        this.animate(deltaTime, direction);
    }

    // アニメーション
    animate(deltaTime, direction) {
        const targetRotation =
            this.action === "dropkick" ? -1.2 :
            this.action === "uppercut" ? 0.25 : 0;

        this.group.rotation.z +=
            (targetRotation - this.group.rotation.z) *
            Math.min(deltaTime * 12, 1);

        if (this.isGrounded && direction !== 0) {
            this.group.rotation.y = direction > 0 ? 0 : Math.PI;
        }
    }

    // 終了処理
    dispose() {
        window.removeEventListener("keydown", this.onKeyDown);
        window.removeEventListener("keyup", this.onKeyUp);

        this.scene.remove(this.group);

        this.group.traverse((object) => {
            if (!object.isMesh) return;

            object.geometry.dispose();

            if (Array.isArray(object.material)) {
                object.material.forEach(material => material.dispose());
            } else {
                object.material.dispose();
            }
        });
    }
}
