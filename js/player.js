import * as THREE from "three";

export class Player {
    constructor(scene) {
        this.scene = scene;

        // 移動・ジャンプ設定
        this.speed = 7;
        this.jumpPower = 10;
        this.gravity = 25;
        this.velocityY = 0;
        this.isGrounded = true;

        // 押されているキー
        this.keys = new Set();

        // アクション状態
        this.action = "idle";
        this.actionTimer = 0;

        this.createModel();

        this.onKeyDown = (event) => {
            this.keys.add(event.code);

            if (event.code.startsWith("Arrow")) {
                event.preventDefault();
            }

            // 移動キーは押しっぱなしに対応。
            // アクションキーはキーリピートで連続発動しない。
            if (event.repeat) return;

            switch (event.code) {
                case "ArrowUp":
                    this.jump();
                    break;
                case "KeyA":
                    this.punch("left");
                    break;
                case "KeyD":
                    this.punch("right");
                    break;
                case "KeyW":
                    this.uppercut();
                    break;
                case "KeyS":
                    this.dropkick();
                    break;
            }
        };

        this.onKeyUp = (event) => {
            this.keys.delete(event.code);
        };

        this.onBlur = () => this.keys.clear();

        window.addEventListener("keydown", this.onKeyDown);
        window.addEventListener("keyup", this.onKeyUp);
        window.addEventListener("blur", this.onBlur);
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
            new THREE.MeshStandardMaterial({ color: 0xffffff })
        );
        head.position.y = 1.8;
        this.group.add(head);

        // 左右の腕。肩を支点にしてパンチ動作を付ける
        const armGeometry = new THREE.BoxGeometry(0.28, 0.9, 0.3);
        const armMaterial = new THREE.MeshStandardMaterial({
            color: 0xff3c91,
            roughness: 0.5
        });

        this.leftArm = new THREE.Group();
        this.leftArm.position.set(-0.52, 1.35, 0);
        const leftArmMesh = new THREE.Mesh(armGeometry, armMaterial);
        leftArmMesh.position.y = -0.38;
        this.leftArm.add(leftArmMesh);
        this.group.add(this.leftArm);

        this.rightArm = new THREE.Group();
        this.rightArm.position.set(0.52, 1.35, 0);
        const rightArmMesh = new THREE.Mesh(armGeometry, armMaterial);
        rightArmMesh.position.y = -0.38;
        this.rightArm.add(rightArmMesh);
        this.group.add(this.rightArm);

        this.scene.add(this.group);
    }

    // 左右パンチ
    punch(side) {
        if (this.action === "dropkick") return;

        this.action = side === "left" ? "punch-left" : "punch-right";
        this.actionTimer = 0.22;
    }

    // アッパー
    uppercut() {
        if (this.action === "dropkick") return;

        this.action = "uppercut";
        this.actionTimer = 0.35;
    }

    // ジャンプ
    jump() {
        if (!this.isGrounded) return;

        this.velocityY = this.jumpPower;
        this.isGrounded = false;
        this.action = "jump";
        this.actionTimer = 0;
    }

    // ドロップキック
    dropkick() {
        if (!this.isGrounded || this.action === "uppercut") return;

        this.action = "dropkick";
        this.actionTimer = 0.45;
        this.velocityY = 2;
        this.isGrounded = false;
    }

    update(deltaTime) {
        // 左右移動：方向キー
        const direction =
            (this.keys.has("ArrowRight") ? 1 : 0) -
            (this.keys.has("ArrowLeft") ? 1 : 0);

        this.group.position.x += direction * this.speed * deltaTime;

        // 上下移動と重力
        this.velocityY -= this.gravity * deltaTime;
        this.group.position.y += this.velocityY * deltaTime;

        // 地面との接触
        if (this.group.position.y <= 0) {
            this.group.position.y = 0;
            this.velocityY = 0;
            this.isGrounded = true;

            if (this.action === "jump" || this.action === "dropkick") {
                this.action = "idle";
            }
        }

        // アクション時間
        if (this.actionTimer > 0) {
            this.actionTimer -= deltaTime;

            if (this.actionTimer <= 0 &&
                this.action !== "jump" &&
                this.action !== "dropkick") {
                this.action = "idle";
            }
        }

        this.animate(deltaTime);
    }

    // アクションアニメーション
    animate(deltaTime) {
        let leftTarget = 0;
        let rightTarget = 0;
        let bodyTarget = 0;

        switch (this.action) {
            case "punch-left":
                leftTarget = -1.25;
                break;
            case "punch-right":
                rightTarget = 1.25;
                break;
            case "uppercut":
                leftTarget = 0.9;
                rightTarget = -0.9;
                break;
            case "dropkick":
                bodyTarget = -1.1;
                break;
        }

        const smooth = Math.min(deltaTime * 18, 1);

        this.leftArm.rotation.z +=
            (leftTarget - this.leftArm.rotation.z) * smooth;

        this.rightArm.rotation.z +=
            (rightTarget - this.rightArm.rotation.z) * smooth;

        this.group.rotation.z +=
            (bodyTarget - this.group.rotation.z) * smooth;
    }

    // 終了処理
    dispose() {
        window.removeEventListener("keydown", this.onKeyDown);
        window.removeEventListener("keyup", this.onKeyUp);
        window.removeEventListener("blur", this.onBlur);
        this.scene.remove(this.group);

        this.group.traverse((object) => {
            if (!object.isMesh) return;

            object.geometry.dispose();

            if (Array.isArray(object.material)) {
                object.material.forEach((material) => material.dispose());
            } else {
                object.material.dispose();
            }
        });
    }
}
