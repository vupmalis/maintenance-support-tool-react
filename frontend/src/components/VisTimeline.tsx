import { useEffect, useRef, useState } from "react";
import { DataSet } from "vis-data";
import { Timeline, type DataItem } from "vis-timeline";
import "vis-timeline/styles/vis-timeline-graph2d.css";
import type { VisTimeLineDataSet } from "./Types";
//import { convertToVisTimeline } from "./VisTimelineConverter";

export default function VisTimeline() {
  const [businessEntities, setBusinessEntities] = useState<VisTimeLineDataSet>({
    groups: new DataSet(),
    items: new DataSet(),
  });

  const [selectedItem, setSelectedItem] = useState<DataItem | null>(null);

  useEffect(() => {
    fetch("/api/timeline")
      .then((r) => r.json())
      .then((data) => {
        console.log("Fetched timeline data:", JSON.stringify(data));
        //console.log( "Converted entities:",          JSON.stringify(convertToVisTimeline(data)),        );
        //setBusinessEntities(convertToVisTimeline(data));
        setBusinessEntities({
          groups: new DataSet(data.groups),
          items: new DataSet(data.items),
        });
      });
  }, []);

  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;
    /*
    const groups = new DataSet([
      { id: 1, content: "Kitchen Temp Sensor" },
      { id: 2, content: "Kitchen Motion Sensor" },
    ]);

    const items = new DataSet([
      {
        id: 1,
        group: 1,
        content: "23°C",
        start: new Date(),
        type: "point",
      },
      {
        id: 2,
        group: 2,
        content: "Motion",
        start: new Date(Date.now() + 600000),
        type: "point",
      },
    ]);*/

    const timeline = new Timeline(
      container.current,
      businessEntities.items,
      businessEntities.groups,
      {
        stack: false,
        zoomable: true,
        moveable: true,
      },
    );

    const options = {
      groupOrder: "content", // groupOrder can be a property name or a sorting function
    };

    timeline.setOptions(options);

    timeline.on("select", (properties) => {
      if (properties.items.length === 0) {
        setSelectedItem(null);
        return;
      }

      const itemId = properties.items[0];

      const selected = businessEntities.items.get({
        filter: (item) => item.id === itemId,
      });

      setSelectedItem(selected[0] ?? null);
    });

    return () => timeline.destroy();
  }, [businessEntities]);

  return (
    <div className="timeline-container">
      <div ref={container} className="timeline" />

      {selectedItem && (
        <div className="details">
          <h3>{selectedItem.content}</h3>

          <div>Start: {new Date(selectedItem.start).toLocaleString()}</div>

          {selectedItem.end && (
            <div>End: {new Date(selectedItem.end).toLocaleString()}</div>
          )}

          <div>ID: {selectedItem.id}</div>
        </div>
      )}
    </div>
  );
}
