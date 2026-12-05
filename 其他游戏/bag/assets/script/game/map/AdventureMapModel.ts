import { ecs } from "db://oops-framework/libs/ecs/ECS";
import type { CharacterRoleEnum } from "../common/table/CharacterRoleEnum";
import type { IAdventureMapStage } from "./AdventureMapEvent";

@ecs.register("AdventureMapModel")
export class AdventureMapModel extends ecs.Comp {
    characterRole: CharacterRoleEnum | null = null;
    mapPools: number[][] = [];
    stageIndex = 0;
    stage: IAdventureMapStage | null = null;
    pendingNodeId = 0;
    completed = false;
    runeIds: number[] = [];

    /** 清空本局的职业、候选地图、路线、进度和已领取的符文 ID 列表。 */
    reset() {
        this.characterRole = null;
        this.mapPools = [];
        this.stageIndex = 0;
        this.stage = null;
        this.pendingNodeId = 0;
        this.completed = false;
        this.runeIds = [];
    }
}
