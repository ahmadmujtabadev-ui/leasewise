FROM node:20-alpine

WORKDIR /app

# Fix npm integrity issue
RUN npm install -g npm@9 && npm cache clean --force

COPY package.json package-lock.json ./

# Use npm install
RUN npm install 

COPY . .

ENV NEXT_PUBLIC_STAGE=stag

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
