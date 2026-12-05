import { _decorator, Button, Graphics, instantiate, Label, Layout, Node, Prefab, ScrollView, Sprite, UITransform, Vec2, Widget } from "cc";
import { oops } from "db://oops-framework/core/Oops";
import { gui } from "db://oops-framework/core/gui/Gui";
import { LayerType } from "db://oops-framework/core/gui/layer/LayerEnum";
import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CCView } from "db://oops-framework/module/common/CCView";
import type { AdventureMap } from "./AdventureMap";
import { AdventureMapBll } from "./AdventureMapBll";
import { AdventureMapEvent, AdventureMapNodeType } from "./AdventureMapEvent";
import type { IAdventureMapStage } from "./AdventureMapEvent";
import { lang } from "../common/Language";
import { smc } from "../common/SingletonModuleComp";
import { ColorConst } from "../common/config/ColorConst";
import { ResPath } from "../common/config/ResPath";
import { TableCharacter } from "../common/table/TableCharacter";
import { MapRouteLines } from "./MapRouteLines";
import { mapNodeSpacing } from "./MapVisualMetrics";

const { ccclass, property } = _decorator;
const worldSize = { width: 2668, height: 750 };
const nodeRadius = 37;
const nodeLabels: Record<AdventureMapNodeType, string> = {
    [AdventureMapNodeType.Shop]: "商店",
    [AdventureMapNodeType.Chest]: "宝箱",
    [AdventureMapNodeType.Elite]: "精英敌人",
    [AdventureMapNodeType.Enemy]: "普通敌人",
};

@ccclass("AdventureMapView")
@ecs.register("AdventureMapView", false)
@gui.register("AdventureMapView", { layer: LayerType.UI, prefab: "gui/map/AdventureMapView" })
export class AdventureMapView extends CCView<AdventureMap> {
    @property(Prefab)
    private floorPrefab: Prefab = null!;

    @property(Prefab)
    private nodePrefab: Prefab = null!;

    private renderedStage: IAdventureMapStage | null = null;
    private readonly positions = new Map<number, Vec2>();
    private readonly nodeViews = new Map<number, Node>();
    private contentWidth = worldSize.width;
    private focusedNodeId = -1;
    private leaving = false;

    private get business() {
        return this.ent.getBusiness<AdventureMapBll>(AdventureMapBll);
    }

    start() {
        const role = this.ent.AdventureMapModel.characterRole!;
        const character = TableCharacter.getConfigById(role);
        if (!character) {
            throw new Error(`缺少地图出征角色：${role}`);
        }
        const portrait = ResPath.getCharacterPortrait(role);
        void this.setSprite(this.getNode("spHeroHud")!, portrait);
        void this.setSprite(this.getNode("spHeroMap")!, portrait);
        this.getNode("lbtHeroName")!.getComponent(Label)!.string = character.name;
        this.getNode("lbtHeroHp")!.getComponent(Label)!.string = `${character.hp} / ${character.hp}`;
        this.on(AdventureMapEvent.Changed, this.refresh, this);
        this.on(AdventureMapEvent.OpenChest, this.openChest, this);
        this.refresh();
    }

    reset() {
        this.off(AdventureMapEvent.Changed, this.refresh, this);
        this.off(AdventureMapEvent.OpenChest, this.openChest, this);
        this.positions.clear();
        this.nodeViews.clear();
    }

