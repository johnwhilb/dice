import { _decorator, Label } from "cc";
import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { gui } from "db://oops-framework/core/gui/Gui";
import { LayerType } from "db://oops-framework/core/gui/layer/LayerEnum";
import { CCView } from "db://oops-framework/module/common/CCView";
import { GameAudio } from "../../common/GameAudio";
import { lang } from "../../common/Language";
import { TransitionView } from "../../initialize/view/TransitionView";
import type { MainMenu } from "../MainMenu";

const { ccclass } = _decorator;

@ccclass("BlankGameView")
@ecs.register("BlankGameView", false)
@gui.register("BlankGameView", { layer: LayerType.UI, prefab: "gui/mainMenu/ui/BlankGameView" })
export class BlankGameView extends CCView<MainMenu> {
    start() {
        this.getNode("btnBack").getComponent(Label).string = lang("main_menu_back");
    }

    reset() {
    }

    btnBack() {
        GameAudio.playClick();
        TransitionView.play(() => {
            return this.ent.open().then((node) => {
                if (!node) {
                    return false;
                }
                this.remove();
                return true;
            });
        });
    }
}
