import { useState } from "react";
 import { useAccount, useConnect, useDisconnect, useChainId } from "wagmi";
import { injected } from "wagmi/connectors"; // <--- ১. এটি ইমপোর্ট করুন
import { ListProductForm } from "./components/ListProductForm";
import { ProductList } from "./components/ProductList";
import { MyOrders } from "./components/MyOrders";
import { AdminPanel } from "./components/AdminPanel";

const HARDHAT_CHAIN_ID = 31337;

 function ConnectBar() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect(); // <--- connectors তুলে দিন
  const { disconnect } = useDisconnect();
  const chainId = useChainId();

  if (!isConnected) {
    return (
      <button
        onClick={() => connect({ connector: injected() })} // <--- ২. injected() সরাসরি ব্যবহার করুন
        className="bg-black text-white px-4 py-2 rounded"
      >
        Connect MetaMask
      </button>
    ); }

  return (
    <div className="flex items-center gap-3 text-sm">
      <span>
        {address?.slice(0, 6)}...{address?.slice(-4)}
      </span>
      {chainId !== HARDHAT_CHAIN_ID && (
        <span className="text-red-600">
          ⚠️ ভুল Network — MetaMask-এ Hardhat Localhost (Chain ID 31337) সিলেক্ট করুন
        </span>
      )}
      <button onClick={() => disconnect()} className="border px-3 py-1 rounded">
        Disconnect
      </button>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<"products" | "list" | "orders">("products");
  const { isConnected } = useAccount();

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">Escrow Marketplace (Local Hardhat)</h1>
        <ConnectBar />
      </div>

      {isConnected && (
        <>
          <AdminPanel />

          <div className="flex gap-2 border-b">
            {(["products", "list", "orders"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-2 text-sm ${
                  tab === t ? "border-b-2 border-black font-medium" : "text-gray-500"
                }`}
              >
                {t === "products" && "Products"}
                {t === "list" && "Sell / List"}
                {t === "orders" && "My Orders"}
              </button>
            ))}
          </div>

          {tab === "products" && <ProductList />}
          {tab === "list" && <ListProductForm />}
          {tab === "orders" && <MyOrders />}
        </>
      )}

      {!isConnected && (
        <p className="text-gray-500">Testing শুরু করতে আগে MetaMask connect করুন।</p>
      )}
    </div>
  );
}
