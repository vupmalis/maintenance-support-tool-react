export interface Task {
    id: number;
    parent?: number;
    text: string;

    start: Date;
    end: Date;

    progress: number;

    type?: "project" | "task";
}

export interface Link {
    id: number;
    source: number;
    target: number;
    type: string;
}