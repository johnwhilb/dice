import { _decorator, BlockInputEvents, Component, director, Director, Graphics, Layers, Node, tween, UITransform } from "cc";
import { oops } from "db://oops-framework/core/Oops";
import { ColorConst } from "../../common/config/ColorConst";

const { ccclass } = _decorator;

@ccclass("TransitionView")
export class TransitionView extends Component {
    static play(open: () => Promise<boolean>) {
        const root = oops.gui.root;
        const node = new Node("gameTransition");
        node.layer = Layers.Enum.UI_2D;
        node.parent = root;
        const size = root.getComponent(UITransform).contentSize;
        node.addComponent(UITransform).setContentSize(size);
        node.addComponent(BlockInputEvents);
        const coverage = Math.hypot(size.width, size.height) / 2;
        return node.addComponent(TransitionView).run(open, coverage);
    }

    private run(open: () => Promise<boolean>, coverage: number) {
        const graphics = this.addComponent(Graphics);
        graphics.fillColor = ColorConst.transitionCover;
        const circle = { radius: 0 };
        const draw = () => {
            graphics.clear();
            graphics.circle(0, 0, circle.radius);
            graphics.fill();
        };

        return new Promise<boolean>((resolve) => {
            const reveal = (ready: boolean) => {
                tween(circle)
                    .to(0.24, { radius: 0 }, { easing: "quadInOut", onUpdate: draw })
                    .call(() => {
                        this.node.destroy();
                        resolve(ready);
                    })
                    .start();
            };

            tween(circle)
                .to(0.24, { radius: coverage }, { easing: "quadInOut", onUpdate: draw })
                .call(() => {
                    Promise.resolve().then(open).then((ready) => {
                        director.once(Director.EVENT_AFTER_DRAW, () => {
                            reveal(ready);
                        });
                    }, () => {
                        reveal(false);
                    });
                })
                .start();
        });
    }
}
