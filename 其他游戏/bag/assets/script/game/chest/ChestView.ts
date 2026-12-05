import { _decorator, Button, Label, Node, Tween, tween, Vec3 } from "cc";
import { gui } from "db://oops-framework/core/gui/Gui";
import { LayerType } from "db://oops-framework/core/gui/layer/LayerEnum";
import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CCView } from "db://oops-framework/module/common/CCView";
import { ResPath } from "../common/config/ResPath";
import { TableRunes } from "../common/table/TableRunes";
import type { Chest } from "./Chest";
import { ChestBll } from "./ChestBll";
import { ChestEvent, ChestPhase } from "./ChestEvent";

const { ccclass } = _decorator;

@ccclass("ChestView")
@ecs.register("ChestView", false)
@gui.register("ChestView", { layer: LayerType.UI, prefab: "gui/chest/ChestView" })
export class ChestView extends CCView<Chest> {
    private readonly chestRestPosition = new Vec3();
    private chestTween: Tween<Node> | null = null;

    private get business() {
        return this.ent.getBusiness<ChestBll>(ChestBll);
    }

    start() {
        const rig = this.getNode("nodeChestRig")!;
        this.chestRestPosition.set(rig.position);
        this.on(ChestEvent.Changed, this.refresh, this);
        this.refresh();
        this.playIdleAnimation(rig);
    }

    reset() {
        this.off(ChestEvent.Changed, this.refresh, this);
        this.chestTween?.stop();
        this.chestTween = null;
    }

    private refresh() {
        const model = this.ent.ChestModel;
        const closed = model.phase === ChestPhase.Closed;
        const opening = model.phase === ChestPhase.Opening;
        const reward = model.phase === ChestPhase.Reward;
        const openButton = this.getNode("btnOpenChest")!;
        openButton.active = closed || opening;
        openButton.getComponent(Button)!.interactable = closed;
        this.getNode("txtOpenHint")!.active = closed;
        this.getNode("nodeReward")!.active = reward;
        if (opening) {
            this.playOpenAnimation();
        }
        if (reward) {
            const rune = TableRunes.getConfigById(model.runeId);
            if (!rune) {
                throw new Error(`缺少宝箱奖励符文配置：${model.runeId}`);
            }
            this.getNode("lbtRuneName")!.getComponent(Label)!.string = rune.name;
            this.getNode("lbtRuneDescription")!.getComponent(Label)!.string = rune.description;
            void this.setSprite(this.getNode("spRune")!, ResPath.getRuneIcon(rune.id));
        }
    }

    private playIdleAnimation(rig: Node) {
        const { x, y, z } = this.chestRestPosition;
        const easing: { easing: "sineInOut" } = { easing: "sineInOut" };
        this.chestTween = tween(rig)
            .repeatForever(tween<Node>()
                .delay(0.61)
                .to(0.11, { position: new Vec3(x, y - 3, z), scale: new Vec3(1.05, 0.94, 1) }, easing)
                .to(0.125, { position: new Vec3(x, y + 10, z), scale: new Vec3(0.96, 1.06, 1), angle: 6.5 }, easing)
                .to(0.125, { position: new Vec3(x, y + 6, z), scale: new Vec3(0.98, 1.04, 1), angle: -6.5 }, easing)
                .to(0.125, { position: new Vec3(x, y + 7, z), scale: new Vec3(0.98, 1.03, 1), angle: 4.5 }, easing)
                .to(0.125, { position: new Vec3(x, y - 2, z), scale: new Vec3(1.04, 0.95, 1), angle: -2.5 }, easing)
                .to(0.125, { position: this.chestRestPosition, scale: Vec3.ONE, angle: 0 }, easing)
                .delay(0.445))
            .start();
    }

    private playOpenAnimation() {
        const rig = this.getNode("nodeChestRig")!;
        const { x, y, z } = this.chestRestPosition;
        this.chestTween?.stop();
        this.chestTween = tween(rig)
            .to(0.08, { angle: -7 })
            .to(0.10, { angle: 7 })
            .to(0.08, { angle: -4 })
            .to(0.14, { angle: 0, position: new Vec3(x, y + 25, z), scale: Vec3.ONE }, { easing: "quadOut" })
            .to(0.16, { position: this.chestRestPosition }, { easing: "quadIn" })
            .call(() => {
                this.chestTween = null;
                this.business.finishOpen();
            })
            .start();
    }

    btnOpenChest() {
        this.business.beginOpen();
    }

    btnClaimRune() {
        if (this.business.claim()) {
            this.remove();
        }
    }
}