    private refresh() {
        const stage = this.business.getStage();
        const newStage = this.renderedStage !== stage;
        if (newStage) {
            this.buildRoute(stage);
            this.renderedStage = stage;
        }
        const model = this.ent.AdventureMapModel;
        this.getNode("lbtRegion")!.getComponent(Label)!.string = `第 ${model.stageIndex + 1} / ${model.mapPools.length} 关 · ${stage.name}`;
        const available = new Set(stage.nodes[stage.currentNodeId].nextIds.filter((id) => this.business.canSelect(id)));
        this.refreshNodes(stage, available);
        this.getNode("mapLines")!.getComponent(MapRouteLines)!.setRoute(stage, this.positions, available);
        this.drawProgress(stage);
        this.refreshEvent(stage);
        const point = this.positions.get(stage.currentNodeId)!;
        this.getNode("mapHeroAnchor")!.setPosition(point.x, point.y);
        if (newStage || this.focusedNodeId !== stage.currentNodeId) {
            this.focusedNodeId = stage.currentNodeId;
            const viewport = this.getNode("mapViewport")!;
            const viewWidth = viewport.getComponent(UITransform)!.width;
            const scrollOffset = Math.min(this.contentWidth - viewWidth, point.x + this.contentWidth / 2 - viewWidth * 0.30);
            viewport.getComponent(ScrollView)!.scrollToOffset(new Vec2(Math.max(0, scrollOffset), 0), newStage ? 0 : 0.32);
        }
    }

    private buildRoute(stage: IAdventureMapStage) {
        const content = this.getNode("mapContent")!;
        const contentTransform = content.getComponent(UITransform)!;
        const floorLayer = this.getNode("mapFloors")!;
        for (const previous of [...floorLayer.children]) {
            previous.removeFromParent();
            previous.destroy();
        }
        this.positions.clear();
        this.nodeViews.clear();
        const floors = Array.from({ length: stage.floorCount + 1 }, (_, column) => {
            const floor = instantiate(this.floorPrefab);
            floor.parent = floorLayer;
            floor.getComponent(Layout)!.enabled = column > 0;
            if (stage.floorCount > 1 && column >= stage.floorCount - 1) {
                const transform = floor.getComponent(UITransform)!;
                transform.width += column === stage.floorCount
                    ? mapNodeSpacing.lastFloorWidthIncrease : mapNodeSpacing.penultimateFloorWidthIncrease;
            }
            return floor;
        });
        for (const data of stage.nodes) {
            if (!data.type) {
                continue;
            }
            const node = instantiate(this.nodePrefab);
            node.parent = floors[data.column];
            node.getChildByName("lbtNodeName")!.getComponent(Label)!.string = nodeLabels[data.type];
            void this.setSprite(node.getChildByName("spEmblem")!, ResPath.getMapEmblem(data.type));
            node.on(Button.EventType.CLICK, () => {
                if (!this.leaving) {
                    this.business.selectNode(data.id);
                }
            }, this);
            this.nodeViews.set(data.id, node);
        }
        for (const floor of floors.slice(1)) {
            const layout = floor.getComponent(Layout)!;
            const markerHeight = floor.children[0].getComponent(UITransform)!.height;
            const laneStep = floor.children.length === 2 ? mapNodeSpacing.twoLanes : mapNodeSpacing.threeLanes;
            layout.spacingY = laneStep - markerHeight;
            layout.updateLayout(true);
        }
        const floorLayout = floorLayer.getComponent(Layout)!;
        floorLayout.spacingX = mapNodeSpacing.columnStep - floors[0].getComponent(UITransform)!.width;
        floorLayout.updateLayout(true);
        this.contentWidth = Math.max(worldSize.width, floorLayer.getComponent(UITransform)!.width);
        contentTransform.setContentSize(this.contentWidth, worldSize.height);
        this.getNode("spMapPanorama")!.getComponent(UITransform)!.setContentSize(this.contentWidth, worldSize.height);
        floorLayer.getComponent(Widget)!.updateAlignment();
        for (const data of stage.nodes) {
            const visual = this.nodeViews.get(data.id) ?? floors[0];
            const point = contentTransform.convertToNodeSpaceAR(visual.worldPosition);
            this.positions.set(data.id, new Vec2(point.x, point.y));
        }
        const start = this.positions.get(0)!;
        const startDisc = this.getNode("mapStartDisc")!;
        startDisc.setPosition(start.x, start.y);
        this.drawDisc(startDisc.getComponent(Graphics)!, false, true);
    }

