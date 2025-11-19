// SPDX-License-Identifier: MIT
pragma solidity ^0.8.21;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract NebulaGifting is Ownable {
    IERC20 public immutable token;
    address public treasury;
    uint96 public creatorShareBps = 9000; // 90%

    mapping(uint256 => address) public postCreators;
    mapping(uint256 => address) public streamCreators;

    event PostTipped(address indexed from, uint256 indexed postId, uint256 amount);
    event StreamGifted(address indexed from, uint256 indexed streamId, uint256 indexed giftTypeId, uint256 amount);
    event TreasuryUpdated(address indexed treasury);

    constructor(address token_, address treasury_) Ownable(msg.sender) {
        token = IERC20(token_);
        treasury = treasury_;
    }

    function setRevenueSplit(uint96 creatorShareBps_) external onlyOwner {
        require(creatorShareBps_ <= 10_000, "bps > 100%");
        creatorShareBps = creatorShareBps_;
    }

    function setTreasury(address treasury_) external onlyOwner {
        treasury = treasury_;
        emit TreasuryUpdated(treasury_);
    }

    function registerPostCreator(uint256 postId, address creator) external onlyOwner {
        postCreators[postId] = creator;
    }

    function registerStreamCreator(uint256 streamId, address creator) external onlyOwner {
        streamCreators[streamId] = creator;
    }

    function tipPost(uint256 postId, uint256 amount) external {
        address creator = postCreators[postId];
        require(creator != address(0), "creator missing");
        _splitTransfer(msg.sender, creator, amount);
        emit PostTipped(msg.sender, postId, amount);
    }

    function giftStream(uint256 streamId, uint256 giftTypeId, uint256 amount) external {
        address creator = streamCreators[streamId];
        require(creator != address(0), "creator missing");
        _splitTransfer(msg.sender, creator, amount);
        emit StreamGifted(msg.sender, streamId, giftTypeId, amount);
    }

    function _splitTransfer(address from, address creator, uint256 amount) internal {
        require(amount > 0, "amount=0");
        uint256 creatorShare = (amount * creatorShareBps) / 10_000;
        uint256 treasuryShare = amount - creatorShare;
        token.transferFrom(from, creator, creatorShare);
        if (treasuryShare > 0) {
          token.transferFrom(from, treasury, treasuryShare);
        }
    }
}
