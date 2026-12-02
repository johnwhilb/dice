import { ecs } from "db://oops-framework/libs/ecs/ECS";

@ecs.register("SettingModel")
export class SettingModel extends ecs.Comp {
    musicEnabled: boolean = true;
    effectEnabled: boolean = true;

    /** 将音乐和音效开关恢复为默认开启。 */
    reset() {
        this.musicEnabled = true;
        this.effectEnabled = true;
    }
}
