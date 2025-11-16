const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("=".repeat(50));
  console.log("Deploying MyToken contract");
  console.log("=".repeat(50));
  console.log("Deployer address:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH");
  console.log("");

  const initialSupply = ethers.parseEther("1000000");
  console.log("Initial supply:", ethers.formatEther(initialSupply), "MTK");
  console.log("");

  console.log("Deploying contract...");
  const MyToken = await ethers.getContractFactory("MyToken");
  const myToken = await MyToken.deploy(initialSupply);

  await myToken.waitForDeployment();

  const contractAddress = await myToken.getAddress();
  console.log(" MyToken deployed successfully!");
  console.log("Contract address:", contractAddress);
  console.log("");

  // Verify deployment
  const name = await myToken.name();
  const symbol = await myToken.symbol();
  const totalSupply = await myToken.totalSupply();
  const owner = await myToken.owner();
  const deployerBalance = await myToken.balanceOf(deployer.address);

  console.log("Contract details:");
  console.log("  Name:", name);
  console.log("  Symbol:", symbol);
  console.log("  Total Supply:", ethers.formatEther(totalSupply), symbol);
  console.log("  Owner:", owner);
  console.log("  Deployer balance:", ethers.formatEther(deployerBalance), symbol);
  console.log("=".repeat(50));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

