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

@ccclass("MainMenuView")
@ecs.register("MainMenuView", false)
@gui.register("MainMenuView", { layer: LayerType.UI, prefab: "gui/mainMenu/ui/MainMenuView" })
export class MainMenuView extends CCView<MainMenu> {
    start() {
        this.getNode("btnStart").getComponent(Label).string = lang("main_menu_start");
        this.getNode("btnOptions").getComponent(Label).string = lang("main_menu_options");
    }

    reset() {
    }

    btnStart() {
        GameAudio.playClick();
        TransitionView.play(() => {
            return this.ent.openGame().then((node) => {
                if (!node) {
                    return false;
                }
                this.remove();
                return true;
            });
        });
    }

    btnOptions() {
        GameAudio.playClick();
        this.ent.openOptions();
    }
}
