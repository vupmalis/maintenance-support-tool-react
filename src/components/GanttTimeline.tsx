import { Gantt, Willow } from "@svar-ui/react-gantt";
import { type ITask, type ILink } from "@svar-ui/react-gantt";
import { useEffect, useState } from "react";
import type { TimelineNode } from "./Types";

interface GanttData {
  tasks: ITask[];
  links: ILink[];
}

function convertToGantt(root: TimelineNode): GanttData {
  const tasks: ITask[] = [];
  const links: ILink[] = [];

  function processNode(node: TimelineNode, parentId?: string) {
    const task: ITask = {
      id: `${parentId ? parentId + "-" : ""}${node.id}`,
      text: node.name,

      start: node.startDate ? new Date(node.startDate) : new Date(),
      duration:
        node.endDate && node.startDate
          ? (node.endDate - node.startDate) / (1000 * 60 * 60 * 24) // duration in days
          : 1, // default duration if endDate is not provided

      end: node.endDate
        ? new Date(node.endDate)
        : new Date(node.startDate ?? Date.now()),

      parent: parentId,
    };

    tasks.push(task);

    // create parent-child link
    if (parentId) {
      links.push({
        id: `${parentId}-${node.id}`,
        source: parentId,
        target: node.id,
        type: "e2s",
      });
    }

    // process children
    Object.values(node.childrens ?? {})
      .flat()
      .forEach((child) => processNode(child, node.id));
  }

  processNode(root);

  return {
    tasks,
    links,
  };
}

export default function GanttTimeline() {
  const [businessEntities, setBusinessEntities] = useState<GanttData>();

  useEffect(() => {
    fetch("/api/businessentities")
      .then((r) => r.json())
      .then((data) => {
        console.log("Fetched business entities:", data);
        setBusinessEntities(convertToGantt(data));
      });
  }, []);
  /*
  const tasks: ITask[] = [
    { id: 1, text: "Project planning", type: "summary", open: true },
    {
      id: 2,
      text: "Marketing analysis",
      start: new Date(2026, 3, 2),
      duration: 3.454,
      parent: 1,
    },
    {
      id: 3,
      text: "Discussions",
      start: new Date(2026, 3, 5),
      duration: 2,
      parent: 1,
    },
  ];

  const links: ILink[] = [{ id: 1, source: 2, target: 3, type: "e2s" }];
*/
  return (
    <Willow>
      <Gantt tasks={businessEntities?.tasks} links={businessEntities?.links} />
      {/* <p>{JSON.stringify(businessEntities, null, 2)}</p> */}
    </Willow>
  );
}
