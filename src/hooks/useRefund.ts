import {useWriteContract, useWaitForTransactionReceipt} from 'wagmi';
import {escrowMarketplaceAddress, escrowMarketplaceAbi} from '../contracts/escrowmarketplace';

export const useRefund = () => {
    const {data: hash, isPending: isWritePending, error: writeError, writeContract} = useWriteContract();
    const refund = (orderId: bigint | number) => {
        writeContract({
            address: escrowMarketplaceAddress,
            abi: escrowMarketplaceAbi,
            functionName: 'refund',
            args: [BigInt(orderId)],
        });
    };
      const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
        hash,
      })
      return {
        refund,
        hash,
        isPending: isWritePending || isConfirming,
        isSuccess: isConfirmed,
        error: writeError,
      };
};