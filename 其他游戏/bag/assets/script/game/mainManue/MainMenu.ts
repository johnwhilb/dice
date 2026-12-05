import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CCEntity } from "db://oops-framework/module/common/CCEntity";
import { smc } from "../common/SingletonModuleComp";
import { BlankGameView } from "./view/BlankGameView";
import { MainMenuView } from "./view/MainMenuView";

@ecs.register("MainMenu")
export class MainMenu extends CCEntity {
    open() {
        return this.addUi(MainMenuView);
    }

    openCharacterSelect() {
        return smc.characterSelect.open();
    }

    openGame() {
        return this.addUi(BlankGameView);
    }

    openOptions() {
        return smc.setting.open();
    }
}
