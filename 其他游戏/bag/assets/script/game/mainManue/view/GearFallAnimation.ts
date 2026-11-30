import { _decorator, CCFloat, CCInteger, clamp01, isValid, lerp, Node, randomRange, randomRangeInt, Sprite, UIOpacity, UITransform } from "cc";
import { GameComponent } from "db://oops-framework/module/common/GameComponent";
import { ResPath } from "../../common/config/ResPath";
import { TableGear } from "../../common/table/TableGear";

const { ccclass, property, requireComponent } = _decorator;
const fullTurn = 2 * Math.PI;
const edgeFadeDistance = 80;
const entryFadeDuration = 0.4;

interface IGearFallIcon {
    sprite: Sprite;
    transform: UITransform;
    opacity: UIOpacity;
    speed: number;
    elapsed: number;
    visibleFor: number;
    angle: number;
    spinSpeed: number;
    lane: number;
    swayDistance: number;
    swayRate: number;
    swayPhase: number;
}

@ccclass("GearFallAnimation")
@requireComponent(UITransform)
export class GearFallAnimation extends GameComponent {
    @property({ type: CCFloat, min: 0.01, displayName: "最小缩放", tooltip: "相对图标原尺寸的最小 scale 倍率" })
    minIconScale = 2;

    @property({ type: CCFloat, min: 0.01, displayName: "最大缩放", tooltip: "相对图标原尺寸的最大 scale 倍率" })
    maxIconScale = 2.5;

    @property({ type: CCFloat, min: 1, displayName: "最慢速度", tooltip: "最小下落速度，单位为设计像素/秒" })
    minFallSpeed = 40;

    @property({ type: CCFloat, min: 1, displayName: "最快速度", tooltip: "最大下落速度，单位为设计像素/秒" })
    maxFallSpeed = 100;

    @property({ type: CCInteger, min: 0, displayName: "图标数量", tooltip: "同时下落的图标数量，设为 0 可关闭动画" })
    iconCount = 18;

    @property({ type: CCFloat, min: 0, displayName: "最慢旋转", tooltip: "最小旋转速度，单位为度/秒" })
    minSpinSpeed = 12;

    @property({ type: CCFloat, min: 0, displayName: "最快旋转", tooltip: "最大旋转速度，方向在每次下落时随机，设为 0 可关闭旋转" })
    maxSpinSpeed = 42;

    @property({ type: CCFloat, min: 0, displayName: "最大横摆距离", tooltip: "相对漂移中心的最大横向距离，单位为设计像素，设为 0 可关闭横摆" })
    maxSwayDistance = 90;

    private readonly icons: IGearFallIcon[] = [];
    private gearPaths: string[] = [];
    private region!: UITransform;

    onLoad() {
        // 背景动画无需绑定框架的根节点触摸事件。
        this.region = this.getComponent(UITransform);
    }

    start() {
        const count = Math.max(0, Math.floor(this.iconCount));
        if (!count) {
            return;
        }

        this.gearPaths = TableGear.getAllConfig().map((gear) => {
            return ResPath.getGearSpriteItemIcon(gear.id);
        });
        if (!this.gearPaths.length) {
            throw new Error("Gear 配置没有可用于主菜单下落动画的装备");
        }

        for (let index = 0; index < count; index++) {
            const node = new Node("gearFallIcon");
            node.layer = this.node.layer;
            this.node.addChild(node);

            const transform = node.addComponent(UITransform);
            const opacity = node.addComponent(UIOpacity);
            const sprite = node.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.RAW;
            sprite.trim = false;
            const icon: IGearFallIcon = {
                sprite, transform, opacity,
                speed: 0, elapsed: 0, visibleFor: 0, angle: 0, spinSpeed: 0,
                lane: 0, swayDistance: 0, swayRate: 0, swayPhase: 0,
            };
            this.icons.push(icon);
            this.resetIcon(icon, (index + Math.random()) / count);
        }
    }

