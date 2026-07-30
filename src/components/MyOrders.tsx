import { useAccount, useReadContract, useReadContracts } from "wagmi";
import {
  escrowMarketplaceAbi,
  escrowMarketplaceAddress,
} from "../contracts/escrowmarketplace";
import {OrderCard} from "./OrderCard";

// আমাদের contract-এ buyer/seller অর্ডারের array-এর length পাওয়ার কোনো
// direct getter নেই, তাই orderCount() থেকে 1..N পর্যন্ত getOrder() একসাথে
// batch/multicall করে fetch করা হচ্ছে, তারপর client-side filter করা হচ্ছে।
export function MyOrders() {
  const { address } = useAccount();

  const { data: orderCount } = useReadContract({
    address: escrowMarketplaceAddress,
    abi: escrowMarketplaceAbi,
    functionName: "orderCount",
  });

  const total = orderCount ? Number(orderCount) : 0;

  const { data: ordersData, isLoading, refetch } = useReadContracts({
    contracts: Array.from({ length: total }, (_, i) => ({
      address: escrowMarketplaceAddress,
      abi: escrowMarketplaceAbi,
      functionName: "getOrder",
      args: [BigInt(i + 1)],
    })),
    query: { enabled: total > 0 },
  });

  if (!address) return <p>প্রথমে wallet connect করুন।</p>;
  if (isLoading) return <p>Loading orders...</p>;

  const myOrders = (ordersData ?? [])
    .filter((r) => r.status === "success")
    .map((r) => r.result as any)
    .filter(
      (o) =>
        o.buyer.toLowerCase() === address.toLowerCase() ||
        o.seller.toLowerCase() === address.toLowerCase()
    );

  if (myOrders.length === 0) return <p>আপনার কোনো order নেই।</p>;

  return (
    <div className="space-y-3">
      <h3 className="font-semibold">আমার Orders</h3>
      {myOrders.map((o) => (
        <OrderCard key={o.id.toString()} order={o} onChanged={refetch} />
      ))}
    </div>
  );
}
