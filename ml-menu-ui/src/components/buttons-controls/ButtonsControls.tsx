import { memo } from "react";

interface ButtonsControlsProps {
  onOpenMenu: () => void;
  onChangeColor: () => void;
  onCollectData: () => void;
  onPredict: () => void;
  itemNumber?: number;
}
export const ButtonsControls = memo((props: ButtonsControlsProps) => {
  return (
    <>
      <button className="TestButton" onClick={props.onOpenMenu}>
        <span className="TestButton_Text">Open Menu</span>
      </button>
      <button className="TestButton_2 TestButton" onClick={props.onChangeColor}>
        <span className="TestButton_Text">Change Color</span>
      </button>
      {/* <button
        className="TestButton_3 TestButton"
        onClick={() => console.log("CLICK 3")}
      >
        Change Position
      </button> */}

      <button className="TestButton_4 TestButton" onClick={props.onCollectData}>
        {`Collect data for Item ${props.itemNumber}`}
      </button>

      <button className="TestButton_3 TestButton" onClick={props.onPredict}>
        Predict
      </button>
    </>
  );
});
