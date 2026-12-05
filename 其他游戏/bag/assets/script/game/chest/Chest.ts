import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CCEntity } from "db://oops-framework/module/common/CCEntity";
import { ChestBll } from "./ChestBll";
import { ChestModel } from "./ChestModel";
import { ChestView } from "./ChestView";

@ecs.register("Chest")
export class Chest extends CCEntity {
    ChestModel!: ChestModel;

    init() {
        this.add(ChestModel);
        this.addBusinesss(ChestBll);
    }

    open(nodeId: number) {
        return Promise.resolve().then(() => {
            if (!this.getBusiness<ChestBll>(ChestBll).prepare(nodeId)) {
                return null;
            }
            return this.addUi(ChestView);
        });
    }
}
