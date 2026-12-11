import { spawn } from "node:child_process";
import { loadEnvFile } from "node:process";
import { fileURLToPath } from "node:url";

loadEnvFile(fileURLToPath(new URL("../.env", import.meta.url)));

const token = process.env.GITHUB_PAT;
if (!token) {
  console.error("GITHUB_PAT is not defined in the workspace .env file.");
  process.exit(1);
}

const server = spawn(
  "docker",
  [
    "run",
    "-i",
    "--rm",
    "-e",
    "GITHUB_PERSONAL_ACCESS_TOKEN",
    "ghcr.io/github/github-mcp-server",
  ],
  {
    env: { ...process.env, GITHUB_PERSONAL_ACCESS_TOKEN: token },
    stdio: "inherit",
  },
);

const forwardSignal = (signal) => server.kill(signal);
process.on("SIGINT", forwardSignal);
process.on("SIGTERM", forwardSignal);

const removeSignalHandlers = () => {
  process.removeListener("SIGINT", forwardSignal);
  process.removeListener("SIGTERM", forwardSignal);
};

server.once("error", (error) => {
  removeSignalHandlers();
  console.error(`Failed to start the GitHub MCP server: ${error.message}`);
  process.exitCode = 1;
});

server.once("exit", (code) => {
  removeSignalHandlers();
  process.exitCode = code ?? 1;
});
