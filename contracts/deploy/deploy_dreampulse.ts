import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy, log } = hre.deployments;

  const deployed = await deploy("DreamPulseFHE", {
    from: deployer,
    log: true
  });

  log(`DreamPulseFHE deployed at ${deployed.address}`);
};

export default func;
func.tags = ["DreamPulseFHE"];
func.id = "deploy_dreampulse_fhe";




