import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "hardhat-deploy";
import "@fhevm/hardhat-plugin";
import * as dotenv from "dotenv";

dotenv.config();

const SEPOLIA_RPC_URL = process.env.SEPOLIA_RPC_URL || "";
const SEPOLIA_PRIVATE_KEY = process.env.SEPOLIA_PRIVATE_KEY || "";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.27",
    settings: {
      optimizer: { enabled: true, runs: 200 },
      viaIR: true
    }
  },
  namedAccounts: {
    deployer: {
      default: 0
    }
  },
  networks: {
    localhost: {
      chainId: 31337,
      live: false,
      saveDeployments: true
    },
    sepolia: {
      chainId: 11155111,
      url: SEPOLIA_RPC_URL,
      accounts: SEPOLIA_PRIVATE_KEY ? [SEPOLIA_PRIVATE_KEY] : [],
      live: true,
      saveDeployments: true,
      tags: ["testnet"]
    }
  },
  paths: {
    sources: "contracts",
    deploy: "deploy",
    deployments: "deployments",
    artifacts: "artifacts",
    cache: "cache"
  }
};

export default config;



