import { Color } from "cc";

export class ColorConst {
    static readonly transitionCover: Color = new Color("#0f1420");

    static readonly characterSpotlightOpacity = 87;

    static readonly mapRoute = new Color(72, 61, 45, 172);
    static readonly mapRouteVisited = new Color(245, 198, 100, 255);
    static readonly mapRouteAvailable = new Color(255, 228, 161, 255);
    static readonly mapNodeOutline = new Color("#141111");
    static readonly mapNodeRim = new Color("#51463A");
    static readonly mapNodeFill = new Color("#201A16");
    static readonly mapNodeActiveFill = new Color("#423023");
    static readonly mapNodeEmblem = new Color("#FFF4DF");
    static readonly mapNodeLockedEmblem = new Color(255, 242, 220, 105);
    static readonly mapProgressIdle = new Color("#494651");

    static readonly textTags: Map<string, string> = new Map<string, string>([
        ["fg", "#dadada"],
        ["bg10", "#707070"],
        ["light_bg", "#777777"],
        ["yellow", "#facf00"],
        ["green", "#8bbf40"],
        ["blue", "#019bd6"],
        ["red", "#e91d39"],
        ["orange", "#f07021"],
        ["purple", "#8e559e"],
        ["blue2", "#4778ba"],
        ["yellow2", "#f59f10"],
        ["fgm5", "#bababa"],
    ]);

    // 通用颜色
    static WHITE: Color = new Color(255, 255, 255, 255);
    static YELLOW: Color = new Color(255, 255, 0, 255);
    static GREEN: Color = new Color(0, 255, 0, 255);
    static GREEN2: Color = new Color(67, 146, 71, 255);
    static BLUE: Color = new Color(0, 0, 255, 255);
    static RED: Color = new Color(255, 0, 0, 255);
    static MAGENTA: Color = new Color(255, 0, 255, 255);
    static BLACK: Color = new Color(0, 0, 0, 255);
    static ORANGE: Color = new Color(255, 127, 0, 255);
    static GRAY: Color = new Color(166, 166, 166, 255);

    /** 文本颜色 */
    /** #D9CBAF */
    static NO1: Color = new Color(217, 203, 175, 255);

    /** 转换色值格式**/
    public static getColorStrByColorUint(color: number): string {
        let colorStr: string = color.toString(16);
        while (colorStr.length < 6) {
            colorStr = "0" + colorStr;
        }
        const theColor: string = "#" + colorStr;
        return theColor;
    }
}