    update(deltaTime: number) {
        const bottom = -this.region.height * this.region.anchorY;
        const top = bottom + this.region.height;
        for (const icon of this.icons) {
            const node = icon.sprite.node;
            const nextY = node.position.y - icon.speed * deltaTime;
            const radius = this.getIconRadius(icon);
            if (nextY < bottom - radius) {
                this.resetIcon(icon);
                continue;
            }
            icon.elapsed += deltaTime;
            if (icon.sprite.spriteFrame) {
                icon.visibleFor += deltaTime;
            }
            this.placeIcon(icon, nextY, bottom, top, radius);
        }
    }

    private resetIcon(icon: IGearFallIcon, initialHeightRatio?: number) {
        const minScale = Math.max(0.01, Math.min(this.minIconScale, this.maxIconScale));
        const maxScale = Math.max(minScale, this.minIconScale, this.maxIconScale);
        const minSpeed = Math.max(1, Math.min(this.minFallSpeed, this.maxFallSpeed));
        const maxSpeed = Math.max(minSpeed, this.minFallSpeed, this.maxFallSpeed);
        const maxSpin = Math.max(0, this.maxSpinSpeed);
        const minSpin = Math.min(maxSpin, Math.max(0, this.minSpinSpeed));
        const depth = Math.pow(Math.random(), 1.4);
        const scale = lerp(minScale, maxScale, depth);
        icon.sprite.node.setScale(scale, scale, 1);
        icon.speed = lerp(minSpeed, maxSpeed, lerp(Math.random(), depth, 0.4));
        icon.elapsed = 0;
        icon.visibleFor = 0;
        icon.angle = randomRange(-180, 180);
        const spinDirection = Math.random() < 0.5 ? -1 : 1;
        icon.spinSpeed = spinDirection * randomRange(minSpin, maxSpin);
        icon.lane = randomRange(-1, 1);
        icon.swayDistance = Math.max(0, this.maxSwayDistance) * randomRange(0.35, 1);
        icon.swayRate = fullTurn / randomRange(5.4, 9.6);
        icon.swayPhase = randomRange(0, fullTurn);

        const bottom = -this.region.height * this.region.anchorY;
        const top = bottom + this.region.height;
        const radius = this.getIconRadius(icon);
        const y = initialHeightRatio === undefined
            ? top + radius
            : bottom + this.region.height * initialHeightRatio;
        this.placeIcon(icon, y, bottom, top, radius);

        const path = this.gearPaths[randomRangeInt(0, this.gearPaths.length)];
        this.setSprite(icon.sprite, path).catch((error: unknown) => {
            if (isValid(this, true)) {
                console.warn("主菜单 Gear 动画图标加载失败", path, error);
            }
        });
    }

    private getIconRadius(icon: IGearFallIcon) {
        return Math.hypot(icon.transform.width, icon.transform.height) * icon.sprite.node.scale.x / 2;
    }

    private placeIcon(icon: IGearFallIcon, y: number, bottom: number, top: number, radius: number) {
        const halfTravelWidth = Math.max(0, this.region.width / 2 - radius);
        const swayDistance = Math.min(halfTravelWidth, icon.swayDistance);
        const centerX = this.region.width * (0.5 - this.region.anchorX);
        const sway = Math.sin(icon.swayPhase + icon.elapsed * icon.swayRate) * swayDistance;
        const x = centerX + icon.lane * (halfTravelWidth - swayDistance) + sway;
        const node = icon.sprite.node;
        node.setPosition(x, y);
        node.angle = icon.angle + icon.spinSpeed * icon.elapsed;

        const edgeDistance = Math.min(y - bottom, top - y);
        const fade = clamp01(Math.min(edgeDistance / edgeFadeDistance, icon.visibleFor / entryFadeDuration));
        const distanceFromMenu = Math.abs(x - centerX) / Math.max(1, this.region.width * 0.18);
        const menuOpacity = lerp(0.48, 1, clamp01(distanceFromMenu));
        icon.opacity.opacity = Math.round(255 * fade * fade * (3 - 2 * fade) * menuOpacity);
    }
}
