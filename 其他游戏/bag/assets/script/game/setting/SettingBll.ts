import { oops } from "db://oops-framework/core/Oops";
import { CCBusiness } from "db://oops-framework/module/common/CCBusiness";
import { GameAudio } from "../common/GameAudio";
import type { Setting } from "./Setting";
import { SettingEvent } from "./SettingEvent";

export class SettingBll extends CCBusiness<Setting> {
    /** 将框架持久化的音频开关同步到设置模型。 */
    protected init() {
        const model = this.ent.SettingModel;
        model.musicEnabled = oops.audio.music.getSwitch();
        model.effectEnabled = oops.audio.effect.getSwitch();
    }

    /** 切换背景音乐开关、保存设置并通知界面。 */
    toggleMusic() {
        const model = this.ent.SettingModel;
        model.musicEnabled = !model.musicEnabled;
        oops.audio.music.setSwitch(model.musicEnabled);
        GameAudio.playClick();
        oops.audio.save();
        this.dispatchEvent(SettingEvent.AudioChanged);
    }

    /** 切换音效开关、保存设置并通知界面。 */
    toggleEffect() {
        const model = this.ent.SettingModel;
        model.effectEnabled = !model.effectEnabled;
        oops.audio.effect.setSwitch(model.effectEnabled);
        GameAudio.playClick();
        oops.audio.save();
        this.dispatchEvent(SettingEvent.AudioChanged);
    }
}
