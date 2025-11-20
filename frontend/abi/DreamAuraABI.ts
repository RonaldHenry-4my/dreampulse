export const DreamAuraABI = {
  abi: [
    {
      "inputs": [
        { "internalType": "uint256", "name": "level", "type": "uint256" },
        { "internalType": "string", "name": "uri", "type": "string" }
      ],
      "name": "mintEmblem",
      "outputs": [
        { "internalType": "uint256", "name": "tokenId", "type": "uint256" }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        { "internalType": "address", "name": "", "type": "address" },
        { "internalType": "uint256", "name": "", "type": "uint256" }
      ],
      "name": "minted",
      "outputs": [
        { "internalType": "bool", "name": "", "type": "bool" }
      ],
      "stateMutability": "view",
      "type": "function"
    }
  ]
} as const;



