import { WECHAT } from "cc/env";
import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CCEntity } from "db://oops-framework/module/common/CCEntity";
import { WxPlatform } from "./wx/WxPlatform";

@ecs.register("Platform")
export class Platform extends CCEntity {
    init() {
        if (WECHAT) {
            this.addBusiness(WxPlatform);
        }
    }
}
