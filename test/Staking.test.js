const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("Staking", function () {
  const rewardPool = ethers.parseEther("10000");
  const userStake = ethers.parseEther("100");

  async function deployFixture() {
    const [owner, alice, bob] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("Token");
    const token = await Token.deploy(owner.address);
    await token.waitForDeployment();

    const Staking = await ethers.getContractFactory("Staking");
    const staking = await Staking.deploy(await token.getAddress(), owner.address);
    await staking.waitForDeployment();

    await token.transfer(await staking.getAddress(), rewardPool);
    await staking.notifyRewardAmount(rewardPool);

    await token.transfer(alice.address, ethers.parseEther("1000"));
    await token.transfer(bob.address, ethers.parseEther("1000"));

    return { owner, alice, bob, token, staking };
  }

  it("mints the full supply to the owner at TGE", async function () {
    const { owner, token } = await deployFixture();
    expect(await token.totalSupply()).to.equal(ethers.parseEther("1000000000"));
    expect(await token.balanceOf(owner.address)).to.be.greaterThan(0);
  });

  it("lets a user stake and earn rewards over time", async function () {
    const { alice, token, staking } = await deployFixture();

    await token.connect(alice).approve(await staking.getAddress(), userStake);
    await staking.connect(alice).stake(userStake);

    await time.increase(3600);

    const earned = await staking.earned(alice.address);
    expect(earned).to.be.gt(0);
  });

  it("splits rewards proportionally between stakers", async function () {
    const { alice, bob, token, staking } = await deployFixture();

    const aliceStake = ethers.parseEther("100");
    const bobStake = ethers.parseEther("200");

    await token.connect(alice).approve(await staking.getAddress(), aliceStake);
    await token.connect(bob).approve(await staking.getAddress(), bobStake);

    await staking.connect(alice).stake(aliceStake);
    await staking.connect(bob).stake(bobStake);

    await time.increase(7200);

    const aliceEarned = await staking.earned(alice.address);
    const bobEarned = await staking.earned(bob.address);

    expect(bobEarned).to.be.gt(aliceEarned);
    expect((bobEarned * 1000n) / aliceEarned).to.be.closeTo(2000n, 50n);
  });

  it("allows claiming rewards and unstaking principal", async function () {
    const { alice, token, staking } = await deployFixture();

    await token.connect(alice).approve(await staking.getAddress(), userStake);
    await staking.connect(alice).stake(userStake);

    await time.increase(3600);

    const balanceBeforeClaim = await token.balanceOf(alice.address);
    await staking.connect(alice).claimReward();
    const balanceAfterClaim = await token.balanceOf(alice.address);

    expect(balanceAfterClaim).to.be.gt(balanceBeforeClaim);

    await staking.connect(alice).unstake(userStake);
    expect(await staking.balances(alice.address)).to.equal(0);
  });

  it("stops adding rewards after the reward period ends", async function () {
    const { alice, token, staking } = await deployFixture();

    await token.connect(alice).approve(await staking.getAddress(), userStake);
    await staking.connect(alice).stake(userStake);

    await time.increase(86400);
    const earnedAtEnd = await staking.earned(alice.address);

    await time.increase(3600);
    const earnedAfterEnd = await staking.earned(alice.address);

    expect(earnedAfterEnd).to.equal(earnedAtEnd);
  });
});
