import type { TimelineGroup, TimelineItem, TimelineNode, ReactTimelineData } from "./Types";


export function convertToReactCalendarTimeline(root: TimelineNode): ReactTimelineData {

    const groups: TimelineGroup[] = [];
    const items: TimelineItem[] = [];

    let nextGroupId = 1;
    let nextItemId = 1;

    function visit(node: TimelineNode): void {

        if (node.startDate != null) {

            const groupId = nextGroupId++;

            groups.push({
                id: groupId,
                title: node.name
            });

            items.push({
                id: nextItemId++,
                group: groupId,
                title: node.name,
                start_time: node.startDate,
                end_time: node.endDate ?? Date.now()
                //end_time: node.endDate ?? (node.startDate + 60_000)
            });
        }

        for (const children of Object.values(node.childrens)) {
            for (const child of children) {
                visit(child);
            }
        }
    }

    visit(root);

    return {
        groups,
        items
    };
}