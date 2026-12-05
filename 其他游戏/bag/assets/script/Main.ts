import { _decorator, Node } from "cc";
import { LogType } from "db://oops-framework/core/common/log/Logger";
import { oops } from "db://oops-framework/core/Oops";
import { Root } from "db://oops-framework/core/Root";
import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CharacterSelect } from "./game/characterSelect/CharacterSelect";
import { Chest } from "./game/chest/Chest";
import { smc } from "./game/common/SingletonModuleComp";
import { Initialize } from "./game/initialize/Initialize";
import { MainMenu } from "./game/mainManue/MainMenu";
import { AdventureMap } from "./game/map/AdventureMap";
import { Setting } from "./game/setting/Setting";

const { ccclass, property } = _decorator;

@ccclass("Main")
export class Main extends Root {
    @property(Node)
    initial: Node = null!;

    protected iniStart() {
        oops.log.setTags(LogType.Model | LogType.Business | LogType.View | LogType.Config | LogType.Trace);
    }

    protected run() {
        smc.initialize = ecs.getEntity(Initialize);
        smc.setting = ecs.getEntity(Setting);
        smc.characterSelect = ecs.getEntity(CharacterSelect);
        smc.adventureMap = ecs.getEntity(AdventureMap);
        smc.chest = ecs.getEntity(Chest);
        smc.mainMenu = ecs.getEntity(MainMenu);
        smc.initialize.load(this.initial);
    }
}
