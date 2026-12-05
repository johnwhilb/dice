import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CCEntity } from "db://oops-framework/module/common/CCEntity";
import { AdventureMapBll } from "./AdventureMapBll";
import { AdventureMapModel } from "./AdventureMapModel";
import { AdventureMapView } from "./AdventureMapView";
import type { CharacterRoleEnum } from "../common/table/CharacterRoleEnum";

@ecs.register("AdventureMap")
export class AdventureMap extends CCEntity {
    AdventureMapModel!: AdventureMapModel;

    init() {
        this.add(AdventureMapModel);
        this.addBusinesss(AdventureMapBll);
    }

    startRun(role: CharacterRoleEnum) {
        return Promise.resolve().then(() => {
            this.getBusiness<AdventureMapBll>(AdventureMapBll).startRun(role);
            return this.addUi(AdventureMapView);
        });
    }
}
