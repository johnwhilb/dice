/** 选角界面事件。 */
export enum CharacterSelectEvent {
    /** 预览或已确认职业状态变更，无参数。 */
    SelectionChanged = "character_select_selection_changed",
    /** 点击职业卡，参数为卡片配置的角色 ID。 */
    RoleClicked = "character_select_role_clicked",
}

/** 从左上角开始计数的行囊格坐标。 */
export interface ICharacterBagCell {
    col: number;
    row: number;
}

/** 武器的原始尺寸、旋转后尺寸及落在行囊内的实格坐标。 */
export interface ICharacterWeaponPreview {
    id: number;
    rot: number;
    col: number;
    row: number;
    width: number;
    height: number;
    rotatedWidth: number;
    rotatedHeight: number;
    cells: ICharacterBagCell[];
}
