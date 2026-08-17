import { http, HttpResponse } from "msw";
import businessEntities from "./data/businessEntity.json";

export const handlers = [
    http.get("/api/businessentities", () => {

        console.log("MSW: /api/businessentities called");

        return HttpResponse.json(businessEntities);
    }),
]; 