import { http, HttpResponse } from "msw";
import timeLineData from "./data/timeLine.json";

export const handlers = [
    http.get("/api/timeline", () => {

        console.log("MSW: /api/timeline called");

        return HttpResponse.json(timeLineData);
    }),
]; 