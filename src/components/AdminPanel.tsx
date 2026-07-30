import { useState } from "react";
import { formatEther } from "viem";
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import {
  escrowMarketplaceAbi,
  escrowMarketplaceAddress,
} from "../contracts/escrowmarketplace";

export function AdminPanel() {
  const { address } = useAccount();
  const [newFeeBps, setNewFeeBps] = useState("");

  const { data: owner } = useReadContract({
    address: escrowMarketplaceAddress,
    abi: escrowMarketplaceAbi,
    functionName: "owner",
  });

  const { data: feeBps, refetch: refetchFee } = useReadContract({
    address: escrowMarketplaceAddress,
    abi: escrowMarketplaceAbi,
    functionName: "feeBps",
  });

  const { data: accruedFees, refetch: refetchAccrued } = useReadContract({
    address: escrowMarketplaceAddress,
    abi: escrowMarketplaceAbi,
    functionName: "accruedFees",
  });

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  if (isSuccess) {
    refetchFee();
    refetchAccrued();
  }

  const isOwner =
    address && owner && address.toLowerCase() === owner.toLowerCase();

  if (!isOwner) return null; // owner ছাড়া কেউ এই panel দেখবে না

  const busy = isPending || isConfirming;

  const handleUpdateFee = () => {
    if (!newFeeBps) return;
    writeContract({
      address: escrowMarketplaceAddress,
      abi: escrowMarketplaceAbi,
      functionName: "updateFee",
      args: [BigInt(newFeeBps)],
    });
  };

  const handleWithdraw = () => {
    if (!address) return;
    writeContract({
      address: escrowMarketplaceAddress,
      abi: escrowMarketplaceAbi,
      functionName: "withdrawFees",
      args: [address],
    });
  };

  return (
    <div className="border-2 border-black rounded-lg p-4 space-y-3">
      <h3 className="font-semibold">🔑 Admin Panel (শুধু Owner)</h3>

      <p className="text-sm">
        বর্তমান Fee: {feeBps?.toString() ?? "-"} bps (
        {feeBps ? (Number(feeBps) / 100).toFixed(2) : "-"}%)
      </p>
      <p className="text-sm">
        জমা হওয়া Fees: {accruedFees ? formatEther(accruedFees) : "0"} ETH
      </p>

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="নতুন fee (bps, max 1000)"
          value={newFeeBps}
          onChange={(e) => setNewFeeBps(e.target.value)}
          className="border rounded px-3 py-1.5 text-sm flex-1"
        />
        <button
          onClick={handleUpdateFee}
          disabled={busy}
          className="bg-black text-white text-sm px-3 py-1.5 rounded disabled:opacity-50"
        >
          Update Fee
        </button>
      </div>

      <button
        onClick={handleWithdraw}
        disabled={busy || !accruedFees}
        className="bg-black text-white text-sm px-3 py-1.5 rounded disabled:opacity-50"
      >
        Withdraw Fees to My Wallet
      </button>
    </div>
  );
}
