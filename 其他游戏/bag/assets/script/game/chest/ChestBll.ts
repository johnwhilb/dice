import { CCBusiness } from "db://oops-framework/module/common/CCBusiness";
import { smc } from "../common/SingletonModuleComp";
import { TableRunes } from "../common/table/TableRunes";
import { AdventureMapBll } from "../map/AdventureMapBll";
import type { Chest } from "./Chest";
import { ChestEvent, ChestPhase } from "./ChestEvent";

export class ChestBll extends CCBusiness<Chest> {
    /** 获取地图业务以校验宝箱节点和提交奖励。 */
    private get mapBusiness() {
        return smc.adventureMap.getBusiness<AdventureMapBll>(AdventureMapBll);
    }

    /** 为当前地图的宝箱节点 nodeId 初始化开箱数据。 */
    prepare(nodeId: number) {
        if (!this.mapBusiness.isPendingChest(nodeId)) {
            return false;
        }
        const model = this.ent.ChestModel;
        model.reset();
        model.nodeId = nodeId;
        return true;
    }

    /** 开箱只抽取一次，random 用于在符文配置中等概率选出一个奖励。 */
    beginOpen(random = Math.random) {
        const model = this.ent.ChestModel;
        if (model.phase !== ChestPhase.Closed || !this.mapBusiness.isPendingChest(model.nodeId)) {
            return;
        }
        const runes = TableRunes.getAllConfig();
        if (!runes.length) {
            throw new Error("符文配置表没有可抽取的奖励");
        }
        const rune = runes[Math.floor(random() * runes.length)];
        model.runeId = rune.id;
        model.phase = ChestPhase.Opening;
        this.dispatchEvent(ChestEvent.Changed);
    }

    /** 开箱动画结束后揭晓已经抽取的奖励。 */
    finishOpen() {
        const model = this.ent.ChestModel;
        if (model.phase === ChestPhase.Opening) {
            model.phase = ChestPhase.Reward;
            this.dispatchEvent(ChestEvent.Changed);
        }
    }

    /** 确认领取已揭晓的奖励，交给地图模块入账并推进节点。 */
    claim() {
        const model = this.ent.ChestModel;
        if (model.phase !== ChestPhase.Reward || !this.mapBusiness.claimChestRune(model.nodeId, model.runeId)) {
            return false;
        }
        model.phase = ChestPhase.Claimed;
        return true;
    }
}
