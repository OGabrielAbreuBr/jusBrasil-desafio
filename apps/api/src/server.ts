import { createServer } from "node:http";
import { createApp } from "./app.js";

const port = Number(process.env.PORT ?? 4000);
const server = createServer(createApp());

server.listen(port, "0.0.0.0", () => {
  console.log(`GraphQL API disponível em http://localhost:${port}/graphql`);
});

function shutdown(signal: string) {
  console.log(`${signal} recebido; encerrando servidor.`);
  server.close((error) => {
    if (error) {
      console.error(error);
      process.exitCode = 1;
    }
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

