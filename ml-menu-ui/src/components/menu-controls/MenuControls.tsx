import { memo } from "react";
interface MenuControlsProps {
  readonly onTopButtonClick: () => void;
  readonly onBottomButtonClick: () => void;
}
export const MenuControls = memo(
  ({ onTopButtonClick, onBottomButtonClick }: MenuControlsProps) => {
    return (
      <>
        <div
          data-ignore-hover="true"
          data-ignore-active="true"
          className="MenuBanner"
          onClick={() => console.log("click menu")}
        ></div>
        <button
          className="TestButton TestButton_panel"
          onClick={onTopButtonClick}
        >
          Open Face Recognition
        </button>
        <button
          className="TestButton TestButton_panel_landmark"
          onClick={onBottomButtonClick}
        >
          Open Face Landmarks Recognition
        </button>
      </>
    );
  }
);
