export const DreamPulseABI = {
  abi: [
    {
      "inputs": [
        { "internalType": "uint256", "name": "startTime", "type": "uint256" },
        { "internalType": "uint256", "name": "endTime", "type": "uint256" },
        { "internalType": "externalEuint32", "name": "durationExt", "type": "bytes32" },
        { "internalType": "bytes", "name": "durationProof", "type": "bytes" },
        { "internalType": "externalEuint8", "name": "scoreExt", "type": "bytes32" },
        { "internalType": "bytes", "name": "scoreProof", "type": "bytes" },
        { "internalType": "externalEuint8", "name": "moodExt", "type": "bytes32" },
        { "internalType": "bytes", "name": "moodProof", "type": "bytes" },
        { "internalType": "bytes32", "name": "noteHash", "type": "bytes32" }
      ],
      "name": "logSlumber",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        { "internalType": "address", "name": "user", "type": "address" },
        { "internalType": "uint256", "name": "index", "type": "uint256" }
      ],
      "name": "getSlumber",
      "outputs": [
        { "internalType": "uint256", "name": "startTime", "type": "uint256" },
        { "internalType": "uint256", "name": "endTime", "type": "uint256" },
        { "internalType": "euint8", "name": "score", "type": "bytes32" },
        { "internalType": "euint8", "name": "mood", "type": "bytes32" },
        { "internalType": "bytes32", "name": "noteHash", "type": "bytes32" },
        { "internalType": "uint256", "name": "timestamp", "type": "uint256" },
        { "internalType": "euint32", "name": "duration", "type": "bytes32" }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [{ "internalType": "address", "name": "user", "type": "address" }],
      "name": "getEncryptedSummary",
      "outputs": [
        { "internalType": "euint64", "name": "sumDuration", "type": "bytes32" },
        { "internalType": "euint32", "name": "sumScore", "type": "bytes32" },
        { "internalType": "uint256", "name": "totalRecords", "type": "uint256" }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [{ "internalType": "address", "name": "", "type": "address" }],
      "name": "slumberCount",
      "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
      "stateMutability": "view",
      "type": "function"
    }
  ]
} as const;



