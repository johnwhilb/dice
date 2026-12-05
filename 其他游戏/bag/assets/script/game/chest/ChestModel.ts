import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { ChestPhase } from "./ChestEvent";

@ecs.register("ChestModel")
export class ChestModel extends ecs.Comp {
    nodeId = 0;
    runeId = 0;
    phase = ChestPhase.Closed;

    /** 清除地图节点 ID 和奖励符文 ID，并恢复为未开箱状态。 */
    reset() {
        this.nodeId = 0;
        this.runeId = 0;
        this.phase = ChestPhase.Closed;
    }
}
