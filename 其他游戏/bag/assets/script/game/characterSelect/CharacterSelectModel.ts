import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CharacterRoleEnum } from "../common/table/CharacterRoleEnum";

@ecs.register("CharacterSelectModel")
export class CharacterSelectModel extends ecs.Comp {
    previewRole = CharacterRoleEnum.Archer;
    confirmedRole: CharacterRoleEnum | null = null;

    /** 将预览职业恢复为射手，并清空本次运行已确认的职业。 */
    reset() {
        this.previewRole = CharacterRoleEnum.Archer;
        this.confirmedRole = null;
    }
}
