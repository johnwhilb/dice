import { CCBusiness } from "db://oops-framework/module/common/CCBusiness";
import { CharacterRoleEnum } from "../common/table/CharacterRoleEnum";
import { TableCharacter } from "../common/table/TableCharacter";
import { TableGear } from "../common/table/TableGear";
import type { CharacterSelect } from "./CharacterSelect";
import { CharacterSelectEvent } from "./CharacterSelectEvent";
import type { ICharacterBagCell, ICharacterWeaponPreview } from "./CharacterSelectEvent";

export class CharacterSelectBll extends CCBusiness<CharacterSelect> {
    /** 根据角色 ID role 读取对应的配置。 */
    getCharacter(role: CharacterRoleEnum) {
        const character = TableCharacter.getConfigById(role);
        if (!character) {
            throw new Error(`缺少角色配置：${role}`);
        }
        return character;
    }

    /** 根据角色 character 的初始武器和 Gear 原始矩阵，计算旋转后的尺寸和占用格。 */
    getWeaponPreviews(character: TableCharacter): ICharacterWeaponPreview[] {
        return character.initialWeapons.map((weapon) => {
            const gear = TableGear.getConfigById(weapon.id);
            if (!gear) {
                throw new Error(`角色 ${character.id} 引用了不存在的装备：${weapon.id}`);
            }
            const shape: number[][] = gear.shape;
            let rotated = shape;
            for (let turn = 0; turn < weapon.rot; turn++) {
                rotated = rotated[0].map((_, col) => rotated.map((row) => row[col]).reverse());
            }
            const cells: ICharacterBagCell[] = [];
            rotated.forEach((row, rowIndex) => {
                row.forEach((value, colIndex) => {
                    if (value === 1) {
                        cells.push({ col: weapon.col + colIndex, row: weapon.row + rowIndex });
                    }
                });
            });
            return {
                ...weapon,
                width: shape[0].length,
                height: shape.length,
                rotatedWidth: rotated[0].length,
                rotatedHeight: rotated.length,
                cells,
            };
        });
    }

    /** 打开界面时预览已确认的职业，首次打开默认预览射手。 */
    beginSelection() {
        const model = this.ent.CharacterSelectModel;
        model.previewRole = model.confirmedRole ?? CharacterRoleEnum.Archer;
        this.dispatchEvent(CharacterSelectEvent.SelectionChanged);
    }

    /** 将预览职业切换为用户点击的 role，并通知界面刷新。 */
    selectRole(role: CharacterRoleEnum) {
        const model = this.ent.CharacterSelectModel;
        if (model.previewRole === role) {
            return;
        }
        model.previewRole = role;
        this.dispatchEvent(CharacterSelectEvent.SelectionChanged);
    }

    /** 从当前预览职业以外的职业中随机选择一个用于预览。 */
    selectRandomRole() {
        const currentRole = this.ent.CharacterSelectModel.previewRole;
        const choices = [CharacterRoleEnum.Warrior, CharacterRoleEnum.Archer, CharacterRoleEnum.Mage]
            .filter((role) => role !== currentRole);
        const randomRole = choices[Math.floor(Math.random() * choices.length)] ?? currentRole;
        this.selectRole(randomRole);
    }

    /** 将当前预览职业记录为本次运行确认的职业。 */
    confirmSelection() {
        const model = this.ent.CharacterSelectModel;
        if (model.confirmedRole === model.previewRole) {
            return;
        }
        model.confirmedRole = model.previewRole;
        this.dispatchEvent(CharacterSelectEvent.SelectionChanged);
    }
}
