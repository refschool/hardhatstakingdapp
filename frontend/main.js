import { ethers } from "ethers";

const REFRESH_INTERVAL_MS = 10000;
const DISPLAY_TICK_MS = 1000;

const state = {
  provider: null,
  signer: null,
  account: null,
  token: null,
  staking: null,
  deployment: null,
  lastSnapshotAt: 0,
  livePendingRewards: null,
  pendingBaseRewards: null,
  userStake: 0n,
  totalStaked: 0n,
  rewardRate: 0n,
  periodFinish: 0n
};

const elements = {
  connectButton: document.querySelector("#connectButton"),
  approveButton: document.querySelector("#approveButton"),
  stakeButton: document.querySelector("#stakeButton"),
  claimButton: document.querySelector("#claimButton"),
  unstakeButton: document.querySelector("#unstakeButton"),
  stakeAmount: document.querySelector("#stakeAmount"),
  unstakeAmount: document.querySelector("#unstakeAmount"),
  walletAddress: document.querySelector("#walletAddress"),
  networkName: document.querySelector("#networkName"),
  tokenBalance: document.querySelector("#tokenBalance"),
  stakedBalance: document.querySelector("#stakedBalance"),
  pendingRewards: document.querySelector("#pendingRewards"),
  totalStaked: document.querySelector("#totalStaked"),
  rewardPool: document.querySelector("#rewardPool"),
  apy: document.querySelector("#apy"),
  rewardRate: document.querySelector("#rewardRate"),
  statusMessage: document.querySelector("#statusMessage")
};

async function init() {
  setStatus("Loading deployment metadata...");
  await loadDeployment();
  wireEvents();
  renderDisconnectedState();
  window.setInterval(refreshData, REFRESH_INTERVAL_MS);
  window.setInterval(updateLiveRewardDisplay, DISPLAY_TICK_MS);
}

async function loadDeployment() {
  const candidates = ["/contracts.json", "./contracts.json"];

  for (const url of candidates) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) {
        continue;
      }

      state.deployment = await response.json();
      setStatus("Contracts loaded. Connect MetaMask to start.");
      return;
    } catch (error) {
      // Try the next path before failing.
    }
  }

  setStatus("Missing frontend/contracts.json. Run the Hardhat deploy script first.", true);
}

function wireEvents() {
  elements.connectButton.addEventListener("click", connectWallet);
  elements.approveButton.addEventListener("click", approveTokens);
  elements.stakeButton.addEventListener("click", stakeTokens);
  elements.claimButton.addEventListener("click", claimRewards);
  elements.unstakeButton.addEventListener("click", unstakeTokens);

  if (window.ethereum) {
    window.ethereum.on("accountsChanged", async (accounts) => {
      if (!accounts.length) {
        resetWalletState();
        return;
      }
      await connectWallet();
    });

    window.ethereum.on("chainChanged", async () => {
      await connectWallet();
    });
  }
}

async function connectWallet() {
  if (!window.ethereum) {
    setStatus("MetaMask is required in the browser.", true);
    return;
  }

  if (!state.deployment) {
    setStatus("Deployment metadata is not available yet.", true);
    return;
  }

  try {
    elements.connectButton.disabled = true;
    elements.connectButton.textContent = "Connecting...";
    state.provider = new ethers.BrowserProvider(window.ethereum);
    await ensureCorrectNetwork();
    await state.provider.send("eth_requestAccounts", []);
    state.signer = await state.provider.getSigner();
    state.account = await state.signer.getAddress();

    const network = await state.provider.getNetwork();
    state.token = new ethers.Contract(state.deployment.token, state.deployment.tokenAbi, state.signer);
    state.staking = new ethers.Contract(state.deployment.staking, state.deployment.stakingAbi, state.signer);

    elements.walletAddress.textContent = shortenAddress(state.account);
    elements.networkName.textContent = `${network.name} (${network.chainId})`;
    elements.connectButton.textContent = "Wallet Connected";

    await refreshData();
    setStatus("Wallet connected.");
  } catch (error) {
    setStatus(extractError(error), true);
    elements.connectButton.textContent = "Connect Wallet";
  } finally {
    elements.connectButton.disabled = false;
  }
}

async function ensureCorrectNetwork() {
  const expectedChainId = Number(state.deployment.chainId);
  const currentChainId = Number(await window.ethereum.request({ method: "eth_chainId" }));

  if (currentChainId === expectedChainId) {
    return;
  }

  const targetChainIdHex = ethers.toBeHex(expectedChainId);

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: targetChainIdHex }]
    });
  } catch (error) {
    if (error.code !== 4902) {
      throw new Error(`Wrong network. Switch MetaMask to chain ${expectedChainId}.`);
    }

    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: targetChainIdHex,
          chainName: "Hardhat Localhost",
          nativeCurrency: {
            name: "ETH",
            symbol: "ETH",
            decimals: 18
          },
          rpcUrls: ["http://127.0.0.1:8545"]
        }
      ]
    });
  }
}

