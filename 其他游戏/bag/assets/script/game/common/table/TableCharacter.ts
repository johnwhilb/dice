import { BaseCharacter } from "./BaseCharacter";

export interface ICharacterStarterWeapon {
    id: number;
    col: number;
    row: number;
    rot: number;
}

/**
 * Character 配置扩展类。
 *
 * 此文件只会自动创建一次。
 * 可以在这里安全编写项目自己的方法。
 */
export class TableCharacter extends BaseCharacter {
    get initialWeapons(): ICharacterStarterWeapon[] {
        return super.initialWeapons;
    }
}
