# 1. Base Image: Start from an official Node.js image (version 18)
FROM node:18-alpine

# 2. Working Directory: Set the working directory inside the container
WORKDIR /usr/src/app

# 3. Copy Dependencies: Copy package.json and package-lock.json first
# This leverages Docker's layer caching. If these files don't change,
# the 'npm install' step won't be re-run on subsequent builds.
COPY app/package*.json ./

# 4. Install Dependencies: Install the Node.js packages
RUN npm install

# 5. Copy App Code: Copy the rest of the application code
COPY app/. .

# 6. Expose Port: Tell Docker the container listens on port 3000
EXPOSE 3000

# 7. Start Command: The command to run when the container starts
CMD [ "npm", "start" ]
