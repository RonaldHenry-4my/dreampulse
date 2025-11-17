import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy, log } = hre.deployments;

  const deployed = await deploy("DreamAuraSBT", {
    from: deployer,
    log: true
  });

  log(`DreamAuraSBT deployed at ${deployed.address}`);
};

export default func;
func.tags = ["DreamAuraSBT"];
func.id = "deploy_dreampulse_emblem_sbt";




