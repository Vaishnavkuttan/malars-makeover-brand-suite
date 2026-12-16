declare module "react-pageflip" {
  import * as React from "react";

  export type FlipCorner = "top" | "bottom";
  export type BookSize = "fixed" | "stretch";

  export interface FlipBookEvents {
    onFlip?: (event: { data: number }) => void;
    onChangeOrientation?: (event: { data: "portrait" | "landscape" }) => void;
    onChangeState?: (event: { data: string }) => void;
    onInit?: (event: { data: unknown }) => void;
    onUpdate?: (event: { data: unknown }) => void;
  }

  export interface FlipBookProps extends FlipBookEvents {
    width: number;
    height: number;
    size?: BookSize;
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    drawShadow?: boolean;
    flippingTime?: number;
    usePortrait?: boolean;
    startZIndex?: number;
    autoSize?: boolean;
    maxShadowOpacity?: number;
    showCover?: boolean;
    mobileScrollSupport?: boolean;
    swipeDistance?: number;
    clickEventForward?: boolean;
    useMouseEvents?: boolean;
    showPageCorners?: boolean;
    disableFlipByClick?: boolean;
    startPage?: number;
    className?: string;
    style?: React.CSSProperties;
    children: React.ReactNode;
  }

  export interface PageFlipInstance {
    flipNext: (corner?: FlipCorner) => void;
    flipPrev: (corner?: FlipCorner) => void;
    flip: (pageNum: number, corner?: FlipCorner) => void;
    turnToPage: (pageNum: number) => void;
    getPageCount: () => number;
    getCurrentPageIndex: () => number;
  }

  export interface HTMLFlipBookRef {
    pageFlip: () => PageFlipInstance | undefined;
  }

  const HTMLFlipBook: React.ForwardRefExoticComponent<
    FlipBookProps & React.RefAttributes<HTMLFlipBookRef>
  >;

  export default HTMLFlipBook;
}
