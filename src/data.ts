import type { Task, Link } from "./types";


export const tasks: Task[] = [


    {
        id: 2,
        //parent: 1,
        text: "Backend",
        start: new Date(2026, 6, 28),
        end: new Date(2026, 7, 8),
        progress: 70,
        type: "project"
    },

    {
        id: 3,
        parent: 2,
        text: "REST API",
        start: new Date(2026, 6, 28),
        end: new Date(2026, 7, 2),
        progress: 100
    },

    {
        id: 4,
        parent: 2,
        text: "Database",
        start: new Date(2026, 7, 3),
        end: new Date(2026, 7, 8),
        progress: 50
    },
    {
        id: 1,
        text: "Web Application2",
        start: new Date(2026, 6, 28),
        end: new Date(2026, 7, 20),
        progress: 40,
        type: "project"
    }
];


export const links: Link[] = [

    {
        id: 1,
        source: 3,
        target: 4,
        type: "finish_to_start"
    },

    {
        id: 2,
        source: 4,
        target: 6,
        type: "finish_to_start"
    }

];