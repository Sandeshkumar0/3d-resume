export { submit as POST } from "../../../server/book";
import { list } from "../../../server/book";
export const GET = (r: Request) => list(r);
