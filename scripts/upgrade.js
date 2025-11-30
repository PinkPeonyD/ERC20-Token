const { ethers, upgrades } = require("hardhat");

async function main() {
  const proxyAddress = process.env.PROXY_ADDRESS;
  if (!proxyAddress) {
    throw new Error("Please provide PROXY_ADDRESS env var pointing to the proxy.");
  }

  const [upgrader] = await ethers.getSigners();
  console.log("=".repeat(60));
  console.log("Upgrading proxy to MyTokenV2");
  console.log("=".repeat(60));
  console.log("Upgrader:", upgrader.address);
  console.log("Proxy:", proxyAddress);

  const beforeImplementation =
    await upgrades.erc1967.getImplementationAddress(proxyAddress);
  const proxyAdmin = await upgrades.erc1967.getAdminAddress(proxyAddress);
  console.log("Current implementation:", beforeImplementation);
  console.log("ProxyAdmin:", proxyAdmin);

  const MyTokenV2 = await ethers.getContractFactory("MyTokenV2");
  const upgraded = await upgrades.upgradeProxy(proxyAddress, MyTokenV2);

  const afterImplementation =
    await upgrades.erc1967.getImplementationAddress(proxyAddress);
  console.log("Upgrade complete!");
  console.log("New implementation:", afterImplementation);
  console.log("ProxyAdmin (unchanged):", proxyAdmin);

  console.log("");
  console.log("New function output version():", await upgraded.version());
  console.log("=".repeat(60));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
