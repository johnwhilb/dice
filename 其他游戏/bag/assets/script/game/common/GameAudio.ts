import { oops } from "db://oops-framework/core/Oops";

export class GameAudio {
    static playClick() {
        const volume = oops.audio.effect.getVolume() * 0.25;
        oops.audio.playEffect("audios/uiClickAccent", { volume });
        oops.audio.playEffect("audios/uiClick", { volume });
    }
}
