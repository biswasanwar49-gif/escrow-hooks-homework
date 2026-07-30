import { useState } from "react";
import { parseEther } from "viem";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import {
  escrowMarketplaceAbi,
  escrowMarketplaceAddress,
} from "../contracts/escrowmarketplace";

export function ListProductForm({ onListed }: { onListed?: () => void }) {
  const [name, setName] = useState("");
  const [priceEth, setPriceEth] = useState("");

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !priceEth) return;

    writeContract({
      address: escrowMarketplaceAddress,
      abi: escrowMarketplaceAbi,
      functionName: "listProduct",
      args: [name, parseEther(priceEth)],
    });
  };

  if (isSuccess) {
    onListed?.();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 border rounded-lg p-4">
      <h3 className="font-semibold">নতুন Product List করুন</h3>

      <input
        type="text"
        placeholder="Product Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full border rounded px-3 py-2"
      />

      <input
        type="text"
        placeholder="Price (ETH), যেমন 0.05"
        value={priceEth}
        onChange={(e) => setPriceEth(e.target.value)}
        className="w-full border rounded px-3 py-2"
      />

      <button
        type="submit"
        disabled={isPending || isConfirming}
        className="bg-black text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {isPending
          ? "Wallet এ confirm করুন..."
          : isConfirming
          ? "Processing..."
          : "List Product"}
      </button>

      {error && (
        <p className="text-red-600 text-sm">{error.message}</p>
      )}
      {isSuccess && (
        <p className="text-green-600 text-sm">Product সফলভাবে listed হয়েছে ✅</p>
      )}
    </form>
  );
}
