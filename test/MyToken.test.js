const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("MyToken upgradeable proxy", function () {
  const initialSupply = ethers.parseEther("1000000");
  let myToken;
  let deployer;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [deployer, addr1, addr2] = await ethers.getSigners();
    const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
    myToken = await upgrades.deployProxy(MyTokenV1, [initialSupply], {
      initializer: "initialize",
    });
    await myToken.waitForDeployment();
  });

  describe("Deployment", function () {
    it("deploys with correct metadata and balances", async function () {
      expect(await myToken.name()).to.equal("MyToken");
      expect(await myToken.symbol()).to.equal("MTK");
      expect(await myToken.owner()).to.equal(deployer.address);
      expect(await myToken.totalSupply()).to.equal(initialSupply);
      expect(await myToken.balanceOf(deployer.address)).to.equal(initialSupply);
    });
  });

  describe("Transfers", function () {
    it("transfers tokens between accounts", async function () {
      await myToken.transfer(addr1.address, ethers.parseEther("50"));
      expect(await myToken.balanceOf(addr1.address)).to.equal(
        ethers.parseEther("50")
      );

      await myToken
        .connect(addr1)
        .transfer(addr2.address, ethers.parseEther("50"));
      expect(await myToken.balanceOf(addr2.address)).to.equal(
        ethers.parseEther("50")
      );
    });

    it("reverts when sender has insufficient balance", async function () {
      const initialDeployerBalance = await myToken.balanceOf(deployer.address);

      await expect(
        myToken
          .connect(addr1)
          .transfer(deployer.address, ethers.parseEther("1"))
      ).to.be.reverted;

      expect(await myToken.balanceOf(deployer.address)).to.equal(
        initialDeployerBalance
      );
    });

    it("updates balances after transfers", async function () {
      const initialDeployerBalance = await myToken.balanceOf(deployer.address);

      await myToken.transfer(addr1.address, ethers.parseEther("100"));
      await myToken.transfer(addr2.address, ethers.parseEther("50"));

      expect(await myToken.balanceOf(deployer.address)).to.equal(
        initialDeployerBalance - ethers.parseEther("150")
      );
      expect(await myToken.balanceOf(addr1.address)).to.equal(
        ethers.parseEther("100")
      );
      expect(await myToken.balanceOf(addr2.address)).to.equal(
        ethers.parseEther("50")
      );
    });

    it("reverts when transferring more than balance", async function () {
      const initialBalance = await myToken.balanceOf(deployer.address);
      await expect(
        myToken.transfer(addr1.address, initialBalance + ethers.parseEther("1"))
      ).to.be.reverted;
    });
  });

  describe("Minting", function () {
    it("allows owner to mint tokens", async function () {
      const initialSupplyValue = await myToken.totalSupply();
      const mintAmount = ethers.parseEther("1000");

      await myToken.mint(addr1.address, mintAmount);

      expect(await myToken.balanceOf(addr1.address)).to.equal(mintAmount);
      expect(await myToken.totalSupply()).to.equal(
        initialSupplyValue + mintAmount
      );
    });

    it("reverts when non-owner tries to mint", async function () {
      const mintAmount = ethers.parseEther("1000");
      await expect(
        myToken.connect(addr1).mint(addr2.address, mintAmount)
      ).to.be.revertedWithCustomError(myToken, "OwnableUnauthorizedAccount");
    });

    it("allows owner to mint to multiple addresses", async function () {
      const mintAmount = ethers.parseEther("500");
      await myToken.mint(addr1.address, mintAmount);
      await myToken.mint(addr2.address, mintAmount);
      expect(await myToken.balanceOf(addr1.address)).to.equal(mintAmount);
      expect(await myToken.balanceOf(addr2.address)).to.equal(mintAmount);
    });
  });

  describe("Burning", function () {
    it("allows users to burn their tokens", async function () {
      const burnAmount = ethers.parseEther("1000");
      const initialBalance = await myToken.balanceOf(deployer.address);
      const initialSupplyValue = await myToken.totalSupply();

      await myToken.burn(burnAmount);

      expect(await myToken.balanceOf(deployer.address)).to.equal(
        initialBalance - burnAmount
      );
      expect(await myToken.totalSupply()).to.equal(
        initialSupplyValue - burnAmount
      );
    });

    it("reverts when burning more tokens than balance", async function () {
      await myToken.transfer(addr1.address, ethers.parseEther("999000"));
      const balance = await myToken.balanceOf(deployer.address);
      await expect(
        myToken.burn(balance + ethers.parseEther("1"))
      ).to.be.reverted;
    });

    it("allows any user to burn their own tokens", async function () {
      await myToken.transfer(addr1.address, ethers.parseEther("100"));
      const burnAmount = ethers.parseEther("50");
      const initialBalance = await myToken.balanceOf(addr1.address);
      await myToken.connect(addr1).burn(burnAmount);
      expect(await myToken.balanceOf(addr1.address)).to.equal(
        initialBalance - burnAmount
      );
    });
  });

  describe("Upgrade", function () {
    it("preserves balances and exposes new version()", async function () {
      const mintAmount = ethers.parseEther("1000");
      await myToken.mint(addr1.address, mintAmount);
      const supplyBefore = await myToken.totalSupply();

      const MyTokenV2 = await ethers.getContractFactory("MyTokenV2");
      const upgraded = await upgrades.upgradeProxy(
        await myToken.getAddress(),
        MyTokenV2
      );

      expect(await upgraded.balanceOf(addr1.address)).to.equal(mintAmount);
      expect(await upgraded.totalSupply()).to.equal(supplyBefore);
      expect(await upgraded.version()).to.equal("V2");
    });
  });
});
