import { CCBusiness } from "db://oops-framework/module/common/CCBusiness";
import type { Platform } from "../Platform";
import { PlatformEvent } from "../PlatformEvent";

interface IWechatPageLoadOptions {
    openlink: string;
}

interface IWechatPageManager {
    load(options: IWechatPageLoadOptions): Promise<unknown>;
    show(): void | Promise<unknown>;
}

interface IWechatGameApi {
    createPageManager?(): IWechatPageManager;
}

declare const wx: IWechatGameApi | undefined;

// 微信游戏圈 openlink 游戏内打开
const gameCommunityOpenlink = "-SSEykJvFV3pORt5kTNpSyBRI1nD7i8acFdGyZtFgE7AZyjhgOUimzGVdvhogtHDbOEYlRB8Jom8Eei0np-OJSN-ENR8IuZ8vi1tbuJq_hIuluacXJ8a2FXCTQmdygaOvGkvedr8B9DXQ78pjRYG0rJXWCoVBP5EI_4YiPj9Mafndg3NrBzI67LghtfRfvRgLdlO2iTJWaz36UdOeGnjV2vzb1LtlcYCStaWVdUXCmQVw8zkNXpAacwL_00fSH6X2SNmzsDICr25lDxe_t4TXbZNMQpaNHHeR73J8TcVaByYGOGJwIflrT_GvksfMbSXo_OkRiey9zgxhYYiZ-5IkQ";

export class WxPlatform extends CCBusiness<Platform> {
    private openingGameCommunity = false;

    /** 注册打开微信游戏圈的全局事件。 */
    protected init() {
        this.on(PlatformEvent.OpenGameCommunity, this.openGameCommunity, this);
    }

    /** 加载配置的微信游戏圈页面，成功后打开。 */
    private openGameCommunity() {
        if (this.openingGameCommunity) {
            return;
        }
        if (!gameCommunityOpenlink) {
            console.warn("微信游戏圈尚未配置 openlink");
            return;
        }
        if (typeof wx === "undefined" || !wx.createPageManager) {
            console.warn("当前微信环境不支持 createPageManager");
            return;
        }

        const pageManager = wx.createPageManager();
        const loading = pageManager.load({ openlink: gameCommunityOpenlink });
        this.openingGameCommunity = true;
        loading.then(() => {
            if (this.isValid) {
                return pageManager.show();
            }
        }).catch((error: unknown) => {
            console.error("打开微信游戏圈失败", error);
        }).then(() => {
            this.openingGameCommunity = false;
        });
    }
}
