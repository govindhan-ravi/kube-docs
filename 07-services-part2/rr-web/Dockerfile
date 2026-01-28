# Sets the base image
FROM node:18

# Establishes the working directory
WORKDIR /usr/src/app

# Copies package.json and installs modules
COPY package*.json ./
RUN npm install

# Copies project files and runs the app
COPY . .

CMD [ "node", "index.js" ]
