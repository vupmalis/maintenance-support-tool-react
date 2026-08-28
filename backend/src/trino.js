import { Trino, BasicAuth } from "@trinodb/trino-js-client";

const trino = Trino.create({
  server: "http://localhost:8080",
  catalog: "postgresql",
  schema: "public",
  auth: new BasicAuth("admin"),
});

export default trino;
