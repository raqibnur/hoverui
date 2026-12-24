import type { ComponentType } from "react";

import LiquidFillButtonPreview from "@/registry/hover/liquid-fill-button/preview";
import MagneticButtonPreview from "@/registry/hover/magnetic-button/preview";
import BorderTraceButtonPreview from "@/registry/hover/border-trace-button/preview";
import ScrambleButtonPreview from "@/registry/hover/scramble-button/preview";
import SpotlightCardPreview from "@/registry/hover/spotlight-card/preview";
import TiltCardPreview from "@/registry/hover/tilt-card/preview";
import RevealCardPreview from "@/registry/hover/reveal-card/preview";
import ChaseBorderCardPreview from "@/registry/hover/chase-border-card/preview";
import StaggerTextPreview from "@/registry/hover/stagger-text/preview";
import DrawUnderlinePreview from "@/registry/hover/draw-underline/preview";
import BlurSwapLinkPreview from "@/registry/hover/blur-swap-link/preview";
import SlideMarqueeLinkPreview from "@/registry/hover/slide-marquee-link/preview";
import GlideHighlightPreview from "@/registry/hover/glide-highlight/preview";
import PeekLinkPreview from "@/registry/hover/peek-link/preview";
import RelayArrowButtonPreview from "@/registry/hover/relay-arrow-button/preview";
import LensCardPreview from "@/registry/hover/lens-card/preview";
import RowFloodPreview from "@/registry/hover/row-flood/preview";
import SiblingRecedePreview from "@/registry/hover/sibling-recede/preview";
import DockSwellPreview from "@/registry/hover/dock-swell/preview";
import FanStackPreview from "@/registry/hover/fan-stack/preview";
import ScrubImagePreview from "@/registry/hover/scrub-image/preview";
import RegisterPrintPreview from "@/registry/hover/register-print/preview";
import TearTicketPreview from "@/registry/hover/tear-ticket/preview";
import PluckedListPreview from "@/registry/hover/plucked-list/preview";
import DoorButtonPreview from "@/registry/hover/door-button/preview";
import SundialCardPreview from "@/registry/hover/sundial-card/preview";
import CutWordPreview from "@/registry/hover/cut-word/preview";
import TumblerPricePreview from "@/registry/hover/tumbler-price/preview";
import GaugeStatPreview from "@/registry/hover/gauge-stat/preview";
import AvatarPartPreview from "@/registry/hover/avatar-part/preview";
import FileDrawerPreview from "@/registry/hover/file-drawer/preview";
import EchoTextPreview from "@/registry/hover/echo-text/preview";
import PeelButtonPreview from "@/registry/hover/peel-button/preview";
import HingeCardPreview from "@/registry/hover/hinge-card/preview";
import LouvreImagePreview from "@/registry/hover/louvre-image/preview";
import SagTextPreview from "@/registry/hover/sag-text/preview";
import TradePlacesButtonPreview from "@/registry/hover/trade-places-button/preview";
import ExplodedCardPreview from "@/registry/hover/exploded-card/preview";
import CropImagePreview from "@/registry/hover/crop-image/preview";
import BracketLinkPreview from "@/registry/hover/bracket-link/preview";

/**
 * slug -> preview component. Add one line per effect.
 * Imported statically so previews are in the initial bundle; the gallery is the product,
 * so it must not wait on a lazy chunk before the first effect is hoverable.
 */
export const previews: Record<string, ComponentType> = {
  "liquid-fill-button": LiquidFillButtonPreview,
  "magnetic-button": MagneticButtonPreview,
  "border-trace-button": BorderTraceButtonPreview,
  "scramble-button": ScrambleButtonPreview,
  "spotlight-card": SpotlightCardPreview,
  "tilt-card": TiltCardPreview,
  "reveal-card": RevealCardPreview,
  "chase-border-card": ChaseBorderCardPreview,
  "stagger-text": StaggerTextPreview,
  "draw-underline": DrawUnderlinePreview,
  "blur-swap-link": BlurSwapLinkPreview,
  "slide-marquee-link": SlideMarqueeLinkPreview,
  "glide-highlight": GlideHighlightPreview,
  "peek-link": PeekLinkPreview,
  "relay-arrow-button": RelayArrowButtonPreview,
  "lens-card": LensCardPreview,
  "row-flood": RowFloodPreview,
  "sibling-recede": SiblingRecedePreview,
  "dock-swell": DockSwellPreview,
  "fan-stack": FanStackPreview,
  "scrub-image": ScrubImagePreview,
  "register-print": RegisterPrintPreview,
  "tear-ticket": TearTicketPreview,
  "plucked-list": PluckedListPreview,
  "door-button": DoorButtonPreview,
  "sundial-card": SundialCardPreview,
  "cut-word": CutWordPreview,
  "tumbler-price": TumblerPricePreview,
  "gauge-stat": GaugeStatPreview,
  "avatar-part": AvatarPartPreview,
  "file-drawer": FileDrawerPreview,
  "echo-text": EchoTextPreview,
  "peel-button": PeelButtonPreview,
  "hinge-card": HingeCardPreview,
  "louvre-image": LouvreImagePreview,
  "sag-text": SagTextPreview,
  "trade-places-button": TradePlacesButtonPreview,
  "exploded-card": ExplodedCardPreview,
  "crop-image": CropImagePreview,
  "bracket-link": BracketLinkPreview,
};
