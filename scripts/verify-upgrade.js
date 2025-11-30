const { ethers, upgrades } = require("hardhat");

async function main() {
  const proxyAddress = "0x056F3391e6225fAB8973fC4aB3DbD3a202dC4fd8";

  const implementationAddress = await upgrades.erc1967.getImplementationAddress(
    proxyAddress
  );
  const proxyAdminAddress = await upgrades.erc1967.getAdminAddress(
    proxyAddress
  );

  console.log("=".repeat(60));
  console.log("CURRENT CONTRACT STATE");
  console.log("=".repeat(60));
  console.log("Proxy Address:", proxyAddress);
  console.log("Implementation Address (V2):", implementationAddress);
  console.log("ProxyAdmin Address:", proxyAdminAddress);

  const token = await ethers.getContractAt("MyTokenV2", proxyAddress);

  const version = await token.version();
  console.log("Contract Version:", version);

  const addr1 = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  const addr2 = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";
  const [deployer] = await ethers.getSigners();

  const balance1 = await token.balanceOf(addr1);
  const balance2 = await token.balanceOf(addr2);
  const deployerBalance = await token.balanceOf(deployer.address);
  const totalSupply = await token.totalSupply();

  console.log("\n" + "=".repeat(60));
  console.log("BALANCES");
  console.log("=".repeat(60));
  console.log(`Balance of ${addr1}: ${ethers.formatEther(balance1)} MTK`);
  console.log(`Balance of ${addr2}: ${ethers.formatEther(balance2)} MTK`);
  console.log(
    `Balance of deployer (${deployer.address}): ${ethers.formatEther(
      deployerBalance
    )} MTK`
  );
  console.log(`Total Supply: ${ethers.formatEther(totalSupply)} MTK`);

  console.log("\n" + "=".repeat(60));
  console.log("Note: Contract was already upgraded to V2");
  console.log("Check Etherscan for upgrade transaction:");
  console.log(`https://sepolia.etherscan.io/address/${proxyAddress}`);
  console.log("=".repeat(60));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
