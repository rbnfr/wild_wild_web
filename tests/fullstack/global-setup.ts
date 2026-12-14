import { execFileSync } from "node:child_process";

// Each run signs up several accounts from the same address, which the API
// rate-limits per hour. Start every run with the local counters cleared.
export default async function globalSetup() {
  if (process.env.FULLSTACK_URL) return; // not the local Docker stack
  // A fresh database gets its tables on the first API request.
  const health = await fetch("http://localhost:8081/api/health");
  if (!health.ok) throw new Error(`API not ready: ${health.status}`);
  execFileSync(
    "docker",
    [
      "compose",
      "-f",
      "docker/compose.yml",
      "exec",
      "-T",
      "db",
      "mariadb",
      "-uroot",
      "-proot",
      "pets",
      "-e",
      "DELETE FROM rate_limits",
    ],
    { stdio: "inherit" },
  );
}
