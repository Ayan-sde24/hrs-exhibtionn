import React from "react";
import type { SimulationConfig } from "../../types";
import { AStarPathfindingSimulator } from "./AStarPathfindingSimulator";
import { ArtificialNeuralNetworkSimulator } from "./ArtificialNeuralNetworkSimulator";
import { ClientServerSimulator } from "./ClientServerSimulator";
import { CloudComputingSimulator } from "./CloudComputingSimulator";
import { CyberSecuritySimulator } from "./CyberSecuritySimulator";
import { DNSResolutionSimulator } from "./DNSResolutionSimulator";
import { JavaControlFlowSimulator } from "./JavaControlFlowSimulator";
import { JavaExecutionSimulator } from "./JavaExecutionSimulator";
import { LogicGateSimulator } from "./LogicGateSimulator";
import { NetworkTopologySimulator } from "./NetworkTopologySimulator";
import { OOPConceptSimulator } from "./OOPConceptSimulator";
import { RouterNetworkSimulator } from "./RouterNetworkSimulator";

export const SimulationRenderer: React.FC<{ simulation: SimulationConfig }> = ({ simulation }) => {
  const { component_key, title, description, config } = simulation;
  switch (component_key) {
    case "NetworkTopologySimulator":
      return <NetworkTopologySimulator title={title} description={description} config={config} />;
    case "LogicGateSimulator":
      return <LogicGateSimulator title={title} description={description} />;
    case "ClientServerSimulator":
      return <ClientServerSimulator title={title} description={description} />;
    case "RouterNetworkSimulator":
      return <RouterNetworkSimulator title={title} description={description} />;
    case "CloudComputingSimulator":
      return <CloudComputingSimulator title={title} description={description} />;
    case "DNSResolutionSimulator":
      return <DNSResolutionSimulator title={title} description={description} />;
    case "JavaExecutionSimulator":
      return <JavaExecutionSimulator title={title} description={description} />;
    case "JavaControlFlowSimulator":
      return <JavaControlFlowSimulator title={title} description={description} />;
    case "ArtificialNeuralNetworkSimulator":
      return <ArtificialNeuralNetworkSimulator title={title} description={description} />;
    case "CyberSecuritySimulator":
      return <CyberSecuritySimulator title={title} description={description} config={config} />;
    case "AStarPathfindingSimulator":
      return <AStarPathfindingSimulator title={title} description={description} />;
    case "OOPConceptSimulator":
      return <OOPConceptSimulator title={title} description={description} />;
    default:
      return null;
  }
};

export const AVAILABLE_SIMULATION_KEYS = [
  "NetworkTopologySimulator",
  "LogicGateSimulator",
  "ClientServerSimulator",
  "RouterNetworkSimulator",
  "CloudComputingSimulator",
  "DNSResolutionSimulator",
  "JavaExecutionSimulator",
  "JavaControlFlowSimulator",
  "ArtificialNeuralNetworkSimulator",
  "CyberSecuritySimulator",
  "AStarPathfindingSimulator",
  "OOPConceptSimulator",
];
