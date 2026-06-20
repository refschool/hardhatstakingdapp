const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

const INITIAL_REWARD_POOL = hre.ethers.parseEther("10000");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  const tokenFactory = await hre.ethers.getContractFactory("Token");
  const token = await tokenFactory.deploy(deployer.address);
  await token.waitForDeployment();

  const stakingFactory = await hre.ethers.getContractFactory("Staking");
  const staking = await stakingFactory.deploy(await token.getAddress(), deployer.address);
  await staking.waitForDeployment();

  const transferTx = await token.transfer(await staking.getAddress(), INITIAL_REWARD_POOL);
  await transferTx.wait();

  const notifyTx = await staking.notifyRewardAmount(INITIAL_REWARD_POOL);
  await notifyTx.wait();

  const deployment = {
    chainId: Number((await hre.ethers.provider.getNetwork()).chainId),
    token: await token.getAddress(),
    staking: await staking.getAddress(),
    rewardPool: INITIAL_REWARD_POOL.toString(),
    tokenAbi: JSON.parse(token.interface.formatJson()),
    stakingAbi: JSON.parse(staking.interface.formatJson())
  };

  const outputPath = path.join(__dirname, "..", "frontend", "contracts.json");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(deployment, null, 2));

  console.log("Token:", deployment.token);
  console.log("Staking:", deployment.staking);
  console.log("Frontend config written to frontend/contracts.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
