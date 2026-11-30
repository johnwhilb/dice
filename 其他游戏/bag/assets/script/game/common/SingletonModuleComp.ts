import { ecs } from "db://oops-framework/libs/ecs/ECS";
import type { Initialize } from "../initialize/Initialize";
import type { MainMenu } from "../mainManue/MainMenu";
import type { Setting } from "../setting/Setting";

@ecs.register("SingletonModule")
export class SingletonModuleComp extends ecs.Comp {
    initialize: Initialize;
    mainMenu: MainMenu;
    setting: Setting;

    reset() {
    }
}

export const smc: SingletonModuleComp = ecs.getSingleton(SingletonModuleComp);
