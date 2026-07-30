 import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther } from "viem";
import {
  escrowMarketplaceAbi,
  escrowMarketplaceAddress,
} from "../contracts/escrowmarketplace";

export function ProductList() {
  const { address } = useAccount();

  const {
    data: products,
    isLoading,
    refetch,
  } = useReadContract({
    address: escrowMarketplaceAddress,
    abi: escrowMarketplaceAbi,
    functionName: "getAllProducts",
  });

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  if (isSuccess) refetch();

  if (isLoading) return <p>Loading products...</p>;
  if (!products || products.length === 0) return <p>এখনো কোনো product list করা হয়নি।</p>;

  const handleBuy = (productId: bigint, priceWei: bigint) => {
    writeContract({
      address: escrowMarketplaceAddress,
      abi: escrowMarketplaceAbi,
      functionName: "buyProduct",
      args: [productId],
      value: priceWei, // contract exactly এই amount চায়
    });
  };

  return (
    <div className="space-y-3">
      <h3 className="font-semibold">সব Product</h3>
      {products.map((p) => (
        <div
          key={p.id.toString()}
          className="border rounded-lg p-4 flex items-center justify-between"
        >
          <div>
            <p className="font-medium">{p.name}</p>
            <p className="text-sm text-gray-500">
              #{p.id.toString()} · {formatEther(p.priceWei)} ETH ·{" "}
              {p.active ? "Active" : "Delisted"} · Seller: {p.seller.slice(0, 6)}...
              {p.seller.slice(-4)}
            </p>
          </div>

          {p.active && p.seller.toLowerCase() !== address?.toLowerCase() && (
            <button
              onClick={() => handleBuy(p.id, p.priceWei)}
              disabled={isPending || isConfirming}
              className="bg-black text-white px-3 py-1.5 rounded text-sm disabled:opacity-50"
            >
              {isPending || isConfirming ? "Processing..." : "Buy"}
            </button>
          )}

          {p.seller.toLowerCase() === address?.toLowerCase() && (
            <span className="text-xs text-gray-400">আপনার product</span>
          )}
        </div>
      ))}
    </div>
  );
}

