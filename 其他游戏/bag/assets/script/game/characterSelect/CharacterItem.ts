import { _decorator, Color, Enum, Label, Node, Sprite, tween, UITransform, Vec3 } from "cc";
import type { Tween } from "cc";
import { GameComponent } from "db://oops-framework/module/common/GameComponent";
import { ColorConst } from "../common/config/ColorConst";
import { ResPath } from "../common/config/ResPath";
import { CharacterRoleEnum } from "../common/table/CharacterRoleEnum";
import type { TableCharacter } from "../common/table/TableCharacter";
import { CharacterSelectEvent } from "./CharacterSelectEvent";
import type { ICharacterWeaponPreview } from "./CharacterSelectEvent";

const { ccclass, property } = _decorator;
const liftHeight = 10;
const floatHeight = 6.25;
const transitionDuration = 0.22;
const floatHalfDuration = 1.35;
const glowSpinDuration = 26;

@ccclass("CharacterItem")
export class CharacterItem extends GameComponent {
    @property({ type: Enum(CharacterRoleEnum) })
    role: CharacterRoleEnum = CharacterRoleEnum.Archer;

    private readonly cardRestPosition = new Vec3();
    private readonly portraitRestPosition = new Vec3();
    private cardTween?: Tween<Node>;
    private portraitTween?: Tween<Node>;
    private glowTween?: Tween<Node>;
    private selected = false;

    onLoad() {
        super.onLoad();
        this.cardRestPosition.set(this.node.position);
        this.portraitRestPosition.set(this.getNode("spPortrait")!.position);
    }

    protected onEnable() {
        if (this.selected) {
            this.animateSelection();
        }
    }

    protected onDisable() {
        this.stopSelectionTweens();
        this.node.setPosition(this.cardRestPosition);
        this.getNode("spPortrait")!.setPosition(this.portraitRestPosition);
        this.getNode("cardGlow")!.angle = 0;
    }

    setData(character: TableCharacter, weapons: ICharacterWeaponPreview[]) {
        this.getNode("lbtName")!.getComponent(Label)!.string = character.name;
        this.getNode("lbtHp")!.getComponent(Label)!.string = String(character.hp);
        const mainColor = new Color(character.mainColor);
        this.getNode("cardOuterGlow")!.getComponent(Sprite)!.color = mainColor;
        const spotlightColor = mainColor.clone();
        spotlightColor.a = ColorConst.characterSpotlightOpacity;
        this.getNode("cardGlow")!.getComponent(Sprite)!.color = spotlightColor;
        void this.setSprite(this.getNode("spPortrait")!, ResPath.getCharacterPortrait(character.id));
        void this.setSprite(this.getNode("spRoleIcon")!, ResPath.getCharacterRoleIcon(character.id));
        this.showWeapons(weapons);
    }

    setSelected(selected: boolean) {
        if (this.selected === selected) {
            return;
        }
        this.selected = selected;
        this.animateSelection();
    }

    private animateSelection() {
        this.stopSelectionTweens();
        const portrait = this.getNode("spPortrait")!;
        const glow = this.getNode("cardGlow")!;
        this.getNode("cardSelected")!.active = this.selected;
        this.getNode("cardOuterGlow")!.active = this.selected;
        glow.active = this.selected;
        glow.angle = 0;

        const cardPosition = this.cardRestPosition.clone();
        cardPosition.y += this.selected ? liftHeight : 0;
        this.cardTween = tween(this.node)
            .to(transitionDuration, { position: cardPosition }, { easing: "cubicOut" })
            .start();

        if (this.selected) {
            const floatingPosition = this.portraitRestPosition.clone();
            floatingPosition.y += floatHeight;
            this.portraitTween = tween(portrait)
                .repeatForever(tween<Node>()
                    .to(floatHalfDuration, { position: floatingPosition }, { easing: "sineInOut" })
                    .to(floatHalfDuration, { position: this.portraitRestPosition }, { easing: "sineInOut" }))
                .start();
            this.glowTween = tween(glow)
                .repeatForever(tween<Node>()
                    .to(glowSpinDuration, { angle: -360 })
                    .set({ angle: 0 }))
                .start();
        } else {
            this.portraitTween = tween(portrait)
                .to(transitionDuration, { position: this.portraitRestPosition }, { easing: "sineOut" })
                .start();
        }
    }

    private stopSelectionTweens() {
        this.cardTween?.stop();
        this.portraitTween?.stop();
        this.glowTween?.stop();
    }

    private showWeapons(weapons: ICharacterWeaponPreview[]) {
        const bagLayer = this.getNode("weaponLayer")!;
        bagLayer.destroyAllChildren();
        const slotLayer = this.getNode("slotLayer")!;
        const slots = slotLayer.children;
        const origin = this.getNode("slot00")!.position;
        const horizontalStep = this.getNode("slot01")!.position.x - origin.x;
        const verticalStep = this.getNode("slot10")!.position.y - origin.y;
        const occupied = new Set<string>();
        for (const weapon of weapons) {
            for (const cell of weapon.cells) {
                occupied.add(`slot${cell.row}${cell.col}`);
            }
        }
        slots.forEach((slot) => {
            this.getNode(`${slot.name}Occupied`)!.active = occupied.has(slot.name);
        });
        weapons.forEach((weapon, index) => {
            const node = new Node(`spWeapon${index}`);
            node.layer = bagLayer.layer;
            node.parent = bagLayer;
            node.setPosition(
                origin.x + horizontalStep * (weapon.col + (weapon.rotatedWidth - 1) / 2),
                origin.y + verticalStep * (weapon.row + (weapon.rotatedHeight - 1) / 2),
            );
            node.angle = -weapon.rot * 90;
            const transform = node.addComponent(UITransform);
            transform.setContentSize(horizontalStep * weapon.width, -verticalStep * weapon.height);
            const sprite = node.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            sprite.trim = false;
            void this.setSprite(node, ResPath.getGearSpriteItemIcon(weapon.id));
        });
    }

    btnSelect() {
        this.dispatchEvent(CharacterSelectEvent.RoleClicked, this.role);
    }
}
