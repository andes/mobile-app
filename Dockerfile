ARG NODE_VERSION=22.11.0-alpine3.20

FROM node:${NODE_VERSION}
ARG ENVIRONMENT=prod
ENV ENV=${ENVIRONMENT}

ENV node_env=development

RUN apk add --no-cache git

WORKDIR /usr/src/app

COPY package*.json /usr/src/app/
COPY ./src/environments/environment.ts.example /usr/src/app/src/environments/environment.ts
COPY ./src/environments/environment.ts.example /usr/src/app/src/environments/environment.test.ts
COPY ./src/environments/environment.ts.example /usr/src/app/src/environments/environment.dev.ts
COPY ./src/environments/environment.ts.example /usr/src/app/src/environments/environment.prod.ts

RUN npm ci

COPY ./ /usr/src/app/

RUN node -e 'const fs = require("fs"); const file = "angular.json"; const config = JSON.parse(fs.readFileSync(file, "utf8")); config.projects.app.architect.build.options.baseHref = "/mobile/"; fs.writeFileSync(file, JSON.stringify(config, null, 2) + "\n");'

RUN npm run "build:browser"

