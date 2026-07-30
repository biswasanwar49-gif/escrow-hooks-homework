import { http, createConfig } from "wagmi";
import { hardhat } from "wagmi/chains";
import { metaMask } from "wagmi/connectors";

// শুধু local Hardhat network (Chain ID 31337) এর জন্য কনফিগার করা হয়েছে
export const config = createConfig({
  chains: [hardhat],
  connectors: [metaMask()],
  transports: {
    [hardhat.id]: http("http://127.0.0.1:8545"),
  },
});

declare module "wagmi" {
  interface Register {
    config: typeof config;
  }
}