import { DataSet } from "vis-data";
import type { DataGroup, DataItem } from "vis-timeline";
import trino from "./trino.ts";
import { TrinoDevice, TrinoEvent, TrinoLocation, VisTimeLineDataSet } from "./types.ts";
import { QueryResult } from "@trinodb/trino-js-client";

export async function retrieveVisTimelineData(): Promise<VisTimeLineDataSet> {
    const groups = new DataSet<DataGroup>();
    const items = new DataSet<DataItem>();

    await populateLocations(groups);
    await populateDevices(groups, items, "Devices");

    //console.log("Final groups:", groups.get());
    // console.log("Final items:", items.get());

    return {
        groups: groups.get(),
        items: items.get(),
    };
}

async function populateLocations(groups: DataSet<DataGroup, "id">, groupName: string = "Locations") {
    const iter = await trino.query(
        "SELECT l.id, l.name, l.created_at FROM postgresql.devices.locations AS l"
    );

    for await (const result of iter) {
        //const ;w1locations = (result.data ?? []) as unknown as TrinoLocation[];
        const locations: TrinoLocation[] = (result.data ?? []).map((row) => ({
            id: row[0] as number,
            name: row[1] as string,
            created: row[2] as string,
            parentId: row[3] as number | null,
        }));

        groups.add(toTimelineGroups(locations, groupName));
    }
}

async function populateDevices(groups: DataSet<DataGroup, "id">, items: DataSet<DataItem, "id">, groupName: string = "Devices", parentGroupName: string = "Locations") {
    const iter = await trino.query(
        "SELECT d.id, d.name, d.created_at, d.location_id FROM postgresql.devices.devices AS d"
    );

    for await (const result of iter) {
        const devices: TrinoDevice[] = (result.data ?? []).map((row) => ({
            id: row[0] as number,
            name: row[1] as string,
            created: row[2] as string,
            locationId: row[3] as number | null,
        }));

        const deviceGroups: DataGroup[] = toTimelineGroups(devices, groupName);
        for (const device of devices) {
            const parentGroup = groups.get(
                `${parentGroupName}-${device.locationId}`
            );

            if (parentGroup) {
                parentGroup.nestedGroups ??= [];
                parentGroup.nestedGroups.push(`${groupName}-${device.id}`);

                groups.update(parentGroup);
            }

            await populateEvents(items, device.id); // Example: populate events for device with ID 1
        }

        groups.add(deviceGroups);
    }
}

async function populateEvents(items: DataSet<DataItem, "id">, deviceId: number) {

    console.log(`Populating events for device ID: ${deviceId}`);
    const iter = await trino.query(
        `SELECT e.id , e.event_type as name, e.created_at, e.device_id, e.payload FROM postgresql.devices.device_events e WHERE device_id = ${sqlNumber(deviceId)}`
    );

    for await (const result of iter) {
        const events: TrinoEvent[] = (result.data ?? []).map((row) => ({
            id: row[0] as number,
            name: row[1] as string,
            created: row[2] as string,
            deviceId: row[3] as number,
            payLoad: row[4] as string | null,
        }));

        items.add(toTimelineItems(events, "Devices"));
    }
}

function toTimelineGroups(
    locations: TrinoLocation[] | TrinoDevice[],
    groupName: string = "Locations"
): DataGroup[] {
    return locations.map(location => ({
        id: `${groupName}-${location.id}`,
        content: location.name
    }));
}

function sqlNumber(value: number): string {
    if (!Number.isFinite(value)) {
        throw new Error("Invalid number");
    }

    return String(value);
}

export function toTimelineItems(events: TrinoEvent[], groupName: string = "Devices"): DataItem[] {
    return events.map(event => ({
        id: `Event-${event.id}`,
        content: event.name, // event.payLoad ?? "",
        start: toDate(event.created),
        group: `${groupName}-${event.deviceId}`,
        title: event.name
    }));
}

function toDate(timestamp: string): Date {
    return new Date(timestamp.replace(" ", "T"));
}