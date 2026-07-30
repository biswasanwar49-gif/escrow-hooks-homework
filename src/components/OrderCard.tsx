 import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther } from "viem";
import {
  escrowMarketplaceAbi,
  escrowMarketplaceAddress,
  orderStatusLabels,
} from "../contracts/escrowmarketplace";

type Order = {
  id: bigint;
  productId: bigint;
  buyer: `0x${string}`;
  seller: `0x${string}`;
  amount: bigint;
  status: number;
  createdAt: bigint;
  shippedAt: bigint;
};

export function OrderCard({ order, onChanged }: { order: Order; onChanged?: () => void }) {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  if (isSuccess) onChanged?.();

  const isBuyer = address?.toLowerCase() === order.buyer.toLowerCase();
  const isSeller = address?.toLowerCase() === order.seller.toLowerCase();
  const busy = isPending || isConfirming;

  const call = (functionName: string, args: readonly unknown[] = [order.id]) =>
    writeContract({
      address: escrowMarketplaceAddress,
      abi: escrowMarketplaceAbi,
      functionName: functionName as never,
      args: args as never,
    });

  return (
    <div className="border rounded-lg p-4 space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-medium">Order #{order.id.toString()}</span>
        <span className="px-2 py-0.5 rounded bg-gray-100">
          {orderStatusLabels[order.status]}
        </span>
      </div>
      <p className="text-sm text-gray-500">
        Product #{order.productId.toString()} · {formatEther(order.amount)} ETH
      </p>
      <p className="text-xs text-gray-400">
        Buyer: {order.buyer.slice(0, 6)}...{order.buyer.slice(-4)} · Seller:{" "}
        {order.seller.slice(0, 6)}...{order.seller.slice(-4)}
      </p>

      <div className="flex gap-2 flex-wrap pt-1">
        {isSeller && order.status === 0 && (
          <button
            disabled={busy}
            onClick={() => call("markShipped")}
            className="bg-black text-white text-xs px-3 py-1.5 rounded disabled:opacity-50"
          >
            Mark Shipped
          </button>
        )}

        {isBuyer && order.status === 1 && (
          <button
            disabled={busy}
            onClick={() => call("confirmReceived")}
            className="bg-black text-white text-xs px-3 py-1.5 rounded disabled:opacity-50"
          >
            Confirm Received
          </button>
        )}

        {isSeller && order.status === 1 && (
          <button
            disabled={busy}
            onClick={() => call("claimAfterTimeout")}
            className="bg-black text-white text-xs px-3 py-1.5 rounded disabled:opacity-50"
          >
            Claim After Timeout
          </button>
        )}

        {isBuyer && order.status === 0 && (
          <button
            disabled={busy}
            onClick={() => call("buyerCancel")}
            className="border text-xs px-3 py-1.5 rounded disabled:opacity-50"
          >
            Cancel Order
          </button>
        )}

        {(isBuyer || isSeller) && (order.status === 0 || order.status === 1) && (
          <button
            disabled={busy}
            onClick={() => call("openDispute")}
            className="border text-xs px-3 py-1.5 rounded disabled:opacity-50"
          >
            Open Dispute
          </button>
        )}
      </div>
    </div>
  );
}

