import { contract } from "../../lib/contract";

export const dynamic = "force-dynamic";

/** GET /openapi.json: every route with its inputs, made at the request. Open. */
export const { GET } = contract.openApi;
