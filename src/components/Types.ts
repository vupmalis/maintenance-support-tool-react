import type { DataGroup, DataItem } from "vis-timeline";
import { DataSet } from "vis-data";

export interface TimelineNode {
    id: string;
    name: string;
    type: string;
    startDate: number | null;
    endDate: number | null;
    childrens: Record<string, TimelineNode[]>;
}

export interface Group {
    id: number;
    title: string;
}

/* export interface TimelineItem {
    id: number;
    group: number;
    title: string;
    start_time: number;
    end_time: number;
    canMove?: boolean;
    canResize?: boolean;
    canChangeGroup?: boolean;
} */

export interface TimelineGroup {
    id: number;
    title: string;
}

export interface TimelineItem {
    id: number;
    group: number;
    title: string;
    start_time: number;
    end_time: number;
}

export interface ReactTimelineData {
    groups: TimelineGroup[];
    items: TimelineItem[];
}

export interface VisTimeLineDataSet {
    groups: DataSet<DataGroup>;
    items: DataSet<DataItem>;
}
