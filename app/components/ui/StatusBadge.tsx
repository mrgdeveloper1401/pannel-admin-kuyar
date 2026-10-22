// app/component/ui/StatusBadge.tsx
// مخصوص سفارش
import { OrderStatus, ORDER_STATUS_COLOR, ORDER_STATUS_LABEL } from "@/app/types/mock.type";
import { Badge } from "./Badge";


export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge className={ORDER_STATUS_COLOR[status]}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {ORDER_STATUS_LABEL[status]}
    </Badge>
  );
}