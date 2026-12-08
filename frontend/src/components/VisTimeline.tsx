import { useEffect, useRef, useState } from "react";
import { DataSet } from "vis-data";
import { Timeline, type DataGroup, type DataItem } from "vis-timeline";
import "vis-timeline/styles/vis-timeline-graph2d.css";
import type { VisTimeLineDataSet } from "./Types";
//import { convertToVisTimeline } from "./VisTimelineConverter";

export default function VisTimeline() {
  const [businessEntities, setBusinessEntities] = useState<VisTimeLineDataSet>({
    groups: new DataSet(),
    items: new DataSet(),
  });

  const [selectedItem, setSelectedItem] = useState<DataItem | null>(null);

  function populateTimelineData() {
    setBusinessEntities({
      groups: new DataSet<DataGroup>([
        {
          id: 1,
          treeLevel: 1,
          title: "Group 1",
          nestedGroups: [2, 4],
          subgroupStack: { A1: false, B1: true },
          content: "Group 1 content",
        },
        {
          id: 2,
          treeLevel: 2,
          title: "Group 2",
          nestedGroups: [3],
          subgroupStack: { A2: false, B2: true },
          content: "Group 2 content",
          style: "color: red; background-color: pink;",
        },
        {
          id: 3,
          treeLevel: 3,
          title: "Group 3",
          content: "Group 3 content",
          subgroupStack: { A3: false, B3: true },
        },
        {
          id: 4,
          treeLevel: 2,
          title: "Group 4",
          content: "Group 4 content",
          subgroupStack: { A4: true },
        },
        {
          id: 0,
          treeLevel: 1,
          title: "Group 0",
          content: "Group 0 content",
          subgroupStack: { A0: false, B0: true },
        },
      ] as unknown as DataGroup[]),
      items: new DataSet<DataItem>([
        {
          id: 1,
          group: 1,
          title: "Item 1",
          content: "This is the content for Item 1",
          start: "2024-06-01T00:00:00.000Z",
          end: "2024-06-01T12:00:00.000Z",
          subgroup: "A1",
        },
        {
          id: 2,
          group: 1,
          title: "Item 2",
          content: "This is the content for Item 2",
          start: "2024-06-01T12:00:00.000Z",
          end: "2024-06-02T00:00:00.000Z",
          subgroup: "A1",
        },
        {
          id: 11,
          group: 1,
          title: "Item 11",
          content: "This is the content for Item 11",
          start: "2024-06-01T00:00:00.000Z",
          end: "2024-06-02T12:00:00.000Z",
          subgroup: "A1",
          type: "background",
        },
        {
          id: 21,
          group: 1,
          title: "Item 21",
          content: "This is the content for Item 21",
          start: "2024-06-02T12:00:00.000Z",
          end: "2024-06-04T00:00:00.000Z",
          subgroup: "A1",
          type: "background",
        },
        {
          id: 3,
          group: 2,
          title: "Item 3.1",
          subgroup: "A2",
          content: "This is the content for Item 3.1",
          start: "2024-06-01T06:00:00.000Z",
          end: "2024-06-01T18:00:00.000Z",
        },
        {
          id: 33,
          group: 2,
          subgroup: "A2",
          title: "Item 3.2",
          content: "This is the content for Item 3.2",
          start: "2024-06-01T18:00:00.000Z",
          end: "2024-06-02T01:00:00.000Z",
        },
        {
          id: 34,
          group: 2,
          title: "Item 3.4",
          subgroup: "B2",
          content: "This is the content for Item 3.4",
          start: "2024-06-01T06:00:00.000Z",
          end: "2024-06-02T18:00:00.000Z",
        },
        {
          id: 35,
          group: 2,
          subgroup: "B2",
          title: "Item 3.5",
          content: "This is the content for Item 3.5",
          start: "2024-06-01T18:00:00.000Z",
          end: "2024-06-02T01:00:00.000Z",
        },
        {
          id: "4",
          group: 3,
          title: "Item 4",
          subgroup: "A3",
          content: "This is the content for Item 1",
          start: "2024-06-01T18:00:00.000Z",
          end: "2024-06-02T06:00:00.000Z",
        },
        {
          id: "4.1",
          group: 3,
          title: "Item 4.1",
          subgroup: "A3",
          content: "This is the content for Item 4.1",
          start: "2024-06-02T06:00:00.000Z",
          end: "2024-06-03T06:00:00.000Z",
        },
        {
          id: 5,
          group: 4,
          title: "Item 5",
          subgroup: "A4",
          content: "This is the content for Item 5",
          start: "2024-06-01T18:00:00.000Z",
          end: "2024-06-05T06:00:00.000Z",
        },
        {
          id: 6,
          group: 4,
          title: "Item 6",
          subgroup: "A4",
          content: "This is the content for Item 6",
          start: "2024-06-03T18:00:00.000Z",
          end: "2024-06-07T06:00:00.000Z",
        },
      ] as DataItem[]),
    });
  }

  useEffect(() => {
    /*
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

    */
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
        stack: true,
        zoomable: true,
        moveable: true,
        stackSubgroups: true,
      },
    );

    //const options = {
    //   groupOrder: "content", // groupOrder can be a property name or a sorting function
    //};

    //timeline.setOptions(options);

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

  const handleClick = () => {
    alert("Calling Java from React!");
    alert("window.javaBridge: " + window.javaBridge);
    alert(typeof window.javaBridge.sayHello);
    try {
      window.javaBridge.sayHello("Hello from React!");
      alert("Java call completed");
    } catch (e) {
      alert("ERROR: " + e);
    }
    alert("after");
  };

  return (
    <div className="timeline-container">
      <button onClick={handleClick}>Call Java</button>
      <button onClick={populateTimelineData}>Reset Timeline</button>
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
