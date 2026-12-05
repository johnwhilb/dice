import { _decorator, Component, Graphics, Vec2 } from "cc";
import { ColorConst } from "../common/config/ColorConst";
import type { IAdventureMapStage } from "./AdventureMapEvent";
import { mapReferenceScale } from "./MapVisualMetrics";

const { ccclass, property } = _decorator;
const dashLength = 20 * mapReferenceScale;
const activeDashInterval = (20 + 14) * mapReferenceScale;
const dimmedDashInterval = (20 + 15) * mapReferenceScale;
const activeLineWidth = 14 * mapReferenceScale;
const dimmedLineWidth = 12 * mapReferenceScale;
const visitedLineWidth = 10 * mapReferenceScale;
const marchSpeed = 32;
const redrawInterval = 1 / 30;

interface IMapRouteSegment {
    start: Vec2;
    end: Vec2;
}

@ccclass("MapRouteLines")
export class MapRouteLines extends Component {
    @property(Graphics)
    private marchingGraphics: Graphics = null!;

    private readonly marchingSegments: IMapRouteSegment[] = [];
    private offset = 0;
    private redrawTime = 0;

    setRoute(stage: IAdventureMapStage, positions: ReadonlyMap<number, Vec2>, available: ReadonlySet<number>) {
        const graphics = this.getComponent(Graphics)!;
        graphics.clear();
        this.marchingSegments.length = 0;
        const downstream = new Set(stage.nodes[stage.currentNodeId].nextIds);
        for (const node of stage.nodes) {
            if (downstream.has(node.id)) {
                node.nextIds.forEach((id) => downstream.add(id));
            }
        }
        for (const node of stage.nodes) {
            for (const next of node.nextIds) {
                const segment = { start: positions.get(node.id)!, end: positions.get(next)! };
                if (node.id === stage.currentNodeId && available.has(next)) {
                    this.marchingSegments.push(segment);
                } else {
                    const visited = stage.visitedIds.has(node.id) && stage.visitedIds.has(next);
                    const upcoming = downstream.has(node.id) && downstream.has(next);
                    graphics.strokeColor = visited ? ColorConst.mapRouteVisited : ColorConst.mapRoute;
                    graphics.lineWidth = visited ? visitedLineWidth : upcoming ? activeLineWidth : dimmedLineWidth;
                    const interval = visited || upcoming ? activeDashInterval : dimmedDashInterval;
                    this.drawDashes(graphics, segment, interval, 0);
                }
            }
        }
        this.drawMarching();
    }

    update(deltaTime: number) {
        if (!this.marchingSegments.length) {
            return;
        }
        this.offset = (this.offset + deltaTime * marchSpeed) % activeDashInterval;
        this.redrawTime += deltaTime;
        if (this.redrawTime >= redrawInterval) {
            this.redrawTime %= redrawInterval;
            this.drawMarching();
        }
    }

    private drawMarching() {
        this.marchingGraphics.clear();
        this.marchingGraphics.strokeColor = ColorConst.mapRouteAvailable;
        this.marchingGraphics.lineWidth = activeLineWidth;
        for (const segment of this.marchingSegments) {
            this.drawDashes(this.marchingGraphics, segment, activeDashInterval, this.offset);
        }
    }

    private drawDashes(graphics: Graphics, segment: IMapRouteSegment, interval: number, offset: number) {
        const dx = segment.end.x - segment.start.x;
        const dy = segment.end.y - segment.start.y;
        const distance = Math.hypot(dx, dy);
        let position = offset - interval;
        while (position < distance) {
            const start = Math.max(0, position);
            const end = Math.min(distance, position + dashLength);
            if (end > start) {
                graphics.moveTo(segment.start.x + dx * start / distance, segment.start.y + dy * start / distance);
                graphics.lineTo(segment.start.x + dx * end / distance, segment.start.y + dy * end / distance);
            }
            position += interval;
        }
        graphics.stroke();
    }
}
