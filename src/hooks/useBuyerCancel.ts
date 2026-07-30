import {useWriteContract, useWaitForTransactionReceipt} from 'wagmi';
import {escrowMarketplaceAddress, escrowMarketplaceAbi} from '../contracts/escrowmarketplace';

export const useBuyerCancel = () => {
    const {data: hash, isPending: isWritePending, error: writeError, writeContract} = useWriteContract();
    const buyerCancel = (orderId: bigint | number) => {
        writeContract({
            address: escrowMarketplaceAddress,
            abi: escrowMarketplaceAbi,
            functionName: 'buyerCancel',
            args: [BigInt(orderId)],
        });
    };
      const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
        hash,
      })
      return {
        buyerCancel,
        hash,
        isPending: isWritePending || isConfirming,
        isSuccess: isConfirmed,
        error: writeError,
      };
};