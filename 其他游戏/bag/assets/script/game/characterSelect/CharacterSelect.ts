import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CCEntity } from "db://oops-framework/module/common/CCEntity";
import { CharacterSelectBll } from "./CharacterSelectBll";
import { CharacterSelectModel } from "./CharacterSelectModel";
import { CharacterSelectView } from "./CharacterSelectView";

@ecs.register("CharacterSelect")
export class CharacterSelect extends CCEntity {
    CharacterSelectModel!: CharacterSelectModel;

    init() {
        this.add(CharacterSelectModel);
        this.addBusinesss(CharacterSelectBll);
    }

    open() {
        return this.addUi(CharacterSelectView);
    }
}
