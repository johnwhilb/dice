/** 宝箱模块事件。 */
export enum ChestEvent {
    /** 宝箱状态或奖励已变化，无参数。 */
    Changed = "chest_changed",
}

/** 宝箱的开启和领取状态。 */
export enum ChestPhase {
    /** 尚未开启。 */
    Closed,
    /** 开箱动画播放中。 */
    Opening,
    /** 奖励已揭晓，可以领取。 */
    Reward,
    /** 奖励已领取。 */
    Claimed,
}
