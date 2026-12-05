import { ecs } from "db://oops-framework/libs/ecs/ECS";
import type { CharacterSelect } from "../characterSelect/CharacterSelect";
import type { Chest } from "../chest/Chest";
import type { Initialize } from "../initialize/Initialize";
import type { MainMenu } from "../mainManue/MainMenu";
import type { AdventureMap } from "../map/AdventureMap";
import type { Setting } from "../setting/Setting";

@ecs.register("SingletonModule")
export class SingletonModuleComp extends ecs.Comp {
    initialize: Initialize;
    mainMenu: MainMenu;
    characterSelect: CharacterSelect;
    adventureMap: AdventureMap;
    chest: Chest;
    setting: Setting;

    reset() {
    }
}

export const smc: SingletonModuleComp = ecs.getSingleton(SingletonModuleComp);
