import { readFile } from "node:fs/promises";
import path from "node:path";

import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { parse } from "yaml";

// OpenAPI dosyasının yolu. Docker'da compose, repo kökündeki docs/ klasörünü /openapi altına bağlar.
// Yerelde çalışırken varsayılan olarak repo kökündeki docs/openapi.yaml kullanılır.
const SPEC_PATH =
  process.env.OPENAPI_SPEC_PATH ??
  path.resolve(process.cwd(), "../docs/openapi.yaml");

// Spec her istekte yeniden okunur; YAML değişiklikleri gateway yeniden başlatılmadan görünür.
const loadSpec = async (): Promise<unknown> =>
  parse(await readFile(SPEC_PATH, "utf8"));

const docsRouter = Router();

// Ham OpenAPI dokümanı (JSON).
docsRouter.get("/openapi.json", async (_req, res) => {
  try {
    res.json(await loadSpec());
  } catch (error) {
    console.error(`[Gateway] OpenAPI spec could not be loaded from ${SPEC_PATH}:`, error);

    res.status(500).json({
      success: false,
      error: {
        code: "OPENAPI_SPEC_UNAVAILABLE",
        message: "OpenAPI specification could not be loaded",
      },
    });
  }
});

// Swagger UI. Spec'i yukarıdaki endpoint'ten okur.
docsRouter.use(
  "/",
  swaggerUi.serve,
  swaggerUi.setup(undefined, {
    customSiteTitle: "PolicyFlow API Docs",
    swaggerOptions: {
      url: "/docs/openapi.json",
      displayRequestDuration: true,
      tryItOutEnabled: true,
    },
  }),
);

export { SPEC_PATH };
export default docsRouter;
