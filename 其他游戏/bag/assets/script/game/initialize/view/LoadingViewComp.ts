import { _decorator } from "cc";
import { oops } from "db://oops-framework/core/Oops";
import { gui } from "db://oops-framework/core/gui/Gui";
import { LayerType } from "db://oops-framework/core/gui/layer/LayerEnum";
import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CCView } from "db://oops-framework/module/common/CCView";
import { lang } from "../../common/Language";
import { smc } from "../../common/SingletonModuleComp";
import type { Initialize } from "../Initialize";
import { TransitionView } from "./TransitionView";

const { ccclass } = _decorator;

@ccclass("LoadingViewComp")
@ecs.register("LoadingView", false)
@gui.register("LoadingView", { layer: LayerType.UI, prefab: "gui/loading/loading" })
export class LoadingViewComp extends CCView<Initialize> {
    start() {
        TransitionView.play(() => {
            return smc.mainMenu.open().then((node) => {
                if (!node) {
                    return false;
                }
                this.remove();
                return true;
            });
        }).then((ready) => {
            if (!ready) {
                oops.gui.toast(lang("common_open_failed"));
            }
        });
    }

    reset() {
    }
}
