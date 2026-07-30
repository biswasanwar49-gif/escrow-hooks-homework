import { parseAbi } from "viem";

// ⚠️ IMPORTANT: এই ABI আপনার দেওয়া .sol source থেকে হাতে বানানো হয়েছে।
// Hardhat দিয়ে compile করার পর artifacts/contracts/EscrowMarketplace.sol/EscrowMarketplace.json
// থেকে official ABI কপি করে এখানে বসিয়ে double-check করে নেবেন — বিশেষ করে যদি
// কম্পাইলের পর কোনো ফাংশন signature বদলায়।

export const escrowMarketplaceAbi = parseAbi([
  // ---- Structs ----
  "struct Product { uint256 id; address seller; string name; uint256 priceWei; bool active; }",
  "struct Order { uint256 id; uint256 productId; address buyer; address seller; uint256 amount; uint8 status; uint256 createdAt; uint256 shippedAt; }",

  // ---- Custom errors (from OpenZeppelin Ownable / ReentrancyGuard) ----
  "error OwnableInvalidOwner(address owner)",
  "error OwnableUnauthorizedAccount(address account)",
  "error ReentrancyGuardReentrantCall()",

  // ---- Public state variables ----
  "function productCount() view returns (uint256)",
  "function orderCount() view returns (uint256)",
  "function products(uint256) view returns (uint256 id, address seller, string name, uint256 priceWei, bool active)",
  "function orders(uint256) view returns (uint256 id, uint256 productId, address buyer, address seller, uint256 amount, uint8 status, uint256 createdAt, uint256 shippedAt)",
  "function buyerOrders(address, uint256) view returns (uint256)",
  "function sellerOrders(address, uint256) view returns (uint256)",
  "function latestOrderIdOfProduct(uint256) view returns (uint256)",
  "function feeBps() view returns (uint256)",
  "function MAX_FEE_BPS() view returns (uint256)",
  "function accruedFees() view returns (uint256)",
  "function SHIPPING_TIMEOUT() view returns (uint256)",
  "function owner() view returns (address)",

  // ---- Product write functions ----
  "function listProduct(string name, uint256 priceWei) returns (uint256 productId)",
  "function delistProduct(uint256 productId)",

  // ---- Order lifecycle write functions ----
  "function buyProduct(uint256 productId) payable returns (uint256 orderId)",
  "function markShipped(uint256 orderId)",
  "function confirmReceived(uint256 orderId)",
  "function claimAfterTimeout(uint256 orderId)",
  "function refund(uint256 orderId)",
  "function buyerCancel(uint256 orderId)",

  // ---- Dispute & admin ----
  "function openDispute(uint256 orderId)",
  "function resolveDispute(uint256 orderId, bool releaseToSeller)",
  "function updateFee(uint256 newFeeBps)",
  "function withdrawFees(address to)",
  "function transferOwnership(address newOwner)",
  "function renounceOwnership()",

  // ---- Getters ----
  "function getLatestOrderIdByProduct(uint256 productId) view returns (uint256 orderId, uint8 status, bool hasOrder)",
  "function getAllProducts() view returns (Product[])",
  "function getProduct(uint256 productId) view returns (Product)",
  "function getOrder(uint256 orderId) view returns (Order)",

  // ---- Events ----
  "event ProductListed(uint256 indexed productId, address indexed seller, uint256 priceWei, string name)",
  "event ProductDelisted(uint256 indexed productId, address indexed seller)",
  "event ProductPurchased(uint256 indexed orderId, uint256 indexed productId, address indexed buyer, address seller, uint256 amount)",
  "event OrderShipped(uint256 indexed orderId, uint256 indexed productId, address indexed seller)",
  "event OrderCompleted(uint256 orderId, uint256 indexed productId, address indexed seller, uint256 sellerPayout, uint256 fee)",
  "event OrderRefunded(uint256 indexed orderId, uint256 indexed productId, address indexed buyer, uint256 amount)",
  "event OrderCancelled(uint256 indexed orderId, uint256 indexed productId, address indexed buyer, uint256 amount)",
  "event OrderDisputed(uint256 indexed orderId, address indexed by)",
  "event OrderResolved(uint256 indexed orderId, address indexed resolver, bool releasedToSeller, uint256 amount)",
  "event FeeUpdated(uint256 oldFeeBps, uint256 newFeeBps)",
  "event FeesWithdrawn(address indexed to, uint256 amount)",
  "event OwnershipTransferred(address indexed previousOwner, address indexed newOwner)",
] as const);

// 👇 Hardhat node local deploy করার পর যেই address পাবেন সেটা এখানে বসান
export const escrowMarketplaceAddress =
    "0x5FbDB2315678afecb367f032d93F642f64180aa3" as `0x${string}`;

// enum OrderStatus এর সাথে মিল রেখে label
export const orderStatusLabels = [
  "Created",
  "Shipped",
  "Completed",
  "Refunded",
  "Disputed",
] as const;