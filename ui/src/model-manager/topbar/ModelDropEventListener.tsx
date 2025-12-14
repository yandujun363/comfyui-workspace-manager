import { useEffect, DragEvent } from "react";
import { app } from "../../utils/comfyapp";


function getCanvasPositionFromClient(clientX: number, clientY: number) {
  const canvasEl = app.canvasEl;
  const lgCanvas = app.canvas;

  const rect = canvasEl.getBoundingClientRect();
  const canvasLeft = rect.left;
  const canvasTop = rect.top;

  const { scale, offset } = lgCanvas.ds || { scale: 1, offset: [0, 0] };

  const canvasX = (clientX - canvasLeft) / scale - offset[0];
  const canvasY = (clientY - canvasTop) / scale - offset[1];

  return [canvasX, canvasY];
}

export default function ModelDropEventListener() {
  const handleModelDrop = async (
    e: DragEvent<HTMLCanvasElement> & { canvasX: number; canvasY: number },
  ) => {
    const eventName = e.dataTransfer.getData("eventName");
    if (eventName !== "WorkspaceManagerAddNode") {
      return;
    }
    const modelRelativePath = e.dataTransfer.getData("modelRelativePath");
    const nodeType = e.dataTransfer.getData("nodeType");
    // @ts-ignore
    const node = LiteGraph.createNode(nodeType);
    const [mouseCanvasX, mouseCanvasY] = getCanvasPositionFromClient(e.clientX, e.clientY);
    const nodeWidth = node.size[0] || LiteGraph.getDefaultNodeSize(node)[0] || 180;
    const nodeHeight = node.size[1] || LiteGraph.getDefaultNodeSize(node)[1] || 60;
    const nodeCenterX = mouseCanvasX - nodeWidth / 2;
    const nodeCenterY = mouseCanvasY - nodeHeight / 2;
    node.pos = [nodeCenterX, nodeCenterY]
    node.configure({ widgets_values: [modelRelativePath] });
    app.graph.add(node);
  };

  useEffect(() => {
    app.canvasEl.addEventListener("drop", handleModelDrop);
    return () => {
      app.canvasEl.removeEventListener("drop", handleModelDrop);
    };
  }, []);

  return null;
}