    private refreshNodes(stage: IAdventureMapStage, availableNodes: ReadonlySet<number>) {
        this.nodeViews.forEach((node, id) => {
            const visited = stage.visitedIds.has(id);
            const available = availableNodes.has(id);
            node.getComponent(Button)!.interactable = available;
            node.getChildByName("spEmblem")!.getComponent(Sprite)!.color = available || visited
                ? ColorConst.mapNodeEmblem : ColorConst.mapNodeLockedEmblem;
            this.drawDisc(node.getChildByName("nodeDisc")!.getComponent(Graphics)!, available, visited);
        });
    }

    private drawDisc(graphics: Graphics, available: boolean, visited: boolean) {
        graphics.clear();
        graphics.fillColor = ColorConst.mapNodeOutline;
        graphics.circle(0, 0, nodeRadius + 2);
        graphics.fill();
        graphics.fillColor = available ? ColorConst.mapNodeEmblem : ColorConst.mapNodeRim;
        graphics.circle(0, 0, nodeRadius - 1);
        graphics.fill();
        graphics.fillColor = available || visited ? ColorConst.mapNodeActiveFill : ColorConst.mapNodeFill;
        graphics.circle(0, 0, nodeRadius - (available ? 6 : 4));
        graphics.fill();
    }

    private drawProgress(stage: IAdventureMapStage) {
        const current = stage.nodes[stage.currentNodeId].column;
        this.getNode("lbtMapProgress")!.getComponent(Label)!.string = `${current} / ${stage.floorCount}`;
        const dots = this.getNode("mapProgressDots")!.getComponent(Graphics)!;
        dots.clear();
        const gap = Math.min(22, 222 / stage.floorCount);
        Array.from({ length: stage.floorCount }, (_, index) => index).forEach((index) => {
            dots.fillColor = index < current ? ColorConst.mapRouteVisited : ColorConst.mapProgressIdle;
            dots.circle((index - (stage.floorCount - 1) / 2) * gap, 0, Math.min(6, gap * 0.32));
            dots.fill();
        });
    }

    private refreshEvent(stage: IAdventureMapStage) {
        const model = this.ent.AdventureMapModel;
        const event = stage.nodes[model.pendingNodeId];
        const showEvent = !!model.pendingNodeId && event.type !== AdventureMapNodeType.Chest;
        this.getNode("nodeEventOverlay")!.active = showEvent || model.completed;
        this.getNode("btnCancelMapEvent")!.active = showEvent;
        if (model.completed) {
            this.getNode("lbtEventTitle")!.getComponent(Label)!.string = "冒险完成";
            this.getNode("lbtEventDescription")!.getComponent(Label)!.string = "已完成全部三关";
            this.getNode("lbtEventContinue")!.getComponent(Label)!.string = "返回主菜单";
        } else if (showEvent && event.type) {
            this.getNode("lbtEventTitle")!.getComponent(Label)!.string = nodeLabels[event.type];
            this.getNode("lbtEventDescription")!.getComponent(Label)!.string = `第 ${event.column} 层 · 完成后继续探索`;
            this.getNode("lbtEventContinue")!.getComponent(Label)!.string = "继续前进";
        }
    }

    private openChest(event: string, nodeId: number) {
        const business = this.business;
        void smc.chest.open(nodeId)
            .then((node) => !!node, () => false)
            .then((opened) => {
                if (!opened && business.cancelChest(nodeId)) {
                    oops.gui.toast(lang("common_open_failed"));
                }
            });
    }

    btnBack() {
        if (this.leaving || this.ent.AdventureMapModel.pendingNodeId) {
            return;
        }
        this.leaving = true;
        void smc.characterSelect.open()
            .then((node) => !!node, () => false)
            .then((opened) => {
                this.leaving = false;
                if (opened) {
                    this.remove();
                } else {
                    oops.gui.toast(lang("common_open_failed"));
                }
            });
    }

    btnCancelMapEvent() {
        this.business.cancelEvent();
    }

    btnCompleteMapEvent() {
        if (this.ent.AdventureMapModel.completed) {
            this.remove();
        } else {
            this.business.completeEvent();
        }
    }
}
