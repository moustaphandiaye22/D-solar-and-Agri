module.exports = {
  apps: [
    {
      name: process.env.PM2_APP_NAME || 'd-solarandagri',
      script: 'apps/backend/dist/main.js',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
