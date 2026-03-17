const path = require("path");
const root = __dirname;

module.exports = {
  apps: [
    {
      name: "fx-bot-backend",
      script: "/usr/bin/node",
      args: "/root/fx-bot/backend/node_modules/.bin/tsx src/index.ts",
      cwd: path.join(root, "backend"),
      watch: false,
      autorestart: true,
      max_restarts: 10,
      restart_delay: 2000,
      env: {
        NODE_ENV: "production",
        PORT: "8081",
        PAPER_TRADING: "true",
        STRATEGY_ENABLED: "true",
        OANDA_API_KEY: "",
        OANDA_ACCOUNT_ID: "101-001-38822359-001",
        TELEGRAM_BOT_TOKEN: "",
        TELEGRAM_CHAT_ID: "",
      },
    },
    {
      name: "fx-bot-dashboard",
      script: "/usr/bin/node",
      args: "/root/fx-bot/dashboard/node_modules/.bin/next start -p 3001",
      cwd: path.join(root, "dashboard"),
      watch: false,
      autorestart: true,
      max_restarts: 10,
      restart_delay: 2000,
      env: {
        NODE_ENV: "production",
        NEXT_PUBLIC_API_URL: "http://localhost:8080",
      },
    },
  ],
};
