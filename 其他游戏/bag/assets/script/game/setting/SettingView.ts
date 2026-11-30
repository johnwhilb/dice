import { _decorator, Label } from "cc";
import { CCView } from "db://oops-framework/module/common/CCView";
import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { gui } from "db://oops-framework/core/gui/Gui";
import { LayerType } from "db://oops-framework/core/gui/layer/LayerEnum";
import { GameAudio } from "../common/GameAudio";
import { lang } from "../common/Language";
import type { Setting } from "./Setting";
import { SettingBll } from "./SettingBll";
import { SettingEvent } from "./SettingEvent";

const { ccclass } = _decorator;

@ccclass("MainMenuOptionView")
@ecs.register("SettingView", false)
@gui.register("SettingView", {
    layer: LayerType.PopUp,
    prefab: "gui/setting/SettingView",
    mask: true,
})
export class SettingView extends CCView<Setting> {
    start() {
        this.getNode("txtSettingTitle").getComponent(Label).string = lang("main_menu_options");
        this.getNode("txtBack").getComponent(Label).string = lang("main_menu_back");
        this.on(SettingEvent.AudioChanged, this.refreshAudio, this);
        this.refreshAudio();
    }

    private refreshAudio() {
        const model = this.ent.SettingModel;
        this.getNode("lbtMusic").getComponent(Label).string = lang(
            model.musicEnabled ? "main_menu_music_on" : "main_menu_music_off"
        );
        this.getNode("lbtEffect").getComponent(Label).string = lang(
            model.effectEnabled ? "main_menu_effect_on" : "main_menu_effect_off"
        );
    }

    reset() {
        this.off(SettingEvent.AudioChanged, this.refreshAudio, this);
    }

    btnMusic() {
        this.ent.getBusiness<SettingBll>(SettingBll).toggleMusic();
    }

    btnEffect() {
        this.ent.getBusiness<SettingBll>(SettingBll).toggleEffect();
    }

    btnBack() {
        GameAudio.playClick();
        this.remove();
    }
}
