import { expect } from 'chai';
import { ethers } from 'hardhat';

describe('NebulaGifting', function () {
  it('routes funds between creator and treasury', async () => {
    const [owner, creator, fan, treasury] = await ethers.getSigners();
    const Token = await ethers.getContractFactory('NebulaToken');
    const token = await Token.deploy(owner.address, ethers.parseEther('1000'));
    await token.waitForDeployment();

    const Gifting = await ethers.getContractFactory('NebulaGifting');
    const gifting = await Gifting.deploy(await token.getAddress(), treasury.address);
    await gifting.waitForDeployment();

    await token.transfer(fan.address, ethers.parseEther('100'));
    await token.connect(fan).approve(await gifting.getAddress(), ethers.parseEther('10'));
    await gifting.registerPostCreator(1, creator.address);

    await expect(gifting.connect(fan).tipPost(1, ethers.parseEther('10'))).to.emit(gifting, 'PostTipped');

    const creatorBalance = await token.balanceOf(creator.address);
    const treasuryBalance = await token.balanceOf(treasury.address);
    expect(creatorBalance).to.equal(ethers.parseEther('9'));
    expect(treasuryBalance).to.equal(ethers.parseEther('1'));
  });
});
