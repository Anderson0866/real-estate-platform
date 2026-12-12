FROM node:22-bookworm-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends chromium chromium-driver fonts-liberation ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /audit
RUN npm install --ignore-scripts --no-audit --no-fund --no-save lighthouse@12 @axe-core/cli@4 playwright-core@1
COPY audit/run.sh audit/keyboard.mjs ./
ENV CHROME_PATH=/usr/bin/chromium
ENV PATH="/audit/node_modules/.bin:${PATH}"
CMD ["sh", "./run.sh"]
