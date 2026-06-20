// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract Token is ERC20, Ownable {
    uint256 public constant INITIAL_SUPPLY = 1_000_000_000 ether;

    constructor(address initialOwner) ERC20("Formapedia Token", "FORMA") Ownable(initialOwner) {
        _mint(initialOwner, INITIAL_SUPPLY);
    }
}
