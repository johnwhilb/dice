import { _decorator, Label } from "cc";
import { oops } from "db://oops-framework/core/Oops";
import { gui } from "db://oops-framework/core/gui/Gui";
import { LayerType } from "db://oops-framework/core/gui/layer/LayerEnum";
import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CCView } from "db://oops-framework/module/common/CCView";
import { lang } from "../common/Language";
import { smc } from "../common/SingletonModuleComp";
import type { CharacterRoleEnum } from "../common/table/CharacterRoleEnum";
import { CharacterItem } from "./CharacterItem";
import type { CharacterSelect } from "./CharacterSelect";
import { CharacterSelectBll } from "./CharacterSelectBll";
import { CharacterSelectEvent } from "./CharacterSelectEvent";

const { ccclass } = _decorator;

@ccclass("CharacterSelectView")
@ecs.register("CharacterSelectView", false)
@gui.register("CharacterSelectView", {
    layer: LayerType.UI,
    prefab: "gui/characterSelect/ui/CharacterSelectView",
})
export class CharacterSelectView extends CCView<CharacterSelect> {
    private readonly cards: CharacterItem[] = [];
    private departing = false;

    private get business() {
        return this.ent.getBusiness<CharacterSelectBll>(CharacterSelectBll);
    }

    start() {
        for (const node of this.getNode("nodeCharacter")!.children) {
            const card = node.getComponent(CharacterItem)!;
            const character = this.business.getCharacter(card.role);
            card.setData(character, this.business.getWeaponPreviews(character));
            this.cards.push(card);
        }
        this.on(CharacterSelectEvent.SelectionChanged, this.refreshSelection, this);
        this.on(CharacterSelectEvent.RoleClicked, this.selectRole, this);
        this.business.beginSelection();
    }

    reset() {
        this.off(CharacterSelectEvent.SelectionChanged, this.refreshSelection, this);
        this.off(CharacterSelectEvent.RoleClicked, this.selectRole, this);
        this.cards.length = 0;
    }

    private selectRole(event: string, role: CharacterRoleEnum) {
        this.business.selectRole(role);
    }

    private refreshSelection() {
        const model = this.ent.CharacterSelectModel;
        this.cards.forEach((card) => {
            card.setSelected(model.previewRole === card.role);
        });
        const confirmed = model.confirmedRole === model.previewRole;
        this.getNode("txtConfirmRole")!.active = !confirmed;
        this.getNode("lbtConfirmedRole")!.active = confirmed;
        const name = this.business.getCharacter(model.previewRole).name;
        this.getNode("lbtConfirmedRole")!.getComponent(Label)!.string = `已选中：${name}`;
    }

    btnBack() {
        if (!this.departing) {
            this.remove();
        }
    }

    btnRandomRole() {
        this.business.selectRandomRole();
    }

    btnConfirmRole() {
        if (this.departing) {
            return;
        }
        this.departing = true;
        this.business.confirmSelection();
        const role = this.ent.CharacterSelectModel.previewRole;
        void smc.adventureMap.startRun(role)
            .then((node) => !!node, () => false)
            .then((opened) => {
                this.departing = false;
                if (opened) {
                    this.remove();
                } else {
                    oops.gui.toast(lang("common_open_failed"));
                }
            });
    }
}
