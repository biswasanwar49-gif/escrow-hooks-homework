import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
 // নতুন লাইন ✅
import { escrowMarketplaceAddress, escrowMarketplaceAbi } from '../contracts/escrowmarketplace';

export const useMarkShipped = () => {
  const { data: hash, isPending: isWritePending, error: writeError, writeContract } = useWriteContract();

  const markShipped = (orderId: bigint | number) => {
    writeContract({
      address: escrowMarketplaceAddress,
      abi: escrowMarketplaceAbi,
      functionName: 'markShipped',
      args: [BigInt(orderId)],
    });
  };

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  return {
    markShipped,
    hash,
    isPending: isWritePending || isConfirming,
    isSuccess: isConfirmed,
    error: writeError,
  };
};