/** 地图事件。 */
export enum AdventureMapEvent {
    /** 路线、进度或待处理事件发生变化，无参数。 */
    Changed = "adventure_map_changed",
    /** 打开待处理的宝箱，参数为当前关卡中的节点 ID。 */
    OpenChest = "adventure_map_open_chest",
}

/** 地图上的可进入事件类型。 */
export enum AdventureMapNodeType {
    /** 商店。 */
    Shop = "shop",
    /** 宝箱。 */
    Chest = "chest",
    /** 精英敌人。 */
    Elite = "elite",
    /** 普通敌人。 */
    Enemy = "enemy",
}

/** 一层可抽取的事件类型及其权重。 */
export interface IAdventureMapWeight {
    type: AdventureMapNodeType;
    weight: number;
}

/** 路线中的节点。第 0 列是出发点，事件类型为空。 */
export interface IAdventureMapNode {
    id: number;
    column: number;
    lane: number;
    laneCount: number;
    type: AdventureMapNodeType | null;
    nextIds: number[];
}

/** 本关生成的路线、当前位置和实际走过的节点。 */
export interface IAdventureMapStage {
    mapId: number;
    name: string;
    floorCount: number;
    nodes: IAdventureMapNode[];
    currentNodeId: number;
    visitedIds: Set<number>;
}
