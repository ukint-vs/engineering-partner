import { instructions } from "./skills/guidance.mjs";

export default {
  id: "engineering-partner",
  async server() {
    return {
      async "experimental.chat.system.transform"(_input, output) {
        if (!output.system.includes(instructions)) output.system.push(instructions);
      },
    };
  },
};
