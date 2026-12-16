FROM node

WORKDIR /iv_project

COPY package*.json /iv_project

RUN npm install

COPY . /iv_project

EXPOSE 3000

CMD [ "npm", "run", "dev" ]