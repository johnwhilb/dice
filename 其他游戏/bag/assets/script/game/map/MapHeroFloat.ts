import { _decorator, Component, Node, tween, Vec3 } from "cc";
import type { Tween } from "cc";

const { ccclass } = _decorator;
const floatHeight = 6;
const floatHalfDuration = 1.3;

@ccclass("MapHeroFloat")
export class MapHeroFloat extends Component {
    private readonly restPosition = new Vec3();
    private floatTween?: Tween<Node>;

    protected onEnable() {
        this.restPosition.set(this.node.position);
        const top = this.restPosition.clone();
        top.y += floatHeight;
        this.floatTween = tween(this.node)
            .repeatForever(tween<Node>()
                .to(floatHalfDuration, { position: top }, { easing: "sineInOut" })
                .to(floatHalfDuration, { position: this.restPosition }, { easing: "sineInOut" }))
            .start();
    }

    protected onDisable() {
        this.floatTween?.stop();
        this.node.setPosition(this.restPosition);
    }
}
