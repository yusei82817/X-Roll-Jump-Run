
import * as THREE from "three";
import { Player } from "./player.js";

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

    init() {
        this.createLights();
        this.createStage();
        this.createPlayer();
    }

    createLights() {
        const ambient = new THREE.AmbientLight(0xffffff, 1.2);
        this.scene.add(ambient);

        const directional = new THREE.DirectionalLight(0xffffff, 2);
        directional.position.set(5, 10, 8);
        this.scene.add(directional);
    }

    createStage() {
        const ground = new THREE.Mesh(
            new THREE.BoxGeometry(100, 1, 4),
            new THREE.MeshStandardMaterial({
                color: 0x292938,
                roughness: 0.8
            })
        );

        ground.position.set(0, -0.5, 0);
        this.scene.add(ground);
        this.stageObjects.push(ground);

        const line = new THREE.Mesh(
            new THREE.BoxGeometry(100, 0.06, 4.1),
            new THREE.MeshBasicMaterial({
                color: 0xff3c91
            })
        );

        line.position.set(0, 0.05, 0);
        this.scene.add(line);
        this.stageObjects.push(line);
    }

    createPlayer() {
        this.player = new Player(this.scene);
    }

    update(deltaTime) {
        if (this.isPaused) return;

        this.elapsedTime += deltaTime;

        this.player.update(deltaTime);
    }

    pause() {
        this.isPaused = true;
    }

    resume() {
        this.isPaused = false;
    }

    dispose() {
        this.player.dispose();

        for (const object of this.stageObjects) {
            this.scene.remove(object);
            object.geometry.dispose();
            object.material.dispose();
        }

        this.stageObjects = [];
    }
}
