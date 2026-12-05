import { CCBusiness } from "db://oops-framework/module/common/CCBusiness";
import type { AdventureMap } from "./AdventureMap";
import { AdventureMapEvent, AdventureMapNodeType } from "./AdventureMapEvent";
import type { IAdventureMapNode, IAdventureMapStage, IAdventureMapWeight } from "./AdventureMapEvent";
import type { CharacterRoleEnum } from "../common/table/CharacterRoleEnum";
import { TableMap } from "../common/table/TableMap";
import { TableMapFloor } from "../common/table/TableMapFloor";
import { TableUniversal } from "../common/table/TableUniversal";
import { UniversalNameEnum } from "../common/table/UniversalNameEnum";

const branchProbability = 0.35;

export class AdventureMapBll extends CCBusiness<AdventureMap> {
    /** 根据 Universal 的三关地图池开始本局，role 是出征职业，random 可提供可复现的随机源。 */
    startRun(role: CharacterRoleEnum, random = Math.random) {
        const config = TableUniversal.getConfigById(UniversalNameEnum.ADVENTURE_MAP_POOL);
        if (!config) {
            throw new Error("缺少 Universal 冒险地图池配置");
        }
        const mapPools: number[][] = config.value;
        if (!Array.isArray(mapPools) || mapPools.length !== 3 || mapPools.some((pool) => !Array.isArray(pool) || !pool.length)) {
            throw new Error("冒险地图池必须包含三个非空关卡数组");
        }
        const model = this.ent.AdventureMapModel;
        const stage = this.buildStage(this.drawMapId(mapPools[0], random), random);
        model.reset();
        model.characterRole = role;
        model.mapPools = mapPools;
        model.stage = stage;
    }

    /** 取得本关已经生成的路线与进度。 */
    getStage() {
        return this.ent.AdventureMapModel.stage!;
    }

    /** 判断 nodeId 是否是当前节点的直接后继，且没有待处理事件。 */
    canSelect(nodeId: number) {
        const model = this.ent.AdventureMapModel;
        const stage = model.stage;
        return !!stage && !model.pendingNodeId && !model.completed
            && stage.nodes[stage.currentNodeId].nextIds.includes(nodeId);
    }

    /** 选中可达的 nodeId，打开对应事件界面。 */
    selectNode(nodeId: number) {
        if (!this.canSelect(nodeId)) {
            return;
        }
        this.ent.AdventureMapModel.pendingNodeId = nodeId;
        this.dispatchEvent(AdventureMapEvent.Changed);
        if (this.getStage().nodes[nodeId].type === AdventureMapNodeType.Chest) {
            this.dispatchEvent(AdventureMapEvent.OpenChest, nodeId);
        }
    }

    /** 关闭当前事件提示，将角色留在上一已完成节点。 */
    cancelEvent() {
        const model = this.ent.AdventureMapModel;
        if (!model.pendingNodeId || this.isPendingChest(model.pendingNodeId)) {
            return;
        }
        model.pendingNodeId = 0;
        this.dispatchEvent(AdventureMapEvent.Changed);
    }

    /** 判断 nodeId 是否是当前关卡中正在处理的宝箱。 */
    isPendingChest(nodeId: number) {
        const model = this.ent.AdventureMapModel;
        return !!nodeId && model.pendingNodeId === nodeId
            && model.stage?.nodes[nodeId]?.type === AdventureMapNodeType.Chest;
    }

    /** 关闭尚未领取的宝箱 nodeId，玩家停留在原节点。 */
    cancelChest(nodeId: number) {
        if (!this.isPendingChest(nodeId)) {
            return false;
        }
        this.ent.AdventureMapModel.pendingNodeId = 0;
        this.dispatchEvent(AdventureMapEvent.Changed);
        return true;
    }

    /** 领取当前宝箱 nodeId 发放的 runeId，记录奖励并推进路线。 */
    claimChestRune(nodeId: number, runeId: number) {
        if (!this.isPendingChest(nodeId)) {
            return false;
        }
        this.ent.AdventureMapModel.runeIds.push(runeId);
        this.finishNode(Math.random);
        return true;
    }

    /** 完成当前占位事件，末列完成后用 random 从下一关的地图池抽图。 */
    completeEvent(random = Math.random) {
        const nodeId = this.ent.AdventureMapModel.pendingNodeId;
        if (!nodeId || this.isPendingChest(nodeId)) {
            return;
        }
        this.finishNode(random);
    }

    /** 提交当前待处理节点，末列用 random 生成下一关。 */
    private finishNode(random: () => number) {
        const model = this.ent.AdventureMapModel;
        const stage = this.getStage();
        const node = stage.nodes[model.pendingNodeId];
        if (node.nextIds.length) {
            stage.currentNodeId = node.id;
            stage.visitedIds.add(node.id);
        } else if (model.stageIndex + 1 === model.mapPools.length) {
            stage.currentNodeId = node.id;
            stage.visitedIds.add(node.id);
            model.completed = true;
        } else {
            const nextIndex = model.stageIndex + 1;
            const nextMap = this.drawMapId(model.mapPools[nextIndex], random);
            model.stage = this.buildStage(nextMap, random);
            model.stageIndex = nextIndex;
        }
        model.pendingNodeId = 0;
        this.dispatchEvent(AdventureMapEvent.Changed);
    }

