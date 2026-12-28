import { list } from "../../../../server/book";
export const GET = (r: Request) => list(r, true);
