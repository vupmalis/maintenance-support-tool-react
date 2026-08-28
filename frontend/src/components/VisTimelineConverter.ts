import type { TimelineNode, VisTimeLineDataSet } from "./Types";
import { DataSet } from "vis-data";
import type { DataGroup, DataItem } from "vis-timeline";

export function convertToVisTimeline(root: TimelineNode): VisTimeLineDataSet {

    const groups = new DataSet<DataGroup>();
    const items = new DataSet<DataItem>();

    let groupId = 1;
    let itemId = 1;

    function visit(node: TimelineNode) {

        let currentGroup: number | undefined;

        if (node.type === "devices") {

            currentGroup = groupId++;

            groups.add({
                id: currentGroup,
                content: node.name
            });
        }

        if (currentGroup && node.childrens.events) {

            for (const event of node.childrens.events) {

                if (!event.startDate)
                    continue;

                items.add({
                    id: itemId++,
                    group: currentGroup,
                    content: event.name,
                    start: new Date(event.startDate),
                    end: event.endDate ? new Date(event.endDate) : 100,
                    //type: "point"
                    type: "box"
                });
            }
        }

        Object.values(node.childrens)
            .flat()
            .filter(c => c.type !== "events")
            .forEach(visit);
    }

    visit(root);

    return { groups, items };
}