require("dotenv").config();
const app = require("./src/app");
const { createServer } = require("http");
const { Server } = require("socket.io");
const generateResponse = require("./src/service/ai.service");
const { text } = require("stream/consumers");

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors:{
    origin:"http://localhost:5173"
  }
  /* options */
});
const chatHistory = [
  
];
io.on("connection", (socket) => {
  console.log("A user is connected");
  socket.on("disconnect", () => {
    console.log("A user is disconnected");
  });

  // ai message
  socket.on("ai-message", async (data) => {
    console.log("Ai messsage received : ", data);

    chatHistory.push(
      {
        role: "user",
        parts: [{ text: data }],
      },

    );
    const aiResponse = await generateResponse(chatHistory);
    console.log(aiResponse);
    chatHistory.push(
      {
        role: "model",
        parts: [{ text: aiResponse }],
      },

    );
    socket.emit("ai-message-response", aiResponse);
  });
});

httpServer.listen(3000, () => {
  console.log("Server is running on port 3000");
});
