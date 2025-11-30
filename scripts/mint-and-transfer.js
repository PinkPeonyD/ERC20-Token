const { ethers } = require("hardhat");

async function main() {
  const proxyAddress = "0x056F3391e6225fAB8973fC4aB3DbD3a202dC4fd8";

  const token = await ethers.getContractAt("MyTokenV1", proxyAddress);

  const [deployer] = await ethers.getSigners();
  console.log("Deployer address:", deployer.address);

  const addr1 = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  const addr2 = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";

  console.log("MINT OPERATION");
  console.log(`Minting 1000 MTK to ${addr1}...`);
  const mintTx = await token.mint(addr1, ethers.parseEther("1000"));
  console.log("Mint transaction hash:", mintTx.hash);
  const mintReceipt = await mintTx.wait();
  console.log("Mint confirmed in block:", mintReceipt.blockNumber);
  console.log(
    "Etherscan link:",
    `https://sepolia.etherscan.io/tx/${mintTx.hash}`
  );

  console.log("TRANSFER OPERATION");
  console.log(`Transferring 250 MTK from deployer to ${addr2}...`);
  const transferTx = await token.transfer(addr2, ethers.parseEther("250"));
  console.log("Transfer transaction hash:", transferTx.hash);
  const transferReceipt = await transferTx.wait();
  console.log("Transfer confirmed in block:", transferReceipt.blockNumber);
  console.log(
    "Etherscan link:",
    `https://sepolia.etherscan.io/tx/${transferTx.hash}`
  );

  console.log("BALANCES AFTER OPERATIONS");
  const balance1 = await token.balanceOf(addr1);
  const balance2 = await token.balanceOf(addr2);
  const deployerBalance = await token.balanceOf(deployer.address);
  const totalSupply = await token.totalSupply();

  console.log(`Balance of ${addr1}: ${ethers.formatEther(balance1)} MTK`);
  console.log(`Balance of ${addr2}: ${ethers.formatEther(balance2)} MTK`);
  console.log(
    `Balance of deployer (${deployer.address}): ${ethers.formatEther(
      deployerBalance
    )} MTK`
  );
  console.log(`Total supply: ${ethers.formatEther(totalSupply)} MTK`);

  console.log("\nStep A completed successfully!");
  console.log("\nSave these transaction hashes for your report:");
  console.log("- Mint TX:", mintTx.hash);
  console.log("- Transfer TX:", transferTx.hash);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
