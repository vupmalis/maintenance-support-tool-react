export interface TimelineNode {
    id: string;
    name: string;
    type: string;
    startDate: number | null;
    endDate: number | null;
    childrens: Record<string, TimelineNode[]>;
}