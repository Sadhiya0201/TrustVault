
import { recordAudit } from "./services/auditService.js";

try {
  const result = await recordAudit({
    actorId: 2,
    action: "login",
    details: {
      test: true,
      source: "canonical-audit-test",
    },
  });

  console.log("New audit record inserted successfully!");
  console.log("Entry hash:", result.entryHash);
} catch (error) {
  console.error("Audit test failed:", error.message);
  process.exitCode = 1;
}
