# Use an official Node.js environment
FROM node:23-alpine

# Set the working directory
WORKDIR /app

# Copy package.json and install dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of your backend code
COPY . .

# Expose the port your app runs on
EXPOSE 8000

# Start the server
CMD ["npm", "start"]