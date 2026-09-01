import type { DataGroup, DataItem } from "vis-timeline";
import { DataSet } from "vis-data";

export interface VisTimeLineDataSet {
    groups: DataGroup[];
    items: DataItem[];
}

export interface TrinoLocation {
    id: number;
    name: string;
    created: string;
}

export interface TrinoDevice {
    id: number;
    name: string;
    created: string;
    locationId: number | null;
}

export interface TrinoEvent {
    id: number;
    name: string;
    created: string;
    deviceId: number;
    payLoad: string | null;
}