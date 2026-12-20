import { isAdminRequest, unauthorized } from "@/lib/auth";
import { listPaidOrders } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  const orders = await listPaidOrders();
  return Response.json({ orders }, { headers: { "cache-control": "no-store" } });
}
