import { moderate } from "../../../../../server/book";
export async function PATCH(
  r: Request,
  c: { params: Promise<{ id: string }> },
) {
  return moderate(r, (await c.params).id);
}
export const DELETE = PATCH;
