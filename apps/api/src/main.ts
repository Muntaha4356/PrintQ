import { RequestMethod } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

const DEV_JWT_SECRET = "printq-local-secret-change-me";
const DEV_AGENT_TOKEN = "dev-agent-token";

/**
 * Refuse to boot in production with the hard-coded development fallback
 * secrets. TokenService/AgentGateway/AgentFilesController still fall back to
 * these values when the env vars are unset so that local `npm run dev` keeps
 * working with zero config, but shipping those defaults to a real deployment
 * would mean every login token and every agent/document download could be
 * forged by anyone who read this source file.
 */
function assertProductionSecrets(): void {
  if (process.env.NODE_ENV !== "production") return;
  const problems: string[] = [];
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === DEV_JWT_SECRET) {
    problems.push("JWT_SECRET must be set to a long random string in production");
  }
  if (!process.env.AGENT_TOKEN || process.env.AGENT_TOKEN === DEV_AGENT_TOKEN) {
    problems.push("AGENT_TOKEN must be set to a long random string in production");
  }
  if (problems.length > 0) {
    for (const problem of problems) console.error(`[FATAL] ${problem}`);
    process.exit(1);
  }
}

async function bootstrap() {
  assertProductionSecrets();
  const app = await NestFactory.create(AppModule);
  const allowedOrigins = new Set([
    "https://zingy-marigold-fc3a0d.netlify.app",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ]);
  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean) => void,
    ) => {
      if (!origin || allowedOrigins.has(origin) || process.env.CORS_ORIGIN?.split(",").includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Origin is not allowed by CORS"));
      }
    },
    credentials: true,
  });
  app.setGlobalPrefix("api", {
    exclude: [{ path: "health", method: RequestMethod.GET }],
  });
  app.enableShutdownHooks();

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
  console.log(`PrintQ API listening on port ${port}`);
}

void bootstrap();
