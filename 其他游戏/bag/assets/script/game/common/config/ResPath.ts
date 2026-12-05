export class ResPath {
    /**
     * 获取装备图标
     */
    static getGearSpriteItemIcon(id: number): string {
        return `texture/Gear/${id}/spriteFrame`;
    }

    static getCharacterPortrait(id: number) {
        return `gui/characterSelect/texture/${id}Portrait/spriteFrame`;
    }

    static getCharacterRoleIcon(id: number) {
        return `gui/characterSelect/texture/${id}Role/spriteFrame`;
    }

    static getMapEmblem(type: string) {
        return `gui/map/texture/mapEmblem-${type}/spriteFrame`;
    }

    static getRuneIcon(id: number) {
        return `texture/runes/${id}/spriteFrame`;
    }
}
