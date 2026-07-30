import {useWriteContract, useWaitForTransactionReceipt} from 'wagmi';

import {escrowMarketplaceAddress, escrowMarketplaceAbi} from '../contracts/escrowmarketplace';

export const useConfirmReceived = () => {
  const {data: hash, isPending: isWritePending, error: writeError, writeContract} = useWriteContract();
  const confirmReceived = (orderId: bigint | number) => {
    writeContract({
      address: escrowMarketplaceAddress,
      abi: escrowMarketplaceAbi,
      functionName: 'confirmReceived',
      args: [BigInt(orderId)],
    });
  };

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  return {
    confirmReceived,
    hash,
    isPending: isWritePending || isConfirming,
    isSuccess: isConfirmed,
    error: writeError,
  };
};