import { ethers } from 'hardhat';

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log('Deploying with', deployer.address);

  const Token = await ethers.getContractFactory('NebulaToken');
  const token = await Token.deploy(deployer.address, ethers.parseEther('100000000'));
  await token.waitForDeployment();

  const Gifting = await ethers.getContractFactory('NebulaGifting');
  const gifting = await Gifting.deploy(await token.getAddress(), deployer.address);
  await gifting.waitForDeployment();

  console.log('Token ->', await token.getAddress());
  console.log('Gifting ->', await gifting.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
