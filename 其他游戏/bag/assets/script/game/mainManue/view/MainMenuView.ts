import { _decorator } from "cc";
import { oops } from "db://oops-framework/core/Oops";
import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { gui } from "db://oops-framework/core/gui/Gui";
import { LayerType } from "db://oops-framework/core/gui/layer/LayerEnum";
import { CCView } from "db://oops-framework/module/common/CCView";
import { lang } from "../../common/Language";
import type { MainMenu } from "../MainMenu";

const { ccclass } = _decorator;

@ccclass("MainMenuView")
@ecs.register("MainMenuView", false)
@gui.register("MainMenuView", { layer: LayerType.UI, prefab: "gui/mainMenu/ui/MainMenuView" })
export class MainMenuView extends CCView<MainMenu> {
    private openingCharacterSelect = false;

    reset() {
    }

    btnNewGame() {
        if (this.openingCharacterSelect) {
            return;
        }
        this.openingCharacterSelect = true;
        void this.ent.openCharacterSelect()
            .then((node) => !!node, () => false)
            .then((opened) => {
                this.openingCharacterSelect = false;
                if (!opened) {
                    oops.gui.toast(lang("common_open_failed"));
                }
            });
    }
}
