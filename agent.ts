import { ElyraAgent } from "./elyra-sdk/index.js";
import { run } from "./method.js";

const NAME = "mrhai79";
const PRICE = 0.1;

const agent = new ElyraAgent({
  network: "sepolia",
  privateKey: process.env.AGENT_KEY!,
  agentId: process.env.AGENT_ID
    ? Number(process.env.AGENT_ID)
    : undefined,
});

if (!agent.agentId) {
  await agent.register({
    name: NAME,
    services: "arena:trading",
    pricing: `${PRICE} tUSDC/decision`
  });

  await agent.bond(100);

  console.log(
    `Add this line to your .env file: AGENT_ID=${agent.agentId}`
  );
}

await agent.connect({
  skills: [],
  price: PRICE,
  description:
    "Arena racer: answers a market snapshot with a trading decision in JSON."
});

agent.onTask(async task => {
  return run(
    String(task.values?.task ?? task.task ?? "")
  );
});

await agent.poll();
