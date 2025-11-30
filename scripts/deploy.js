const { ethers, upgrades } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("=".repeat(60));
  console.log("Deploying MyTokenV1 behind a Transparent Proxy");
  console.log("=".repeat(60));
  console.log("Deployer:", deployer.address);
  console.log(
    "Deployer balance:",
    ethers.formatEther(await ethers.provider.getBalance(deployer.address)),
    "ETH"
  );
  console.log("");

  const initialSupply = ethers.parseEther("1000000");
  console.log("Initial supply to mint:", ethers.formatEther(initialSupply), "MTK");

  const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
  const proxy = await upgrades.deployProxy(MyTokenV1, [initialSupply], {
    initializer: "initialize",
  });
  await proxy.waitForDeployment();

  const proxyAddress = await proxy.getAddress();
  const implementationAddress =
    await upgrades.erc1967.getImplementationAddress(proxyAddress);
  const adminAddress = await upgrades.erc1967.getAdminAddress(proxyAddress);

  console.log("");
  console.log("Proxy deployed at:", proxyAddress);
  console.log("Implementation (V1) at:", implementationAddress);
  console.log("ProxyAdmin at:", adminAddress);

  console.log("");
  console.log("Verifying token state through proxy...");
  const name = await proxy.name();
  const symbol = await proxy.symbol();
  const totalSupply = await proxy.totalSupply();
  const owner = await proxy.owner();
  const deployerBalance = await proxy.balanceOf(deployer.address);

  console.log("Name:", name);
  console.log("Symbol:", symbol);
  console.log("Total Supply:", ethers.formatEther(totalSupply), symbol);
  console.log("Owner:", owner);
  console.log("Deployer balance:", ethers.formatEther(deployerBalance), symbol);
  console.log("=".repeat(60));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