async function refreshData() {
  if (!state.deployment) {
    return;
  }

  if (!state.provider) {
    renderPoolOnly();
    return;
  }

  try {
    const [tokenBalance, stakedBalance, pendingRewards, totalStaked, rewardRate, periodFinish, poolBalance] =
      await Promise.all([
        state.token.balanceOf(state.account),
        state.staking.balances(state.account),
        state.staking.earned(state.account),
        state.staking.totalSupply(),
        state.staking.rewardRate(),
        state.staking.periodFinish(),
        state.staking.remainingRewardPool()
      ]);

    state.userStake = stakedBalance;
    state.totalStaked = totalStaked;
    state.rewardRate = rewardRate;
    state.periodFinish = periodFinish;
    state.pendingBaseRewards = pendingRewards;
    state.livePendingRewards = pendingRewards;
    state.lastSnapshotAt = Date.now();

    elements.tokenBalance.textContent = formatToken(tokenBalance);
    elements.stakedBalance.textContent = formatToken(stakedBalance);
    elements.pendingRewards.textContent = formatToken(pendingRewards);
    elements.totalStaked.textContent = formatToken(totalStaked);
    elements.rewardPool.textContent = formatToken(poolBalance);
    elements.rewardRate.textContent = formatRate(rewardRate);
    elements.apy.textContent = formatApy(totalStaked, rewardRate);
  } catch (error) {
    setStatus(extractError(error), true);
  }
}

async function renderPoolOnly() {
  if (!window.ethereum || !state.deployment) {
    return;
  }

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const staking = new ethers.Contract(state.deployment.staking, state.deployment.stakingAbi, provider);
    const [totalStaked, rewardRate, poolBalance] = await Promise.all([
      staking.totalSupply(),
      staking.rewardRate(),
      staking.remainingRewardPool()
    ]);

    elements.totalStaked.textContent = formatToken(totalStaked);
    elements.rewardPool.textContent = formatToken(poolBalance);
    elements.rewardRate.textContent = formatRate(rewardRate);
    elements.apy.textContent = formatApy(totalStaked, rewardRate);
  } catch (error) {
    setStatus("Unable to read pool data. Make sure MetaMask points to the deployed network.", true);
  }
}

function updateLiveRewardDisplay() {
  if (state.pendingBaseRewards === null || state.totalStaked === 0n || state.userStake === 0n) {
    return;
  }

  const nowSeconds = BigInt(Math.floor(Date.now() / 1000));
  if (state.periodFinish > 0n && nowSeconds >= state.periodFinish) {
    elements.pendingRewards.textContent = formatToken(state.pendingBaseRewards);
    return;
  }

  const elapsedSeconds = BigInt(Math.floor((Date.now() - state.lastSnapshotAt) / 1000));
  const extraRewards = (elapsedSeconds * state.rewardRate * state.userStake) / state.totalStaked;
  const estimatedRewards = state.pendingBaseRewards + extraRewards;
  elements.pendingRewards.textContent = formatToken(estimatedRewards);
}

async function approveTokens() {
  const amount = parseAmount(elements.stakeAmount.value);
  if (amount <= 0n) {
    setStatus("Enter a stake amount above zero.", true);
    return;
  }

  try {
    setStatus("Approval transaction pending...");
    const tx = await state.token.approve(await state.staking.getAddress(), amount);
    await tx.wait();
    setStatus("Approval confirmed.");
  } catch (error) {
    setStatus(extractError(error), true);
  }
}

async function stakeTokens() {
  const amount = parseAmount(elements.stakeAmount.value);
  if (amount <= 0n) {
    setStatus("Enter a stake amount above zero.", true);
    return;
  }

  try {
    setStatus("Stake transaction pending...");
    const tx = await state.staking.stake(amount);
    await tx.wait();
    await refreshData();
    setStatus("Stake confirmed.");
  } catch (error) {
    setStatus(extractError(error), true);
  }
}

async function unstakeTokens() {
  const amount = parseAmount(elements.unstakeAmount.value);
  if (amount <= 0n) {
    setStatus("Enter an unstake amount above zero.", true);
    return;
  }

  try {
    setStatus("Unstake transaction pending...");
    const tx = await state.staking.unstake(amount);
    await tx.wait();
    await refreshData();
    setStatus("Unstake confirmed.");
  } catch (error) {
    setStatus(extractError(error), true);
  }
}

async function claimRewards() {
  try {
    setStatus("Claim transaction pending...");
    const tx = await state.staking.claimReward();
    await tx.wait();
    await refreshData();
    setStatus("Rewards claimed.");
  } catch (error) {
    setStatus(extractError(error), true);
  }
}

function renderDisconnectedState() {
  elements.walletAddress.textContent = "Not connected";
  elements.networkName.textContent = "-";
  elements.tokenBalance.textContent = "-";
  elements.stakedBalance.textContent = "-";
  elements.pendingRewards.textContent = "-";
}

function resetWalletState() {
  state.provider = null;
  state.signer = null;
  state.account = null;
  state.token = null;
  state.staking = null;
  renderDisconnectedState();
  setStatus("Wallet disconnected.");
}

function formatToken(value, maxDecimals = 4) {
  const formatted = Number(ethers.formatEther(value));
  return `${formatted.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals
  })} YNAV`;
}

function formatRate(value) {
  const formatted = Number(ethers.formatEther(value));
  return `${formatted.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6
  })} YNAV`;
}

function formatApy(totalStaked, rewardRate) {
  if (totalStaked === 0n) {
    return "0%";
  }

  const secondsPerYear = 31_536_000n;
  const scaled = (rewardRate * secondsPerYear * 10_000n) / totalStaked;
  const apy = Number(scaled) / 100;
  return `${apy.toLocaleString(undefined, { maximumFractionDigits: 2 })}%`;
}

function parseAmount(value) {
  try {
    if (!value) {
      return 0n;
    }
    return ethers.parseEther(value);
  } catch {
    return 0n;
  }
}

function shortenAddress(address) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function extractError(error) {
  return error?.shortMessage || error?.reason || error?.message || "Transaction failed";
}

function setStatus(message, isError = false) {
  elements.statusMessage.textContent = message;
  elements.statusMessage.dataset.error = isError ? "true" : "false";
}

init();