    /** 用 random 从当关候选数组 pool 中等概率选出地图 ID。 */
    private drawMapId(pool: number[], random: () => number) {
        return pool[Math.floor(random() * pool.length)];
    }

    /** 从 mapId 读取各层配置，用 random 生成节点类型和可达的相邻列连线。 */
    private buildStage(mapId: number, random: () => number): IAdventureMapStage {
        const map = TableMap.getConfigById(mapId);
        if (!map || !map.mapFloorPool.length) {
            throw new Error(`缺少地图或地图层配置：${mapId}`);
        }
        const origin: IAdventureMapNode = { id: 0, column: 0, lane: 0, laneCount: 1, type: null, nextIds: [] };
        const nodes = [origin];
        let previous = [origin];
        map.mapFloorPool.forEach((floorId: number, index: number) => {
            const floor = TableMapFloor.getConfigById(floorId);
            if (!floor || !Number.isInteger(floor.minCount) || !Number.isInteger(floor.maxCount)
                || floor.minCount < 1 || floor.maxCount > 3 || floor.minCount > floor.maxCount) {
                throw new Error(`无效的地图层节点数量：${floorId}`);
            }
            const choices = this.readWeights(floor.maybeEvent, floorId);
            if (index + 1 === map.mapFloorPool.length
                && (floor.minCount !== 1 || floor.maxCount !== 1 || choices.some((item) => item.type !== AdventureMapNodeType.Elite))) {
                throw new Error(`地图 ${mapId} 的末层必须为单个精英敌人`);
            }
            const count = floor.minCount + Math.floor(random() * (floor.maxCount - floor.minCount + 1));
            let remaining = choices.slice();
            const column = Array.from({ length: count }, (_, lane) => {
                if (!remaining.length) {
                    remaining = choices.slice();
                }
                const choiceIndex = this.drawType(remaining, random);
                const [choice] = remaining.splice(choiceIndex, 1);
                const node: IAdventureMapNode = {
                    id: nodes.length, column: index + 1, lane, laneCount: count, type: choice.type, nextIds: [],
                };
                nodes.push(node);
                return node;
            });
            this.connectColumns(previous, column, random);
            previous = column;
        });
        return { mapId, name: map.name, floorCount: map.mapFloorPool.length, nodes, currentNodeId: 0, visitedIds: new Set([0]) };
    }

    /** 校验 floorId 的原始权重数组 entries，转换为四种地图事件的有效权重。 */
    private readWeights(entries: unknown[], floorId: number): IAdventureMapWeight[] {
        const types = Object.values(AdventureMapNodeType);
        const choices: IAdventureMapWeight[] = [];
        for (const entry of entries) {
            const type = Array.isArray(entry) ? types.find((item) => item === entry[0]) : undefined;
            if (!type || !Array.isArray(entry)
                || typeof entry[1] !== "number" || !Number.isFinite(entry[1]) || entry[1] <= 0) {
                throw new Error(`地图层 ${floorId} 有无效的事件类型或权重`);
            }
            if (choices.some((choice) => choice.type === type)) {
                throw new Error(`地图层 ${floorId} 有重复的事件权重`);
            }
            choices.push({ type, weight: entry[1] });
        }
        if (!choices.length) {
            throw new Error(`地图层 ${floorId} 缺少事件权重`);
        }
        return choices;
    }

    /** 用 random 按相对权重从 choices 中取一个事件索引。 */
    private drawType(choices: IAdventureMapWeight[], random: () => number) {
        let roll = random() * choices.reduce((total, item) => total + item.weight, 0);
        const index = choices.findIndex((item) => {
            roll -= item.weight;
            return roll < 0;
        });
        return index >= 0 ? index : choices.length - 1;
    }

    /** 将 from 和 to 两列按高低顺序连通，用 random 补充不交叉的支线。 */
    private connectColumns(from: IAdventureMapNode[], to: IAdventureMapNode[], random: () => number) {
        const edges: { left: number; right: number }[] = [];
        const steps = Math.max(from.length, to.length) - 1;
        Array.from({ length: steps + 1 }, (_, index) => {
            const progress = steps ? index / steps : 0;
            return { left: Math.round(progress * (from.length - 1)), right: Math.round(progress * (to.length - 1)) };
        }).forEach((edge) => {
            edges.push(edge);
            from[edge.left].nextIds.push(to[edge.right].id);
        });
        from.forEach((left) => {
            to.forEach((right) => {
                if (left.nextIds.includes(right.id) || random() >= branchProbability) {
                    return;
                }
                const crosses = edges.some((edge) => (edge.left - left.lane) * (edge.right - right.lane) < 0);
                if (!crosses) {
                    edges.push({ left: left.lane, right: right.lane });
                    left.nextIds.push(right.id);
                }
            });
        });
    }
}
