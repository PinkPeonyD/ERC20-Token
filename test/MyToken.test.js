const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MyToken", function () {
  let MyToken;
  let myToken;
  let deployer;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [deployer, addr1, addr2] = await ethers.getSigners();
    MyToken = await ethers.getContractFactory("MyToken");
    myToken = await MyToken.deploy(ethers.parseEther("1000000"));
    await myToken.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should deploy with correct initial supply", async function () {
      expect(await myToken.balanceOf(deployer.address)).to.equal(
        ethers.parseEther("1000000")
      );
    });

    it("Should set the right name and symbol", async function () {
      expect(await myToken.name()).to.equal("MyToken");
      expect(await myToken.symbol()).to.equal("MTK");
    });

    it("Should assign the total supply to the deployer", async function () {
      const deployerBalance = await myToken.balanceOf(deployer.address);
      expect(await myToken.totalSupply()).to.equal(deployerBalance);
    });

    it("Should set the deployer as owner", async function () {
      expect(await myToken.owner()).to.equal(deployer.address);
    });
  });

  describe("Transfers", function () {
    it("Should transfer tokens between accounts", async function () {
      // Transfer 50 tokens from deployer to addr1
      await myToken.transfer(addr1.address, ethers.parseEther("50"));
      expect(await myToken.balanceOf(addr1.address)).to.equal(
        ethers.parseEther("50")
      );

      // Transfer 50 tokens from addr1 to addr2
      await myToken.connect(addr1).transfer(addr2.address, ethers.parseEther("50"));
      expect(await myToken.balanceOf(addr2.address)).to.equal(
        ethers.parseEther("50")
      );
    });

    it("Should fail if sender doesn't have enough tokens", async function () {
      const initialDeployerBalance = await myToken.balanceOf(deployer.address);

      // Try to send 1 token from addr1 (0 tokens) to deployer
      await expect(
        myToken.connect(addr1).transfer(deployer.address, ethers.parseEther("1"))
      ).to.be.reverted;

      // Deployer balance shouldn't have changed
      expect(await myToken.balanceOf(deployer.address)).to.equal(
        initialDeployerBalance
      );
    });

    it("Should update balances after transfers", async function () {
      const initialDeployerBalance = await myToken.balanceOf(deployer.address);

      // Transfer 100 tokens from deployer to addr1
      await myToken.transfer(addr1.address, ethers.parseEther("100"));

      // Transfer another 50 tokens from deployer to addr2
      await myToken.transfer(addr2.address, ethers.parseEther("50"));

      // Check balances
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

    it("Should fail when transferring more tokens than balance", async function () {
      const initialBalance = await myToken.balanceOf(deployer.address);

      // Try to transfer more than the balance
      await expect(
        myToken.transfer(addr1.address, initialBalance + ethers.parseEther("1"))
      ).to.be.reverted;
    });
  });

  describe("Minting", function () {
    it("Should allow owner to mint tokens", async function () {
      const initialSupply = await myToken.totalSupply();
      const mintAmount = ethers.parseEther("1000");

      await myToken.mint(addr1.address, mintAmount);

      expect(await myToken.balanceOf(addr1.address)).to.equal(mintAmount);
      expect(await myToken.totalSupply()).to.equal(initialSupply + mintAmount);
    });

    it("Should fail if non-owner tries to mint", async function () {
      const mintAmount = ethers.parseEther("1000");

      await expect(
        myToken.connect(addr1).mint(addr2.address, mintAmount)
      ).to.be.revertedWithCustomError(myToken, "OwnableUnauthorizedAccount");
    });

    it("Should allow owner to mint to multiple addresses", async function () {
      const mintAmount = ethers.parseEther("500");

      await myToken.mint(addr1.address, mintAmount);
      await myToken.mint(addr2.address, mintAmount);

      expect(await myToken.balanceOf(addr1.address)).to.equal(mintAmount);
      expect(await myToken.balanceOf(addr2.address)).to.equal(mintAmount);
    });
  });

  describe("Burning", function () {
    it("Should allow users to burn their tokens", async function () {
      const burnAmount = ethers.parseEther("1000");
      const initialBalance = await myToken.balanceOf(deployer.address);
      const initialSupply = await myToken.totalSupply();

      await myToken.burn(burnAmount);

      expect(await myToken.balanceOf(deployer.address)).to.equal(
        initialBalance - burnAmount
      );
      expect(await myToken.totalSupply()).to.equal(initialSupply - burnAmount);
    });

    it("Should fail when burning more tokens than balance", async function () {
      // Transfer most tokens away first
      await myToken.transfer(addr1.address, ethers.parseEther("999000"));

      const balance = await myToken.balanceOf(deployer.address);

      await expect(
        myToken.burn(balance + ethers.parseEther("1"))
      ).to.be.reverted;
    });

    it("Should allow any user to burn their own tokens", async function () {
      // Give some tokens to addr1
      await myToken.transfer(addr1.address, ethers.parseEther("100"));

      const burnAmount = ethers.parseEther("50");
      const initialBalance = await myToken.balanceOf(addr1.address);

      await myToken.connect(addr1).burn(burnAmount);

      expect(await myToken.balanceOf(addr1.address)).to.equal(
        initialBalance - burnAmount
      );
    });
  });
});

