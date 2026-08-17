import dayjs from "dayjs";
import type { Group, TimelineItem } from "./Types";

export const groups: Group[] = [
    { id: 1, title: "Backend" },
    { id: 2, title: "Frontend" },
    { id: 3, title: "QA" },
];

export const items: TimelineItem[] = [
    {
        id: 1,
        group: 1,
        title: "Database",
        start_time: dayjs().subtract(2, "day").valueOf(),
        end_time: dayjs().add(3, "day").valueOf(),
    },
    {
        id: 2,
        group: 2,
        title: "React UI",
        start_time: dayjs().subtract(1, "day").valueOf(),
        end_time: dayjs().add(5, "day").valueOf(),
    },
    {
        id: 3,
        group: 3,
        title: "Testing",
        start_time: dayjs().add(2, "day").valueOf(),
        end_time: dayjs().add(7, "day").valueOf(),
    },
];