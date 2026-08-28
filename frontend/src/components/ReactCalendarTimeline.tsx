import Timeline from "react-calendar-timeline";
import "react-calendar-timeline/style.css";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { convertToReactCalendarTimeline } from "./ReactCalendarTimelineConverter";
import type { ReactTimelineData } from "./Types";

export default function ReactCalendarTimeline() {
  const [businessEntities, setBusinessEntities] = useState<ReactTimelineData>();

  useEffect(() => {
    fetch("/api/businessentities")
      .then((r) => r.json())
      .then((data) => {
        console.log("Fetched business entities:", data);
        console.log(
          "Converted entities:",
          convertToReactCalendarTimeline(data),
        );
        setBusinessEntities(convertToReactCalendarTimeline(data));
      });
  }, []);

  if (!businessEntities) {
    return <div style={{ height: "600px" }} />;
  }

  return (
    <div style={{ height: "1900px" }}>
      <Timeline
        groups={businessEntities.groups}
        items={businessEntities.items}
        defaultTimeStart={dayjs().subtract(7, "day").valueOf()}
        defaultTimeEnd={dayjs().add(14, "day").valueOf() + 100}
      />
    </div>
  );
}
