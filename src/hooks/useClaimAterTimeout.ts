import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { escrowMarketplaceAddress, escrowMarketplaceAbi } from '../contracts/escrowmarketplace';

export const useClaimAfterTimeout = () => {
  const { data: hash, isPending: isWritePending, error: writeError, writeContract } = useWriteContract();

  const claimAfterTimeout = (orderId: bigint | number) => {
    writeContract({
      address: escrowMarketplaceAddress,
      abi: escrowMarketplaceAbi,
      functionName: 'claimAfterTimeout',
      args: [BigInt(orderId)],
    });
  };

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  return {
    claimAfterTimeout,
    hash,
    isPending: isWritePending || isConfirming,
    isSuccess: isConfirmed,
    error: writeError,
  };
};